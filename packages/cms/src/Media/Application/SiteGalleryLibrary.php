<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Application;

use Cms89\Cms\Media\Contracts\GalleryConflict;
use Cms89\Cms\Media\Contracts\GalleryContents;
use Cms89\Cms\Media\Contracts\GalleryImageLock;
use Cms89\Cms\Media\Contracts\GalleryItem;
use Cms89\Cms\Media\Contracts\GalleryLibrary;
use Cms89\Cms\Media\Contracts\GalleryMissing;
use Cms89\Cms\Media\Contracts\GalleryPage;
use Cms89\Cms\Media\Contracts\MediaUsageLookup;
use Cms89\Cms\Media\Domain\Gallery;
use Cms89\Cms\Media\Domain\GalleryRepository;
use Cms89\Cms\Media\Domain\MediaRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\Lock\LockFactory;

#[AsAlias(GalleryLibrary::class)]
#[AsAlias(GalleryImageLock::class)]
final class SiteGalleryLibrary implements GalleryLibrary, GalleryImageLock
{
    public const MEMBERSHIP_LOCK = 'cms89.media.gallery-membership';

    private bool $writing = false;

    public function __construct(
        private readonly GalleryRepository $galleries,
        private readonly MediaRepository $media,
        private readonly MediaUsageLookup $usage,
        private readonly LockFactory $locks,
    ) {
    }

    public function find(string $id): ?GalleryItem
    {
        if (!preg_match('/^[a-f0-9]{32}$/D', $id)) {
            return null;
        }
        $gallery = $this->galleries->find($id);

        return null === $gallery ? null : $this->view($gallery);
    }

    public function resolve(string $id): ?GalleryContents
    {
        $gallery = preg_match('/^[a-f0-9]{32}$/D', $id) ? $this->galleries->find($id) : null;

        return null === $gallery ? null : new GalleryContents($gallery->getImages(), $gallery->getLayout(), $gallery->getColumns(), $gallery->hasLightbox());
    }

    public function list(string $search = '', int $offset = 0, int $limit = 24, string $status = 'active'): GalleryPage
    {
        if (mb_strlen($search) > 200 || $offset < 0 || $offset > 1000000 || $limit < 1 || $limit > 100
            || !in_array($status, ['active', 'archived', 'all'], true)) {
            throw new UserFacingError('Choose a valid gallery search, status and page size between 1 and 100.');
        }
        $archived = 'all' === $status ? null : 'archived' === $status;
        $items = $this->galleries->search(trim($search), $offset, $limit, $archived);
        $uses = $this->usage->forAssets(array_map(static fn (Gallery $gallery): string => 'gallery:'.$gallery->getId(), $items));

        return new GalleryPage(
            array_map(fn (Gallery $gallery): GalleryItem => $this->view($gallery, $uses), $items),
            $this->galleries->count(trim($search), $archived), $offset, $limit,
        );
    }

    public function create(
        string $name,
        array $images,
        string $layout = 'grid',
        int $columns = 3,
        bool $lightbox = true,
    ): GalleryItem {
        return $this->save(null, $name, $images, $layout, $columns, $lightbox);
    }

    public function update(
        string $id,
        int $version,
        string $name,
        array $images,
        string $layout = 'grid',
        int $columns = 3,
        bool $lightbox = true,
    ): GalleryItem {
        $gallery = $this->existing($id, $version);
        if ($gallery->isArchived()) {
            throw new UserFacingError('Restore this gallery before changing it.');
        }

        return $this->save($gallery, $name, $images, $layout, $columns, $lightbox);
    }

    /** @param list<array{src: string, alt?: string, caption?: string}> $images */
    private function save(?Gallery $gallery, string $name, array $images, string $layout, int $columns, bool $lightbox): GalleryItem
    {
        $images = Gallery::normalizeImages($images);
        $ids = array_map(static fn (array $image): string => basename($image['src']), $images);
        $gallery = $this->withImages(function () use ($gallery, $name, $images, $layout, $columns, $lightbox, $ids): Gallery {
            // A previously loaded image may have been deleted. Check all IDs in one fresh query.
            if (count($ids) !== $this->media->count(assetIds: $ids, kind: 'image', archived: null)) {
                throw new UserFacingError('Choose images already saved in this site’s media library.');
            }
            if (null === $gallery) {
                $gallery = new Gallery($name, $images, $layout, $columns, $lightbox);
            } else {
                $gallery->replace($name, $images, $layout, $columns, $lightbox);
            }
            $this->galleries->save($gallery);

            return $gallery;
        });

        return $this->view($gallery);
    }

    public function withImages(callable $write): mixed
    {
        if ($this->writing) {
            return $write();
        }
        $lock = $this->locks->createLock(self::MEMBERSHIP_LOCK);
        if (!$lock->acquireRead()) {
            throw new UserFacingError('Media is being deleted. Try saving this gallery again shortly.');
        }
        $this->writing = true;
        try {
            return $write();
        } finally {
            $this->writing = false;
            $lock->release();
        }
    }

    public function archive(string $id, int $version): GalleryItem
    {
        return $this->availability($id, $version, true);
    }

    public function restore(string $id, int $version): GalleryItem
    {
        return $this->availability($id, $version, false);
    }

    private function availability(string $id, int $version, bool $archived): GalleryItem
    {
        $gallery = $this->existing($id, $version);
        $gallery->setArchived($archived);
        $this->galleries->save($gallery);

        return $this->view($gallery);
    }

    private function existing(string $id, int $version): Gallery
    {
        $gallery = preg_match('/^[a-f0-9]{32}$/D', $id) ? $this->galleries->find($id) : null;
        if (null === $gallery) {
            throw new GalleryMissing();
        }
        if ($version < 1 || $gallery->getVersion() !== $version) {
            throw new GalleryConflict();
        }

        return $gallery;
    }

    private function view(Gallery $gallery, ?array $uses = null): GalleryItem
    {
        $marker = 'gallery:'.$gallery->getId();
        $uses ??= $this->usage->forAssets([$marker]);

        return new GalleryItem(
            $gallery->getId(), $gallery->getName(), $gallery->getVersion(), $gallery->getImages(),
            $gallery->getLayout(), $gallery->getColumns(), $gallery->hasLightbox(), $gallery->isArchived(),
            $gallery->getCreatedAt(), $gallery->getUpdatedAt(),
            array_values(array_filter($uses, static fn ($use): bool => $use->assetId === $marker)),
        );
    }
}
