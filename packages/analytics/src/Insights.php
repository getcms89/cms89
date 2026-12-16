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
    public function __construct(
        private AiSettings $ai,
        private PluginManager $plugins,
        private InsightProvider $provider,
        private CacheInterface $cache,
    ) {
    }

    /** @param array<string,mixed> $report
     * @return list<array{label:string,value:string,target:string}>
     */
    public function facts(array $report): array
    {
        if ($report['current']['all'] < 5) {
            return [];
        }
        $facts = [];
        $compare = static fn (int $views, int $previous): string => $views.' views'.($report['partial'] ? '' : ' vs '.$previous.' in the preceding period');
        $facts[] = ['label' => 'Total', 'value' => $compare($report['current']['all'], $report['previous']['all']), 'target' => 'traffic'];
        if ($report['observed'] > 1) {
            $peak = max($report['daily']);
            $facts[] = ['label' => 'Peak on '.array_search($peak, $report['daily'], true), 'value' => $peak.' views', 'target' => 'traffic'];
        }
        foreach ($report['top'] as $i => $item) {
            if ($item['published']) {
                $facts[] = ['label' => $item['title'], 'value' => $compare($item['hits'], $item['earlier']), 'target' => 'rank-'.$i];
            }
        }
        if (isset($report['detail']['impact']) && $report['detail']['impact']['start'] >= $report['since']
            && $report['detail']['impact']['end'] <= $report['end']) {
            $impact = $report['detail']['impact'];
            $facts[] = ['label' => 'Post update on '.$report['detail']['updated'], 'value' => sprintf('%d views before and %d after, %d complete days each', $impact['before'], $impact['after'], $impact['days']), 'target' => 'milestones'];
        }
        $sources = $report['metrics']['source'] ?? [];
        foreach (array_slice($sources, 0, 4, true) as $source => $hits) {
            $facts[] = ['label' => $source, 'value' => $hits.' views', 'target' => 'audience'];
        }
        $depth = $report['metrics']['depth'] ?? [];
        if (array_sum($depth) >= 5) {
            $facts[] = ['label' => 'Scroll depth', 'value' => ($depth['100%'] ?? 0).' of '.array_sum($depth).' samples reached the end', 'target' => 'engagement'];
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
        $data = ['from' => $report['since'], 'to' => $report['end'], 'partialHistory' => $report['partial'],
            'includesToday' => $report['todayKey'] === $report['end'], 'question' => $question, 'facts' => []];
        foreach ($facts as $i => $fact) {
            $data['facts'][] = ['index' => $i, 'label' => $fact['label'], 'value' => $fact['value']];
        }
        $text = json_encode($data, JSON_THROW_ON_ERROR);
        $key = 'analytics.'.hash('sha256', $configuration->revision().'|'.$version.'|'.$text);
        $validate = function () use ($version, $configuration): void {
            $plugin = $this->plugins->get('analytics');
            if (!$plugin->enabled || $plugin->version !== $version || $configuration->revision() !== $this->ai->configuration()->revision()) {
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
