<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Contracts;

/** Retention is separate from current usage and never grants public access. */
interface RevisionMedia
{
    /** @return array<string, MediaUse> One representative revision per retained asset. */
    public function references(): array;
}
