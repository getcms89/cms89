<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Blog\Contracts\PostReferences;
use Cms89\Cms\Content\Contracts\PublishedPageTitles;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Symfony\Component\Clock\ClockInterface;

final readonly class ViewCounts
{
    public function __construct(
        private Connection $db,
        private SiteConfiguration $site,
        private PostReferences $posts,
        private PublishedPageTitles $pages,
        private ClockInterface $clock,
    ) {
    }

    private function today(): \DateTimeImmutable
    {
        $zone = new \DateTimeZone($this->site->get()->identity['timezone'] ?? 'UTC');

        return $this->clock->now()->setTimezone($zone)->setTime(0, 0);
    }

    public function record(string $kind, string $id): void
    {
        if ('post' === $kind) {
            if (!($this->posts->forIds([$id])[$id] ?? null)?->isPublished()) {
                return;
            }
        } elseif ('page' === $kind) {
            if (!isset($this->pages->publishedTitles([$id])[$id])) {
                return;
            }
        } else {
            return;
        }

        // A single atomic increment, including concurrent first views of the day.
        $increment = $this->db->getDatabasePlatform() instanceof AbstractMySQLPlatform
            ? 'ON DUPLICATE KEY UPDATE views = views + 1'
            : 'ON CONFLICT (kind, content_id, day) DO UPDATE SET views = plugin_analytics_daily.views + 1';
        $this->db->executeStatement(
            'INSERT INTO plugin_analytics_daily (kind, content_id, day, views) VALUES (?, ?, ?, 1) '.$increment,
            [$kind, $id, $this->today()->format('Y-m-d')],
        );
    }

    /**
     * @param list<string> $ids
     *
     * @return array<string, array<string, mixed>>
     */
    public function library(string $kind, array $ids): array
    {
        $today = $this->today();

        return $this->db->executeQuery(
            'SELECT content_id, SUM(CASE WHEN day BETWEEN ? AND ? THEN views ELSE 0 END) AS recent, SUM(views) AS total
             FROM plugin_analytics_daily WHERE kind = ? AND content_id IN (?) GROUP BY content_id',
            [$today->modify('-29 days')->format('Y-m-d'), $today->format('Y-m-d'), $kind, $ids],
            [ParameterType::STRING, ParameterType::STRING, ParameterType::STRING, ArrayParameterType::STRING],
        )->fetchAllAssociativeIndexed();
    }

    /** @return array<string, mixed> */
    public function report(int $days): array
    {
        $today = $this->today();
        $start = $today->modify('-'.($days - 1).' days');
        $since = $start->format('Y-m-d');
        $end = $today->format('Y-m-d');
        $daily = [];
        // Derive each calendar day independently. DST can skip midnight in some zones.
        for ($offset = $days - 1; $offset >= 0; --$offset) {
            $daily[$today->modify("-$offset days")->format('Y-m-d')] = 0;
        }
        $current = $previous = ['all' => 0, 'post' => 0, 'page' => 0];
        // Read totals and rankings in one statement so a concurrent view cannot split the report.
        $top = [];
        $rows = $this->db->fetchAllAssociative(
            'SELECT day, kind, NULL AS content_id, SUM(views) AS hits FROM plugin_analytics_daily
             WHERE day BETWEEN ? AND ? GROUP BY day, kind
             UNION ALL
             SELECT NULL, kind, content_id, hits FROM (
                 SELECT kind, content_id, SUM(views) AS hits FROM plugin_analytics_daily
                 WHERE day BETWEEN ? AND ? GROUP BY kind, content_id
                 ORDER BY hits DESC, kind, content_id LIMIT 20
             ) AS ranked
             ORDER BY hits DESC, kind, content_id',
            [$today->modify('-'.(2 * $days - 1).' days')->format('Y-m-d'), $end, $since, $end],
        );
        foreach ($rows as $row) {
            if (null !== $row['content_id']) {
                $top[] = $row;
                continue;
            }
            $hits = (int) $row['hits'];
            if ($row['day'] < $since) {
                $previous[$row['kind']] += $hits;
                $previous['all'] += $hits;
            } else {
                $daily[$row['day']] += $hits;
                $current[$row['kind']] += $hits;
                $current['all'] += $hits;
            }
        }
        $ids = ['post' => [], 'page' => []];
        foreach ($top as $item) {
            $ids[$item['kind']][] = $item['content_id'];
        }
        $posts = $this->posts->forIds($ids['post']);
        $pages = $this->pages->publishedTitles($ids['page']);
        foreach ($top as $i => $item) {
            $id = $item['content_id'];
            $top[$i]['title'] = 'post' === $item['kind']
                ? ($posts[$id]->publishedTitle ?? 'Unavailable post')
                : ($pages[$id] ?? 'Unavailable page');
        }

        return compact('days', 'since', 'end', 'daily', 'current', 'previous', 'top');
    }
}
