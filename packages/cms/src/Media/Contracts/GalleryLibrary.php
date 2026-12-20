<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Contracts;

interface GalleryLibrary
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

    public function find(string $id): ?GalleryItem;

    /** Public presentation data, including archived galleries already used in content. */
    public function resolve(string $id): ?GalleryContents;

    public function list(string $search = '', int $offset = 0, int $limit = 24, string $status = 'active'): GalleryPage;

    /** @param list<array{src: string, alt?: string, caption?: string}> $images */
    public function create(
        string $name,
        array $images,
        string $layout = 'grid',
        int $columns = 3,
        bool $lightbox = true,
    ): GalleryItem;

    /** @param list<array{src: string, alt?: string, caption?: string}> $images */
    public function update(
        string $id,
        int $version,
        string $name,
        array $images,
        string $layout = 'grid',
        int $columns = 3,
        bool $lightbox = true,
    ): GalleryItem;

    public function archive(string $id, int $version): GalleryItem;

    public function restore(string $id, int $version): GalleryItem;
}
