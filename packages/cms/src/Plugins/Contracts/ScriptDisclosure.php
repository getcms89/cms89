<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

/** Public copy is translated in the providing plugin's domain. */
final readonly class ScriptDisclosure
{
    public function __construct(
        public string $description,
        public string $domain,
        public ?string $summary = null,
        public ?int $identifierDays = null,
    ) {
        if (null !== $identifierDays && $identifierDays < 1) {
            throw new \InvalidArgumentException('Identifier lifetime must be positive.');
        }
    }
}
