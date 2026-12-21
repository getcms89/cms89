<?php

declare(strict_types=1);

namespace Cms89\Events;

use Cms89\Cms\Ai\Contracts\AiUsageDefinition;
use Cms89\Cms\Ai\Contracts\AiUsageProvider;
use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('cms89.plugin')]
#[AutoconfigureTag('app.plugin_ai_usage')]
final readonly class EventsPlugin implements PluginProvider, AiUsageProvider
{
    public const string ID = 'events';
    public const string CALENDAR_BLOCK = 'events.calendar';

    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: self::ID,
            name: 'Events',
            package: 'cms89/events', apiVersion: 1,
            description: 'Publish an illustrated event calendar and review proposals from directory owners.',
            settingsRoute: 'admin_events',
            stylesheets: ['bundles/cms89events/events.css'],
        );
    }

    public function aiUsage(): AiUsageDefinition
    {
        return new AiUsageDefinition(self::ID, 'Advice on pending submissions');
    }

    public function normalizeSettings(array $settings): array
    {
        $defaults = ['heading' => '', 'organizer' => '', 'language' => 'en', 'timezone' => 'UTC'];
        if ([] !== array_diff_key($settings, $defaults)) {
            throw new UserFacingError('Choose valid event calendar settings.');
        }
        $values = $settings + $defaults;
        foreach (['heading', 'organizer'] as $key) {
            if (!is_string($values[$key]) || mb_strlen($values[$key]) > 120 || preg_match('/[\x00-\x1f\x7f]/u', $values[$key])) {
                throw new UserFacingError('Use calendar and organizer names of at most 120 characters.');
            }
            $values[$key] = trim($values[$key]);
        }
        if (!in_array($values['language'], ['en', 'fr'], true) || !in_array($values['timezone'], \DateTimeZone::listIdentifiers(), true)) {
            throw new UserFacingError('Choose a supported calendar language and time zone.');
        }

        return $values;
    }
}
