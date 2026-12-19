<?php

declare(strict_types=1);

namespace Cms89\Events\Infrastructure;

use Cms89\Cms\Identity\Contracts\MemberNavigationProvider;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Events\Application\CalendarSettings;
use Cms89\Events\Application\DirectoryOrganizers;
use Cms89\Events\EventsPlugin;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('app.member_navigation')]
final readonly class MemberEventsLink implements MemberNavigationProvider
{
    public function __construct(
        private PluginManager $plugins,
        private DirectoryOrganizers $organizers,
        private CalendarSettings $settings,
    ) {
    }

    public function links(): array
    {
        if (!$this->plugins->isEnabled(EventsPlugin::ID) || !$this->organizers->hasOwned()) {
            return [];
        }

        return [['label' => $this->settings->translate('My events'), 'route' => 'events_mine', 'icon' => 'calendar']];
    }
}
