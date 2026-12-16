<?php

declare(strict_types=1);

namespace Cms89\CustomScripts\Domain;

final class ScriptRevision
{
    /** @param array<string,mixed> $snapshot */
    public function __construct(
        public readonly string $id,
        public readonly array $snapshot,
    ) {
    }
}
