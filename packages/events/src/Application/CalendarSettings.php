<?php

declare(strict_types=1);

namespace Cms89\Events\Application;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Events\EventsPlugin;
use Symfony\Contracts\Translation\TranslatorInterface;

final readonly class CalendarSettings
{
    public function __construct(
        private PluginManager $plugins,
        private SiteConfiguration $site,
        private TranslatorInterface $translator,
    ) {
    }

    public function language(): string
    {
        return $this->plugins->settings(EventsPlugin::ID)['language'];
    }

    public function timezone(): string
    {
        return $this->plugins->settings(EventsPlugin::ID)['timezone'];
    }

    public function heading(): string
    {
        return $this->plugins->settings(EventsPlugin::ID)['heading'] ?: $this->translate('Events');
    }

    public function organizer(): string
    {
        return $this->plugins->settings(EventsPlugin::ID)['organizer'] ?: $this->defaultOrganizer();
    }

    /** Events without an organizer of their own are credited to the site. */
    public function defaultOrganizer(): string
    {
        return mb_substr($this->site->get()->identity['name'], 0, 160);
    }

    /** @return \Closure(string): string */
    public function labels(): \Closure
    {
        $language = $this->language();

        return fn (string $message): string => $this->translator->trans($message, domain: 'events', locale: $language);
    }

    public function translate(string $message): string
    {
        return ($this->labels())($message);
    }
}
