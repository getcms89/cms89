<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Analytics\Domain\DetailReceipt;
use Cms89\Cms\Blog\Contracts\PostReferences;
use Cms89\Cms\Blog\Contracts\PublicationCalendar;
use Cms89\Cms\Content\Contracts\PagePublicationDate;
use Cms89\Cms\Content\Contracts\PublishedPageTitles;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Symfony\Component\Clock\ClockInterface;

final readonly class ViewCounts
{
    public function __construct(
        private Connection $db,
        private SiteConfiguration $site,
        private PostReferences $posts,
        private PublishedPageTitles $pages,
        private ClockInterface $clock,
        private ?PublicationCalendar $calendar = null,
        private ?PagePublicationDate $pageDates = null,
        private ?VisitReports $visits = null,
    ) {
    }

    public function today(): \DateTimeImmutable
    {
        return $this->now()->setTime(12, 0);
    }

    private function now(): \DateTimeImmutable
    {
        return $this->clock->now()->setTimezone(new \DateTimeZone($this->site->get()->identity['timezone']));
    }

    /**
     * @param array<string,array{string,int}> $metrics
     * @param \Closure(string,int):void|null  $onView  record additional data in the same write transaction
     */
    public function record(string $kind, string $id, array $metrics = [], ?string $engagementDay = null, ?\Closure $onView = null, ?DetailReceipt $receipt = null): ?string
    {
        if ('post' === $kind) {
            if (!($this->posts->forIds([$id])[$id] ?? null)?->isPublished()) {
                return null;
            }
        } elseif ('page' === $kind) {
            if (!isset($this->pages->publishedTitles([$id])[$id])) {
                return null;
            }
        } else {
            return null;
        }

        $now = $this->now();
        $today = $now->setTime(12, 0);
        $day = $today->format('Y-m-d');
        $engagement = null !== $engagementDay;
        // Hybrid details describe an already counted page. Never link an old open
        // page to a new day's visitor, or create a visit without a page total.
        if (null !== $receipt && ($engagementDay ?? $day) !== $receipt->day) {
            return null;
        }
        if ($engagement) {
            // The browser echoes the site day from the view response, never a visitor or session ID.
            if (!in_array($engagementDay, [$day, $today->modify('-1 day')->format('Y-m-d')], true)
                || !$this->db->fetchOne('SELECT 1 FROM plugin_analytics_daily WHERE kind = ? AND content_id = ? AND day = ?', [$kind, $id, $engagementDay])) {
                return null;
            }
            $day = $engagementDay;
        } elseif ($metrics) {
            $metrics['hour'] = [$now->format('H').':00', 1];
        }

        // Keep all increments for one request together.
        return $this->db->transactional(function () use ($kind, $id, $metrics, $engagement, $day, $now, $onView, $receipt): ?string {
            $mysql = $this->db->getDatabasePlatform() instanceof AbstractMySQLPlatform;
            if (null !== $receipt) {
                if (!$this->claim($kind, $id, $receipt, $engagement)) {
                    return null;
                }
            } elseif (!$engagement) {
                $this->db->executeStatement(
                    'INSERT INTO plugin_analytics_daily (kind, content_id, day, views) VALUES (?, ?, ?, 1) '.
                    ($mysql ? 'ON DUPLICATE KEY UPDATE views = views + 1'
                        : 'ON CONFLICT (kind, content_id, day) DO UPDATE SET views = plugin_analytics_daily.views + 1'),
                    [$kind, $id, $day],
                );
            }
            if (!$engagement && null !== $onView) {
                $onView($day, $now->getTimestamp());
            }
            $rows = $params = [];
            foreach ($metrics as $metric => [$bucket,$hits]) {
                if ($hits > 0) {
                    $rows[] = '(?,?,?,?,?,?)';
                    array_push($params, $kind, $id, $day, $metric, $bucket, $hits);
                }
            }
            if ($rows) {
                $this->db->executeStatement(
                    'INSERT INTO plugin_analytics_metrics (kind,content_id,day,metric,bucket,hits) VALUES '.implode(',', $rows).
                    ($mysql ? ' ON DUPLICATE KEY UPDATE hits = hits + VALUES(hits)'
                        : ' ON CONFLICT (kind,content_id,day,metric,bucket) DO UPDATE SET hits = plugin_analytics_metrics.hits + excluded.hits'),
                    $params,
                );
            }

            return $day;
        });
    }

    /** Claim the event in the same transaction as its metrics, including lock fallback. */
    private function claim(string $kind, string $id, DetailReceipt $receipt, bool $engagement): bool
    {
        if ($engagement) {
            return 1 === (int) $this->db->executeStatement(
                'UPDATE plugin_analytics_receipts SET sampled = 1 WHERE digest = ? AND sampled = 0',
                [$receipt->digest],
            );
        }

        // All claims for a page and day serialize on its total. SQLite needs a
        // write first to avoid upgrading a stale read snapshot under load.
        $filter = ' WHERE kind = ? AND content_id = ? AND day = ?';
        $params = [$kind, $id, $receipt->day];
        $sqlite = $this->db->getDatabasePlatform() instanceof SQLitePlatform;
        if ($sqlite) {
            $this->db->executeStatement('UPDATE plugin_analytics_daily SET views = views'.$filter, $params);
        }
        $views = (int) $this->db->fetchOne('SELECT views FROM plugin_analytics_daily'.$filter.($sqlite ? '' : ' FOR UPDATE'), $params);
        if (!$views || $this->db->fetchOne('SELECT 1 FROM plugin_analytics_receipts WHERE digest = ?', [$receipt->digest])) {
            return false;
        }

        // Every audience view has exactly one source. Even a fresh event key
        // cannot account for more views than the page actually received.
        if ($views <= (int) $this->db->fetchOne('SELECT SUM(hits) FROM plugin_analytics_metrics'.$filter." AND metric = 'source'", $params)) {
            return false;
        }
        $this->db->insert('plugin_analytics_receipts', ['digest' => $receipt->digest, 'day' => $receipt->day, 'sampled' => 0]);

        return true;
    }

    public function prune(int $retention): int
    {
        $today = $this->today();
        $visitorCutoff = $today->modify('-89 days')->format('Y-m-d');
        $yesterday = $today->modify('-1 day')->format('Y-m-d');

        return $this->db->transactional(function () use ($today, $yesterday, $retention, $visitorCutoff): int {
            // Samples can arrive the day after a view, even with unlimited retention.
            $removed = (int) $this->db->executeStatement('DELETE FROM plugin_analytics_receipts WHERE day < ?', [$yesterday]);
            if ($retention < 1) {
                return $removed + (int) $this->db->executeStatement('DELETE FROM plugin_analytics_visits WHERE day < ?', [$visitorCutoff]);
            }
            $cutoff = $today->modify('-'.($retention - 1).' days')->format('Y-m-d');

            return $removed + (int) $this->db->executeStatement('DELETE FROM plugin_analytics_daily WHERE day < ?', [$cutoff])
                + (int) $this->db->executeStatement('DELETE FROM plugin_analytics_metrics WHERE day < ?', [$cutoff])
                + (int) $this->db->executeStatement('DELETE FROM plugin_analytics_visits WHERE day < ?', [max($cutoff, $visitorCutoff)]);
        });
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
    public function report(int $days, ?\DateTimeImmutable $until = null, ?string $kind = null, ?string $id = null): array
    {
        // A caller already in a transaction owns its isolation level. Otherwise keep
        // all reads, including metrics and milestones, on one short-lived snapshot.
        if ($this->db->isTransactionActive()) {
            return $this->readReport($days, $until, $kind, $id);
        }

        $platform = $this->db->getDatabasePlatform();
        // SET TRANSACTION applies to the next transaction on MySQL and the current
        // transaction on PostgreSQL. SQLite takes a snapshot on its first read.
        if ($platform instanceof AbstractMySQLPlatform) {
            $this->db->executeStatement('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
        }

        return $this->db->transactional(function () use ($platform, $days, $until, $kind, $id): array {
            if ($platform instanceof PostgreSQLPlatform) {
                $this->db->executeStatement('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
            }

            return $this->readReport($days, $until, $kind, $id);
        });
    }

    /** @return array<string, mixed> */
    private function readReport(int $days, ?\DateTimeImmutable $until, ?string $kind, ?string $id): array
    {
        $today = $this->today();
        $until ??= $today;
        $since = $until->modify('-'.($days - 1).' days')->format('Y-m-d');
        $end = $until->format('Y-m-d');
        $before = $until->modify('-'.(2 * $days - 1).' days')->format('Y-m-d');
        $daily = $prior = [];
        for ($offset = 2 * $days - 1; $offset >= 0; --$offset) {
            $key = $until->modify("-$offset days")->format('Y-m-d');
            if ($offset >= $days) {
                $prior[$key] = 0;
            } else {
                $daily[$key] = 0;
            }
        }
        $current = $previous = ['all' => 0, 'post' => 0, 'page' => 0];
        $top = [];
        $filter = null === $id ? '' : ' AND kind = ? AND content_id = ?';
        $scope = null === $id ? [] : [$kind, $id];
        // One statement keeps totals, comparisons and rankings consistent while visits arrive.
        $rows = $this->db->fetchAllAssociative(
            "SELECT day, kind, NULL AS content_id, SUM(views) AS hits, 0 AS earlier FROM plugin_analytics_daily
             WHERE day BETWEEN ? AND ? $filter GROUP BY day, kind
             UNION ALL
             SELECT NULL, kind, content_id, hits, earlier FROM (
                 SELECT kind,content_id,SUM(CASE WHEN day >= ? THEN views ELSE 0 END) AS hits,
                 SUM(CASE WHEN day < ? THEN views ELSE 0 END) AS earlier
                 FROM plugin_analytics_daily WHERE day BETWEEN ? AND ? $filter GROUP BY kind,content_id
                 ORDER BY hits DESC, earlier DESC, kind, content_id LIMIT 20
             ) AS ranked
             ORDER BY hits DESC, earlier DESC, kind, content_id",
            [$before, $end, ...$scope, $since, $since, $before, $end, ...$scope],
        );
        foreach ($rows as $row) {
            $hits = (int) $row['hits'];
            if (null !== $row['content_id']) {
                $top[] = ['content_id' => $row['content_id'], 'kind' => $row['kind'], 'hits' => $hits, 'earlier' => (int) $row['earlier'], 'change' => $hits - (int) $row['earlier']];
            } elseif ($row['day'] < $since) {
                $prior[$row['day']] += $hits;
                $previous[$row['kind']] += $hits;
                $previous['all'] += $hits;
            } else {
                $daily[$row['day']] += $hits;
                $current[$row['kind']] += $hits;
                $current['all'] += $hits;
            }
        }
        $first = $this->db->fetchOne('SELECT MIN(day) FROM plugin_analytics_daily');
        $movement = [];
        if (null === $id && null !== $first && $first <= $before) {
            // Rank across the whole library, including stories that fell out of the top twenty.
            foreach (['gains' => 'DESC', 'losses' => 'ASC'] as $name => $order) {
                $direction = 'gains' === $name ? '>' : '<';
                $movement[$name] = $this->db->fetchAllAssociative(
                    "SELECT kind, content_id, delta FROM (
                        SELECT kind, content_id, SUM(CASE WHEN day >= ? THEN views ELSE -views END) AS delta
                        FROM plugin_analytics_daily WHERE day BETWEEN ? AND ? GROUP BY kind, content_id
                    ) AS changes WHERE delta $direction 0 ORDER BY delta $order, kind, content_id LIMIT 5",
                    [$since, $before, $end],
                );
            }
        }
        $ids = ['post' => [], 'page' => []];
        if (null !== $id) {
            $ids[$kind][] = $id;
        } else {
            foreach (array_merge($top, ...array_values($movement)) as $row) {
                $ids[$row['kind']][] = $row['content_id'];
            }
        }
        $posts = $this->posts->forIds(array_values(array_unique($ids['post'])));
        $pages = $this->pages->publishedTitles(array_values(array_unique($ids['page'])));
        $titles = ['page' => $pages, 'post' => []];
        foreach ($posts as $post) {
            if ($post->isPublished()) {
                $titles['post'][$post->id] = $post->publishedTitle;
            }
        }
        foreach ($top as $i => $item) {
            $top[$i]['title'] = $titles[$item['kind']][$item['content_id']] ?? 'Unavailable '.$item['kind'];
            $top[$i]['published'] = isset($titles[$item['kind']][$item['content_id']]);
        }
        foreach ($movement as $name => $items) {
            foreach ($items as $i => $item) {
                $movement[$name][$i]['title'] = $titles[$item['kind']][$item['content_id']] ?? null;
            }
        }
        $detail = null;
        if (null !== $id && null !== $kind) {
            $history = $this->db->fetchAssociative('SELECT MIN(day) AS earliest, SUM(views) AS total FROM plugin_analytics_daily WHERE kind = ? AND content_id = ?', [$kind, $id]);
            $detail = ['title' => $titles[$kind][$id] ?? 'Unavailable '.$kind, 'kind' => $kind, 'id' => $id,
                'total' => (int) ($history['total'] ?? 0)];
            $earliest = $history['earliest'] ?? null;
            if ('post' === $kind && isset($posts[$id])) {
                $detail += $this->milestones($id, $posts[$id]->publishedAt, $posts[$id]->modifiedAt, $today, $first);
            }
            // Include days with zero views after publication. Preserve earlier traffic on republished items.
            $published = 'page' === $kind ? $this->pageDates?->publishedAt($id)?->setTimezone($today->getTimezone())->format('Y-m-d') : ($detail['published'] ?? null);
            if (null !== $published && null !== $first) {
                $first = max($first, min($published, $earliest ?? $published));
            } else {
                $first = $earliest;
            }
        }
        $metrics = [];
        foreach ($this->db->fetchAllAssociative(
            "SELECT metric,bucket,SUM(hits) AS hits FROM plugin_analytics_metrics
             WHERE day BETWEEN ? AND ? $filter GROUP BY metric,bucket ORDER BY hits DESC,bucket",
            [$since, $end, ...$scope],
        ) as $row) {
            $metrics[$row['metric']][$row['bucket']] = (int) $row['hits'];
        }
        $engagement = [];
        foreach ($this->db->fetchAllAssociative(
            "SELECT CASE WHEN day >= ? THEN 'current' ELSE 'previous' END AS period,
                SUM(CASE WHEN metric = 'depth' THEN hits ELSE 0 END) AS samples,
                SUM(CASE WHEN metric = 'seconds' THEN hits ELSE 0 END) AS seconds
             FROM plugin_analytics_metrics WHERE day BETWEEN ? AND ? $filter AND metric IN ('depth', 'seconds') GROUP BY period",
            [$since, $before, $end, ...$scope],
        ) as $row) {
            if ($row['samples']) {
                $engagement[$row['period']] = (int) round($row['seconds'] / $row['samples']);
            }
        }
        $observed = 0;
        $weekdays = [];
        foreach ($daily as $date => $hits) {
            if (null === $first || $date < $first) {
                continue;
            }
            ++$observed;
            $weekday = (new \DateTimeImmutable($date))->format('D');
            $weekdays[$weekday][] = $hits;
        }
        $weekdays = array_map(static fn (array $hits) => round(array_sum($hits) / count($hits), 1), $weekdays);
        arsort($weekdays);
        $partial = null === $first || $first > $before;
        $todayKey = $today->format('Y-m-d');

        $visits = $this->visits?->report($before, $since, $end, $today, $scope, $prior + $daily) ?? [];

        return compact('movement', 'engagement', 'visits', 'observed', 'days', 'since', 'end', 'daily', 'current', 'previous', 'prior', 'top', 'detail', 'metrics', 'weekdays', 'first', 'partial', 'todayKey');
    }

    /** @return array<string,mixed> */
    private function milestones(string $id, ?\DateTimeImmutable $published, ?\DateTimeImmutable $modified, \DateTimeImmutable $today, ?string $first): array
    {
        if (null === $published) {
            return [];
        }
        $zone = $today->getTimezone();
        $start = $published->setTimezone($zone)->setTime(12, 0);
        $day = $start->format('Y-m-d');
        $result = ['published' => $day, 'launch' => []];
        $range = function (string $from, string $to) use ($id): int {
            return (int) $this->db->fetchOne("SELECT SUM(views) FROM plugin_analytics_daily WHERE kind='post' AND content_id=? AND day BETWEEN ? AND ?", [$id, $from, $to]);
        };
        if (null !== $first && $first <= $day) {
            foreach ([1, 7, 30] as $span) {
                $end = $start->modify('+'.($span - 1).' days');
                if ($end < $today) {
                    $result['launch'][$span] = $range($day, $end->format('Y-m-d'));
                }
            }
        }
        if (isset($result['launch'][7]) && $this->calendar) {
            $result['benchmark'] = $this->firstWeekBenchmark($published, $zone, $first);
        }
        $update = $modified?->setTimezone($zone)->setTime(12, 0);
        if (null !== $update && $update > $start) {
            $result['updated'] = $update->format('Y-m-d');
            if (null !== $first) {
                $firstFullDay = '00:00:00.000000' === $published->setTimezone($zone)->format('H:i:s.u') ? $start : $start->modify('+1 day');
                // The first recorded day may itself have only partial tracking coverage.
                $from = max($firstFullDay, new \DateTimeImmutable($first.' 12:00 +1 day', $zone));
                $span = min(7, (int) $from->diff($update)->format('%r%a'), (int) $update->diff($today)->format('%r%a') - 1);
                if ($span > 0) {
                    $result['impact'] = ['days' => $span,
                        'start' => $update->modify("-$span days")->format('Y-m-d'),
                        'end' => $update->modify("+$span days")->format('Y-m-d'),
                        'before' => $range($update->modify("-$span days")->format('Y-m-d'), $update->modify('-1 day')->format('Y-m-d')),
                        'after' => $range($update->modify('+1 day')->format('Y-m-d'), $update->modify("+$span days")->format('Y-m-d'))];
                }
            }
        }

        return $result;
    }

    /** @return array{size:int,mean:float}|null */
    private function firstWeekBenchmark(\DateTimeImmutable $publication, \DateTimeZone $zone, string $first): ?array
    {
        $windows = $params = [];
        foreach ($this->calendar?->preceding($publication) ?? [] as $id => $at) {
            $day = $at->setTimezone($zone)->setTime(12, 0);
            if ($day->format('Y-m-d') < $first) {
                continue;
            }
            $windows[] = '(content_id=? AND day BETWEEN ? AND ?)';
            array_push($params, $id, $day->format('Y-m-d'), $day->modify('+6 days')->format('Y-m-d'));
        }
        if (count($windows) < 3) {
            return null;
        }
        // Include posts with no visits in the denominator.
        $sum = (int) $this->db->fetchOne("SELECT SUM(views) FROM plugin_analytics_daily WHERE kind='post' AND (".implode(' OR ', $windows).')', $params);

        return ['size' => count($windows), 'mean' => round($sum / count($windows), 1)];
    }
}
