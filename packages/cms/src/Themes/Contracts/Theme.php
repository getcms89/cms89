<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Contracts;

final readonly class Theme
{
    public const array TEMPLATE_SLOTS = ['layout', 'page', 'post', 'archive', 'post-card', 'record'];

    public function __construct(
        public string $id,
        public string $name,
        public string $version,
        public string $description,
        public string $author,
        public bool $bundled,
        public string $fingerprint,
        public string $directory,
        public array $templates,
        public array $styles,
        public array $defaults,
        public ?array $settings = null,
        public array $areas = [],
        public array $sidebars = [],
        /** The version included with CMS89 that this uploaded copy replaces, or null when nothing is replaced. */
        public ?string $bundledVersion = null,
        /** @var array<string, array<string, string>> The theme's own words in other languages, by language code then English text. */
        public array $translations = [],
    ) {
    }
}
