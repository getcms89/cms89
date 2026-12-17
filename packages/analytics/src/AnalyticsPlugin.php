<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Ai\Contracts\AiUsageDefinition;
use Cms89\Cms\Ai\Contracts\AiUsageProvider;
use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PublicScript;
use Cms89\Cms\Plugins\Contracts\PublicScriptProvider;
use Cms89\Cms\Plugins\Contracts\ScriptDisclosure;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('cms89.plugin')]
#[AutoconfigureTag('app.plugin_ai_usage')]
final readonly class AnalyticsPlugin implements PublicScriptProvider, AiUsageProvider
{
    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'analytics', name: 'Analytics', package: 'cms89/analytics',
            description: 'Private page and post reports with optional audience, engagement and AI insights.',
            apiVersion: 4, settingsRoute: 'admin_analytics',
        );
    }

    public function aiUsage(): AiUsageDefinition
    {
        return new AiUsageDefinition('analytics', 'On request, suggest editorial actions from published titles and aggregate statistics.', 'admin_analytics');
    }

    /** @param array<string,mixed> $settings
     * @return array{mode:string,campaigns:string,referrers:string,retention:int}
     */
    public function normalizeSettings(array $settings): array
    {
        return [
            'mode' => in_array($settings['mode'] ?? null, ['consent', 'enhanced', 'advanced'], true) ? $settings['mode'] : 'basic',
            'campaigns' => implode(', ', array_unique(array_map('trim', explode(',', strtolower($settings['campaigns'] ?? ''))))),
            'referrers' => implode(', ', array_unique(array_map('trim', explode(',', strtolower($settings['referrers'] ?? ''))))),
            'retention' => in_array($settings['retention'] ?? null, [90, 365, 730], true) ? $settings['retention'] : 0,
        ];
    }

    public function scripts(array $settings): iterable
    {
        if ('basic' !== $settings['mode']) {
            $name = match ($settings['mode']) {
                'advanced' => 'CMS89 audience, engagement and visits across pages using a random browser ID for 90 days',
                'enhanced' => 'CMS89 audience and engagement',
                default => 'CMS89 page views',
            };
            // Options are part of the shared consent revision. Keep unchanged manifests stable on upgrade.
            $options = ['mode' => $settings['mode'], 'campaigns' => $settings['campaigns']];
            if ('consent' !== $settings['mode'] && '' !== $settings['referrers']) {
                $options['referrers'] = $settings['referrers'];
            }
            $description = match ($settings['mode']) {
                'advanced' => 'CMS89 measures page views and reading activity. With your permission, a random browser ID links visits for up to 90 days.',
                'enhanced' => 'CMS89 measures page views, traffic sources and reading activity.',
                default => 'CMS89 counts page views to show which pages people visit.',
            };
            $advanced = 'advanced' === $settings['mode'];
            yield new PublicScript($name, 'analytics', position: 'footer', asset: 'bundles/cms89analytics/view.js', options: $options,
                disclosure: new ScriptDisclosure($description, 'analytics_privacy',
                    $advanced ? 'Analytics uses a random browser ID for up to 90 days with your permission.' : null,
                    $advanced ? 90 : null));
        }
    }
}
