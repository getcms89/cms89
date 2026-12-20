<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Contracts;

interface GalleryImageLock
{
    /**
     * Keep images available until the caller's outer transaction commits.
     *
     * @template T
     *
     * @param callable(): T $write
     *
     * @return T
     */
    public function withImages(callable $write): mixed;
}
