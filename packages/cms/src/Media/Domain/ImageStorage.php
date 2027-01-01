<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Domain;

interface ImageStorage
{
    public function store(string $temporaryPath): StoredImage;

    public function exists(string $blobKey): bool;

    public function find(string $blobKey): ?StoredImage;

    /** @return iterable<StoredImage> */
    public function existing(): iterable;

    /** Deletes a stored file. The caller checks that no library item still points to it. */
    public function remove(string $blobKey): void;
}
