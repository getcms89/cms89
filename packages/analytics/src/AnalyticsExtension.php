<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Twig\Extension\AbstractExtension;
use Twig\Extension\GlobalsInterface;

final class AnalyticsExtension extends AbstractExtension implements GlobalsInterface
{
    public function __construct(private readonly PluginManager $plugins, private readonly ViewCounts $counts)
    {
    }

    public function getGlobals(): array
    {
        return ['cms89_analytics' => $this];
    }

    public function mode(): string
    {
        return $this->plugins->settings('analytics')['mode'];
    }

    public function enabled(): bool
    {
        return $this->plugins->isEnabled('analytics');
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
