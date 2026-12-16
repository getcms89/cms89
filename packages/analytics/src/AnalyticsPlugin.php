<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('cms89.plugin')]
final readonly class AnalyticsPlugin implements PluginProvider
{
    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'analytics', name: 'Analytics', package: 'cms89/analytics',
            description: 'Count daily page and post views without visitor profiles or tracking cookies.',
            apiVersion: 4, settingsRoute: 'admin_analytics',
        );
    }

    /**
     * @param array<string, mixed> $settings
     *
     * @return array{}
     */
    public function normalizeSettings(array $settings): array
    {
        return [];
    }
}
