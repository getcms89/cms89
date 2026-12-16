<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Blog\Contracts\PostReferences;
use Cms89\Cms\Content\Contracts\PublishedPageTitles;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Symfony\Component\Clock\ClockInterface;

final readonly class VisitReports
{
    public function __construct(
        private Connection $db,
        private ClockInterface $clock,
        private PublishedPageTitles $pages,
        private PostReferences $posts,
        private PluginManager $plugins,
    ) {
    }

    /** @return array{views:int,visitors:?int,identified:int,recent:int,started:?string} */
    public function overview(\DateTimeImmutable $today): array
    {
        $end = $today->format('Y-m-d');
        $since = $today->modify('-6 days')->format('Y-m-d');
        $cutoff = $today->modify('-89 days')->format('Y-m-d');
        $totals = $this->db->fetchAssociative(
            'SELECT (SELECT SUM(views) FROM plugin_analytics_daily WHERE day BETWEEN ? AND ?) AS views,
                COUNT(DISTINCT browser_id) AS visitors, SUM(hits) AS identified,
                (SELECT MIN(day) FROM plugin_analytics_visits WHERE day BETWEEN ? AND ?) AS first_day,
                (SELECT COUNT(DISTINCT browser_id) FROM plugin_analytics_visits WHERE last_seen > ?) AS recent
             FROM plugin_analytics_visits WHERE day BETWEEN ? AND ?',
            [$since, $end, $cutoff, $end, $this->clock->now()->getTimestamp() - 300, $since, $end],
        );
        $views = (int) $totals['views'];
        $identified = (int) $totals['identified'];
        $first = $totals['first_day'];
        // Match the full report on quiet weeks and weeks without any usable browser IDs.
        $measured = null !== $first && (0 === $views || $identified > 0);

        return [
            'views' => $views, 'visitors' => $measured ? (int) $totals['visitors'] : null,
            'identified' => $identified, 'recent' => (int) $totals['recent'],
            'started' => $first > $since ? $first : null,
        ];
    }

    /** @param list<string> $scope */
    public function recent(array $scope = []): int
    {
        $filter = $scope ? ' AND kind = ? AND content_id = ?' : '';

        return (int) $this->db->fetchOne(
            'SELECT COUNT(DISTINCT browser_id) FROM plugin_analytics_visits WHERE last_seen > ?'.$filter,
            [$this->clock->now()->getTimestamp() - 300, ...$scope],
        );
    }

    /**
     * @param list<string>      $scope
     * @param array<string,int> $viewsByDay All views in both periods, including days without traffic
     *
     * @return array<string,mixed>
     */
    public function report(string $before, string $since, string $end, \DateTimeImmutable $today, array $scope, array $viewsByDay): array
    {
        $cutoff = $today->modify('-89 days')->format('Y-m-d');
        $todayKey = $today->format('Y-m-d');
        $expired = $this->clock->now()->getTimestamp() - VisitRecorder::TIMEOUT;
        $filter = $scope ? ' AND kind = ? AND content_id = ?' : '';
        $first = $this->db->fetchOne('SELECT MIN(day) FROM plugin_analytics_visits WHERE day >= ?'.$filter, [$cutoff, ...$scope]);
        if (!$first || $first > $end) {
            return [];
        }

        $summary = [];
        $params = [max($before, $cutoff), $end, ...$scope];
        // At most one last row per session. Exclude open sessions from exits and bounce rates.
        $finished = 'is_last = 1 AND (day < ? OR last_seen <= ?)';
        $rows = $this->db->fetchAllAssociative(
            "SELECT CASE WHEN day >= ? THEN 'current' ELSE 'previous' END AS period,
                COUNT(DISTINCT browser_id) AS visitors, COUNT(DISTINCT session_id) AS sessions,
                COUNT(DISTINCT CASE WHEN repeat_visit = 1 THEN browser_id END) AS returning_count,
                SUM(hits) AS views, SUM(CASE WHEN origin = 'entry' THEN 1 ELSE 0 END) AS entries,
                SUM(CASE WHEN $finished THEN 1 ELSE 0 END) AS exits,
                COUNT(DISTINCT CASE WHEN $finished THEN browser_id END) AS completed_browsers,
                SUM(CASE WHEN origin = 'entry' AND $finished THEN 1 ELSE 0 END) AS bounces
             FROM plugin_analytics_visits WHERE day BETWEEN ? AND ? $filter GROUP BY period",
            [$since, $todayKey, $expired, $todayKey, $expired, $todayKey, $expired, ...$params],
        );
        foreach ($rows as $row) {
            $total = (int) $row['visitors'];
            $returning = (int) $row['returning_count'];
            $sessions = (int) $row['sessions'];
            $finishedCount = (int) $row['exits'];
            $summary[$row['period']] = [
                'visitors' => $total, 'sessions' => $sessions, 'returning' => $returning, 'new' => $total - $returning,
                'views' => (int) $row['views'], 'pages' => round((int) $row['views'] / $sessions, 2),
                'entries' => (int) $row['entries'], 'exits' => $finishedCount,
                'completedBrowsers' => (int) $row['completed_browsers'],
                'bounce' => !$scope && $finishedCount ? round(100 * (int) $row['bounces'] / $finishedCount, 1) : null,
            ];
        }
        $tracked = $this->db->fetchAllAssociativeIndexed(
            "SELECT day, COUNT(DISTINCT browser_id) AS visitors, COUNT(DISTINCT session_id) AS sessions, SUM(hits) AS views
             FROM plugin_analytics_visits WHERE day BETWEEN ? AND ? $filter GROUP BY day", $params,
        );
        $daily = $gaps = [];
        $paused = $end === $todayKey && (!$this->plugins->isEnabled('analytics') || 'advanced' !== $this->plugins->settings('analytics')['mode']);
        foreach ($viewsByDay as $day => $views) {
            if ($day < $first) {
                continue;
            }
            $row = $tracked[$day] ?? null;
            // Keep observed counts on mixed days, but never infer zero visitors
            // from unidentified views or when collection is currently paused.
            if (($paused && $day === $todayKey) || (int) ($row['views'] ?? 0) < $views) {
                $gaps[$day < $since ? 'previous' : 'current'] = true;
                if (null === $row) {
                    continue;
                }
            }
            $daily[$day] = ['visitors' => (int) ($row['visitors'] ?? 0), 'sessions' => (int) ($row['sessions'] ?? 0)];
        }
        $paths = [];
        if (isset($summary['current'])) {
            $paths = $this->paths(max($since, $cutoff), $end, $scope, $todayKey, $expired);
        }

        $quiet = ['visitors' => 0, 'sessions' => 0, 'returning' => 0, 'new' => 0, 'views' => 0,
            'entries' => 0, 'exits' => 0, 'completedBrowsers' => 0, 'pages' => null, 'bounce' => null];
        if (!isset($gaps['current'])) {
            $summary['current'] ??= $quiet;
        }
        if ($first < $since && !isset($gaps['previous'])) {
            $summary['previous'] ??= $quiet;
        }

        return ['first' => $first, 'partial' => $first > $before || (bool) $gaps, 'gaps' => $gaps, 'daily' => $daily, 'paths' => $paths,
            'recent' => $end === $todayKey ? $this->recent($scope) : null] + $summary;
    }

    /**
     * @param list<string> $scope
     *
     * @return array<string,list<array<string,mixed>>>
     */
    private function paths(string $since, string $end, array $scope, string $today, int $expired): array
    {
        $base = ' FROM plugin_analytics_visits WHERE day BETWEEN ? AND ?';
        $groups = [];
        if (!$scope) {
            foreach (['entries' => "origin = 'entry'", 'exits' => 'is_last = 1 AND (day < ? OR last_seen <= ?)'] as $name => $filter) {
                $groups[$name] = $this->db->fetchAllAssociative(
                    "SELECT kind, content_id, COUNT(*) AS hits $base AND $filter
                     GROUP BY kind, content_id ORDER BY hits DESC, kind, content_id LIMIT 5",
                    'exits' === $name ? [$since, $end, $today, $expired] : [$since, $end],
                );
            }
        }
        $destination = $this->db->getDatabasePlatform() instanceof AbstractMySQLPlatform ? "CONCAT(kind, ':', content_id)" : "kind || ':' || content_id";
        $groups['next'] = $this->db->fetchAllAssociative(
            "SELECT origin, kind, content_id, SUM(hits) AS hits, COUNT(DISTINCT browser_id) AS contributors $base AND origin <> 'entry' AND origin <> ($destination)"
            .($scope ? ' AND origin = ?' : '').' GROUP BY origin, kind, content_id ORDER BY hits DESC, origin, kind, content_id LIMIT 8',
            $scope ? [$since, $end, implode(':', $scope)] : [$since, $end],
        );
        $ids = ['post' => [], 'page' => []];
        foreach ($groups as $rows) {
            foreach ($rows as $row) {
                $ids[$row['kind']][] = $row['content_id'];
                if (isset($row['origin'])) {
                    [$kind, $id] = explode(':', $row['origin']);
                    $ids[$kind][] = $id;
                }
            }
        }
        $titles = ['page' => $this->pages->publishedTitles(array_values(array_unique($ids['page']))), 'post' => []];
        foreach ($this->posts->forIds(array_values(array_unique($ids['post']))) as $post) {
            if ($post->isPublished()) {
                $titles['post'][$post->id] = $post->publishedTitle;
            }
        }
        foreach ($groups as $name => $rows) {
            foreach ($rows as $i => $row) {
                $groups[$name][$i]['title'] = $titles[$row['kind']][$row['content_id']] ?? null;
                if (isset($row['origin']) && !$scope) {
                    [$kind, $id] = explode(':', $row['origin']);
                    $groups[$name][$i]['from'] = $titles[$kind][$id] ?? 'Unavailable '.$kind;
                }
            }
        }

        return $groups;
    }
}
