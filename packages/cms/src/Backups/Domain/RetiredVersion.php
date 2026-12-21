<?php

declare(strict_types=1);

namespace Cms89\Cms\Backups\Domain;

/** Local high-water mark. It must survive replacement of all archived content. */
final class RetiredVersion
{
    public function __construct(public string $source, public int $highest)
    {
    }
}
