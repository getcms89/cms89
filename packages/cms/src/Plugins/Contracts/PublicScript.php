<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

final readonly class PublicScript
{
    public const array POSITIONS = ['head', 'body', 'footer'];
    public const array CATEGORIES = ['essential', 'analytics', 'functional', 'marketing'];

    /** @param array<string,string> $options */
    public function __construct(
        public string $name,
        public string $category,
        public string $position = 'head',
        public ?string $asset = null,
        public array $options = [],
        public ?string $javascript = null,
        public ?string $path = null,
        // Presentation metadata stays outside the serialized consent manifest.
        private ?ScriptDisclosure $disclosure = null,
    ) {
        if (!in_array($category, self::CATEGORIES, true) || !in_array($position, self::POSITIONS, true)
            || (null === $asset) === (null === $javascript)
            || (null !== $asset && !preg_match('~^bundles/[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_-]+)*[.]js$~D', $asset))) {
            throw new \InvalidArgumentException('Invalid public script.');
        }
    }

    public function disclosure(): ?ScriptDisclosure
    {
        return $this->disclosure;
    }
}
