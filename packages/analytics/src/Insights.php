<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Ai\Contracts\AiConfiguration;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

final readonly class Insights
{
    private const int MIN_BROWSERS = 5;

    public function __construct(
        private AiSettings $ai,
        private PluginManager $plugins,
        private InsightProvider $provider,
        private CacheInterface $cache,
    ) {
    }

    /** @param array<string,mixed> $report
     * @return list<array{type:string,label:string,value:string,target:string}>
     */
    public function facts(array $report): array
    {
        if ($report['current']['all'] < 5) {
            return [];
        }
        $facts = [];
        $compare = static fn (int $views, int $previous): string => $views.' views'.($report['partial'] ? '' : ' vs '.$previous.' in the preceding period');
        $facts[] = ['type' => 'total', 'label' => 'Total', 'value' => $compare($report['current']['all'], $report['previous']['all']), 'target' => 'traffic'];
        if ($report['observed'] > 1) {
            $peak = max($report['daily']);
            $facts[] = ['type' => 'peak', 'label' => 'Peak on '.array_search($peak, $report['daily'], true), 'value' => $peak.' views', 'target' => 'traffic'];
        }
        foreach ($report['top'] as $i => $item) {
            if ($item['published']) {
                $facts[] = ['type' => $item['kind'], 'label' => $item['title'], 'value' => $compare($item['hits'], $item['earlier']), 'target' => 'rank-'.$i];
            }
        }
        if (isset($report['detail']['impact']) && $report['detail']['impact']['start'] >= $report['since']
            && $report['detail']['impact']['end'] <= $report['end']) {
            $impact = $report['detail']['impact'];
            $facts[] = ['type' => 'update', 'label' => 'Post update on '.$report['detail']['updated'], 'value' => sprintf('%d views before and %d after, %d complete days each', $impact['before'], $impact['after'], $impact['days']), 'target' => 'milestones'];
        }
        $sources = $report['metrics']['source'] ?? [];
        foreach (array_slice($sources, 0, 4, true) as $source => $hits) {
            $facts[] = ['type' => 'source', 'label' => $source, 'value' => $hits.' views', 'target' => 'audience'];
        }
        $depth = $report['metrics']['depth'] ?? [];
        if (array_sum($depth) >= 5) {
            $facts[] = ['type' => 'depth', 'label' => 'Scroll depth', 'value' => ($depth['100%'] ?? 0).' of '.array_sum($depth).' samples reached the end', 'target' => 'engagement'];
        }

        $visits = $report['visits']['current'] ?? [];
        if (($visits['visitors'] ?? 0) >= self::MIN_BROWSERS) {
            // Each session statistic needs its own minimum audience, even when
            // one browser accounts for many sessions or repeated transitions.
            $returning = $visits['returning'] >= self::MIN_BROWSERS && $visits['new'] >= self::MIN_BROWSERS
                ? $visits['returning'].' returning, ' : '';
            $facts[] = ['type' => 'visitors', 'label' => 'Consenting browsers', 'value' => sprintf(
                '%d distinct browsers, %s%d sessions across %d tracked views from %s',
                $visits['visitors'], $returning, $visits['sessions'], $visits['views'], max($report['since'], $report['visits']['first']),
            ), 'target' => 'totals'];
            if (null !== $visits['bounce'] && $visits['completedBrowsers'] >= self::MIN_BROWSERS) {
                $facts[] = ['type' => 'bounce', 'label' => 'Single-view sessions', 'value' => $visits['bounce'].'% of '.$visits['exits'].' completed sessions', 'target' => 'visitors'];
            }
            $paths = array_filter($report['visits']['paths']['next'], static fn (array $row): bool => null !== $row['title'] && $row['contributors'] >= self::MIN_BROWSERS);
            foreach (array_slice($paths, 0, 3) as $row) {
                $facts[] = ['type' => 'next', 'label' => ($row['from'] ?? 'Selected content').' → '.$row['title'], 'value' => $row['hits'].' transitions', 'target' => 'paths'];
            }
        }
        if (array_sum($depth) >= 5 && isset($report['engagement']['current'])) {
            $facts[] = ['type' => 'engagement', 'label' => 'Sampled active time', 'value' => $report['engagement']['current'].' seconds on average', 'target' => 'engagement'];
        }
        foreach (array_slice($report['metrics']['device'] ?? [], 0, 3, true) as $device => $hits) {
            if ($hits >= 5) {
                $facts[] = ['type' => 'device', 'label' => $device, 'value' => $hits.' views', 'target' => 'audience'];
            }
        }

        return $facts;
    }

    /**
     * @param array<string,mixed> $report
     *
     * @return list<array{evidence:int,suggestion:string}>
     */
    public function generate(array $report, AiConfiguration $configuration, int $version, string $question): array
    {
        $facts = $this->facts($report);
        if (!$facts || !$configuration->ready()) {
            return [];
        }
        $data = ['scope' => $report['detail']['kind'] ?? 'site', 'from' => $report['since'], 'to' => $report['end'], 'partialHistory' => $report['partial'],
            'includesToday' => $report['todayKey'] === $report['end'], 'question' => $question, 'facts' => []];
        // View totals can cover the whole period even when identification was paused.
        if (in_array('visitors', array_column($facts, 'type'), true)) {
            $visits = $report['visits'];
            $data['visitorCoverage'] = [
                'partial' => $visits['first'] > $report['since'] || isset($visits['gaps']['current']),
                'comparisonIncomplete' => $visits['partial'],
                'identifiedViews' => $visits['current']['views'],
                'totalViews' => $report['current']['all'],
            ];
        }
        foreach ($facts as $i => $fact) {
            $data['facts'][] = ['index' => $i, 'type' => $fact['type'], 'label' => $fact['label'], 'value' => $fact['value']];
        }
        $text = json_encode($data, JSON_THROW_ON_ERROR);
        // Scope cached suggestions to their evidence without sending content IDs to the provider.
        $scope = [$report['detail']['id'] ?? null, array_column($report['top'], 'content_id')];
        $key = 'analytics.'.hash('sha256', $configuration->revision().'|'.$version.'|'.json_encode($scope, JSON_THROW_ON_ERROR).'|'.$text);
        $validate = function () use ($version, $configuration): void {
            $plugin = $this->plugins->get('analytics');
            if (!$this->plugins->isEnabled('analytics') || $plugin->version !== $version || $configuration->revision() !== $this->ai->configuration()->revision()) {
                throw new \RuntimeException('Stale configuration.');
            }
        };
        $validate();
        $result = $this->cache->get($key, function (ItemInterface $entry) use ($text, $configuration, $facts, $validate): array {
            $entry->expiresAfter(3600);
            $validate();
            $reply = $this->provider->suggest($configuration->provider, $configuration->model,
                $this->ai->key($configuration) ?? throw new \RuntimeException('Missing key.'), $text);
            $rows = [];
            foreach ($reply->insights as $insight) {
                if (!isset($facts[$insight->evidence])) {
                    throw new \UnexpectedValueException('Missing evidence.');
                }
                $rows[] = ['evidence' => $insight->evidence, 'suggestion' => $insight->suggestion];
            }
            $validate();

            return $rows;
        });
        $validate();

        return $result;
    }
}
