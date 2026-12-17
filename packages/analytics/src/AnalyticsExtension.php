<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\DBAL\Connection;
use Twig\Extension\AbstractExtension;
use Twig\Extension\GlobalsInterface;

final class AnalyticsExtension extends AbstractExtension implements GlobalsInterface
{
    public function __construct(private readonly PluginManager $plugins, private readonly ViewCounts $counts, private readonly Connection $db, private readonly VisitReports $visits)
    {
    }

    public function getGlobals(): array
    {
        return ['cms89_analytics' => $this];
    }

    /** @return array{views:int,visitors?:?int,identified?:int,recent?:?int,started?:?string} */
    public function overview(): array
    {
        $today = $this->counts->today();
        if (in_array($this->mode(), ['advanced', 'hybrid'], true)) {
            return $this->visits->overview($today);
        }
        $range = [$today->modify('-6 days')->format('Y-m-d'), $today->format('Y-m-d')];

        return ['views' => (int) $this->db->fetchOne('SELECT SUM(views) FROM plugin_analytics_daily WHERE day BETWEEN ? AND ?', $range)];
    }

    public function mode(): string
    {
        return $this->plugins->settings('analytics')['mode'];
    }

    public function enabled(): bool
    {
        return $this->plugins->isEnabled('analytics');
    }

    public function pageCountControls(): bool
    {
        // A saved objection also applies after an administrator switches modes.
        return true;
    }

    /**
     * @param list<string> $ids
     *
     * @return array<string, array<string, mixed>>
     */
    public function library(string $kind, array $ids): array
    {
        return $this->counts->library($kind, $ids);
    }
}
