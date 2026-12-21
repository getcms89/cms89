<?php

declare(strict_types=1);

namespace Cms89\EditorialReview;

use Cms89\Cms\Ai\Contracts\AiUsageDefinition;
use Cms89\Cms\Ai\Contracts\AiUsageProvider;
use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('cms89.plugin')]
#[AutoconfigureTag('app.plugin_ai_usage')]
final class EditorialReviewPlugin implements PluginProvider, AiUsageProvider
{
    public const ID = 'editorial-review';

    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: self::ID, name: 'Editorial review', package: 'cms89/editorial-review', apiVersion: 1,
            description: 'Let editors request feedback on a saved page or blog post before publishing.',
        );
    }

    public function aiUsage(): AiUsageDefinition
    {
        return new AiUsageDefinition(self::ID, 'Advice on saved pages and posts');
    }

    /** Editorial review has no settings: it uses the provider and model chosen in AI settings. */
    public function normalizeSettings(array $settings): array
    {
        if ([] !== $settings) {
            throw new UserFacingError('Editorial review has no settings of its own. Choose the provider and model in AI settings.');
        }

        return [];
    }
}
