<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\ScriptPermissions;

final readonly class AnalyticsCollection
{
    public function __construct(private PluginManager $plugins, private ScriptPermissions $permissions)
    {
    }

    /** @return array<string,mixed>|null Current collection settings, or null when paused. */
    public function settings(bool $automatic = false): ?array
    {
        if (!$this->plugins->isEnabled('analytics')) {
            return null;
        }
        $settings = $this->plugins->settings('analytics');

        return 'basic' === $settings['mode'] || $this->permissions->allows('analytics', $automatic) ? $settings : null;
    }

    public function tracksVisitors(): bool
    {
        return 'advanced' === ($this->settings()['mode'] ?? null);
    }
}
