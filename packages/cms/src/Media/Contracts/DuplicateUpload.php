<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Contracts;

/** The caller can reuse this item or explicitly upload a separate copy. */
final class DuplicateUpload extends \RuntimeException
{
    public function __construct(public readonly MediaItem $item)
    {
        parent::__construct('A copy of this file already exists.');
    }
}
