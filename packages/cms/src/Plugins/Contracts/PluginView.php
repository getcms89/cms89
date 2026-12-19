<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

final readonly class PluginView
{
    /**
     * @param list<string> $requires
     * @param list<string> $stylesheets
     */
    public function __construct(
        public string $id,
        public string $name,
        public string $pluginVersion,
        public string $description,
        public bool $enabled,
        public int $version,
        public array $settings,
        public ?string $settingsRoute,
        public bool $compatible,
        public ?string $reason,
        public array $requires = [],
        public array $stylesheets = [],
        public bool $blockedByCycle = false,
    ) {
    }
}
