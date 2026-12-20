<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Application;

use Cms89\Cms\Media\Contracts\DuplicateUpload;
use Cms89\Cms\Media\Contracts\ExternalVideo;
use Cms89\Cms\Media\Contracts\ImageVariants;
use Cms89\Cms\Media\Contracts\MediaConflict;
use Cms89\Cms\Media\Contracts\MediaFile;
use Cms89\Cms\Media\Contracts\MediaFolder;
use Cms89\Cms\Media\Contracts\MediaItem;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Media\Contracts\MediaMissing;
use Cms89\Cms\Media\Contracts\MediaPage;
use Cms89\Cms\Media\Contracts\MediaSearch;
use Cms89\Cms\Media\Contracts\MediaUsageLookup;
use Cms89\Cms\Media\Contracts\MediaUse;
use Cms89\Cms\Media\Contracts\RevisionMedia;
use Cms89\Cms\Media\Domain\Asset;
use Cms89\Cms\Media\Domain\DocumentStorage;
use Cms89\Cms\Media\Domain\Folder;
use Cms89\Cms\Media\Domain\ImageStorage;
use Cms89\Cms\Media\Domain\MediaRepository;
use Cms89\Cms\Media\Domain\StoredDocument;
use Cms89\Cms\Media\Domain\StoredImage;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\Lock\LockFactory;

#[AsAlias(MediaLibrary::class)]
#[AsAlias(MediaSearch::class)]
final readonly class SiteMediaLibrary implements MediaLibrary, MediaSearch
{
    /** @param iterable<RevisionMedia> $revisions */
    public function __construct(
        private MediaRepository $repository,
        private ImageStorage $storage,
        private MediaUsageLookup $usage,
        private DocumentStorage $documents,
        private LockFactory $locks,
        private UploadScope $uploads,
        // Lazy: variants are only needed when deleting, so reading media never builds the image pipeline.
        #[Autowire(lazy: true)]
        private ?ImageVariants $variants = null,
        #[AutowireIterator('app.revision_media')]
        private iterable $revisions = [],
    ) {
    }

    public function upload(
        string $temporaryPath,
        string $originalName,
        ?string $folderId = null,
        ?string $uploadKey = null,
        bool $checkDuplicate = false,
    ): MediaItem {
        $this->requireFolder($folderId);
        if (null !== $uploadKey && !preg_match('/^[a-f0-9]{32}$/D', $uploadKey)) {
            throw new UserFacingError('Choose a valid upload retry key.');
        }
        $name = Asset::normalizeName($originalName);
        $mime = is_file($temporaryPath) ? (new \finfo(FILEINFO_MIME_TYPE))->file($temporaryPath) : false;
        $document = 'application/pdf' === $mime || 'pdf' === strtolower(pathinfo($name, PATHINFO_EXTENSION));
        if (!$document && !in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            throw new UserFacingError('Choose a JPEG, PNG, WebP image or a PDF document.');
        }
        $digest = is_file($temporaryPath) ? hash_file('sha256', $temporaryPath) : false;
        if (false === $digest) {
            throw new UserFacingError('The upload could not be read.');
        }

        $upload = function () use ($document, $temporaryPath, $name, $folderId, $uploadKey, $checkDuplicate): MediaItem {
            $store = $document ? $this->documents : $this->storage;
            $file = $store->store($temporaryPath);
            if ($file->created) {
                $this->uploads->onRollback(function () use ($store, $file): void {
                    try {
                        if (!$this->repository->inTransaction() && !$this->repository->hasBlob($file->blobKey) && [] === $this->uses([$file->blobKey])) {
                            $store->remove($file->blobKey);
                        }
                    } catch (\Throwable) {
                        // When references cannot be verified keep the file and surface the original error.
                    }
                });
            }

            return $this->register($file, $name, $folderId, $uploadKey, $checkDuplicate);
        };

        return $this->uploads->run(fn () => $this->withBlobs([$digest], $upload));
    }

    private function register(StoredDocument|StoredImage $file, string $name, ?string $folderId, ?string $uploadKey, bool $checkDuplicate): MediaItem
    {
        $extension = pathinfo($file->blobKey, PATHINFO_EXTENSION);
        $id = (null === $uploadKey ? bin2hex(random_bytes(32)) : hash('sha256', 'upload:'.$uploadKey)).'.'.$extension;
        // An existing retry key must recover its own item or report a conflicting upload.
        if ($checkDuplicate && (null === $uploadKey || null === $this->repository->find($id))) {
            $copy = $this->repository->activeCopy($file->blobKey);
            if (null !== $copy) {
                throw new DuplicateUpload($this->view($copy));
            }
        }
        $asset = new Asset($id, $file->blobKey, $name, $file->mimeType, $file->width ?? 0, $file->height ?? 0, $file->bytes, $folderId);
        if (null === $uploadKey) {
            $this->repository->save($asset);
        } elseif (!$this->repository->addIfAbsent($asset)) {
            $asset = $this->repository->find($id) ?? throw new \RuntimeException('The uploaded file could not be loaded.');
            if ($asset->getBlobKey() !== $file->blobKey) {
                throw new UserFacingError('This upload key was already used for another file. Start a new upload instead of retrying it.');
            }

            return $this->view($asset);
        }

        return $this->view($asset, []);
    }

    public function addVideo(string $url, ?string $name = null, ?string $folderId = null): MediaItem
    {
        $this->requireFolder($folderId);
        $video = ExternalVideo::fromUrl($url);
        $id = $video->id();
        $name = null === $name || '' === trim($name)
            ? ('youtube' === $video->provider ? 'YouTube' : 'Vimeo').' video '.basename(parse_url($video->embedUrl, PHP_URL_PATH))
            : Asset::normalizeName($name);
        $asset = new Asset($id, null, $name, 'video/'.$video->provider, 0, 0, 0, $folderId, sourceUrl: $video->sourceUrl);
        if (!$this->repository->addIfAbsent($asset)) {
            $asset = $this->repository->find($id) ?? throw new \RuntimeException('The saved video could not be loaded.');
        }

        return $this->view($asset);
    }

    public function matchingFiles(string $query, int $limit): array
    {
        $query = trim($query);
        if ('' === $query || mb_strlen($query) > 200 || $limit < 1 || $limit > 100) {
            return [];
        }

        return array_map(static fn (Asset $asset): array => [
            'id' => $asset->getId(),
            'name' => $asset->getDisplayName(),
            'kind' => $asset->getKind(),
        ], $this->repository->search(null, $query, 0, $limit));
    }

    public function list(
        ?string $folderId = null,
        string $search = '',
        int $offset = 0,
        int $limit = 24,
        ?string $contentType = null,
        ?string $contentId = null,
        ?string $kind = null,
        string $sort = 'newest',
        string $usage = 'all',
        string $status = 'active',
        ?string $focus = null,
        bool $withSummary = false,
    ): MediaPage {
        if (!in_array($sort, ['newest', 'oldest', 'name', 'size'], true)
            || !in_array($usage, ['all', 'unused', 'live', 'history'], true) || !in_array($status, ['active', 'archived', 'all'], true)) {
            throw new UserFacingError('Choose a valid media sort, usage filter, and status.');
        }
        if (!in_array($kind, [null, 'image', 'document', 'video'], true)) {
            throw new UserFacingError('Choose images, videos, documents, or all media.');
        }
        if ('unsorted' !== $folderId) {
            $this->requireFolder($folderId);
        }
        if ($offset < 0 || $limit < 1 || $limit > 100 || mb_strlen($search) > 200) {
            throw new UserFacingError('Choose a valid search and page size between 1 and 100.');
        }
        if ((null === $contentType) !== (null === $contentId)) {
            throw new UserFacingError('Choose both a content type and identifier.');
        }
        if (null !== $contentType && (!preg_match('/^[a-z][a-z0-9_-]{0,49}$/D', $contentType) || !preg_match('/^[a-f0-9]{32}$/D', $contentId))) {
            throw new UserFacingError('Invalid content filter.');
        }
        $ids = null;
        if (null !== $contentType) {
            $ids = array_values(array_unique(array_map(
                static fn (MediaUse $use): string => $use->assetId,
                $this->usage->forContent($contentType, $contentId),
            )));
        }
        $uses = $withSummary || 'all' !== $usage ? $this->uses() : null;
        $excluded = 'unused' === $usage ? array_keys($uses) : [];
        if ('live' === $usage || 'history' === $usage) {
            $matching = array_keys(array_filter($uses, static fn (array $places): bool => 'history' === $usage
                ? 'revision' === $places[0]->type
                : array_any($places, static fn (MediaUse $use): bool => $use->published)));
            $ids = null === $ids ? $matching : array_values(array_intersect($ids, $matching));
        }
        $archived = 'all' === $status ? null : 'archived' === $status;
        $search = trim($search);
        if (null !== $focus) {
            $position = $this->repository->position($focus, $folderId, $search, $ids, $kind, $sort, $archived, $excluded);
            if (null !== $position) {
                $offset = intdiv($position, $limit) * $limit;
            }
        }
        $assets = $this->repository->search($folderId, $search, $offset, $limit, $ids, $kind, $sort, $archived, $excluded);
        $uses ??= $this->uses(array_map(static fn (Asset $asset): string => $asset->getId(), $assets));

        return new MediaPage(
            array_map(fn (Asset $asset): MediaItem => $this->view($asset, $uses), $assets),
            $this->repository->count($folderId, $search, $ids, $kind, $archived, $excluded),
            $offset,
            $limit,
            $withSummary ? $this->summary($uses) : null,
        );
    }

    /**
     * Current uses always take precedence over a historical copy. History never
     * contributes to public visibility or to the editor's "Used in this post".
     *
     * @param list<string>|null $ids
     *
     * @return array<string, non-empty-list<MediaUse>>
     */
    private function uses(?array $ids = null): array
    {
        $uses = [];
        foreach (null === $ids ? $this->usage->all() : $this->usage->forAssets($ids) as $use) {
            if (!str_starts_with($use->assetId, 'gallery:')) {
                $uses[$use->assetId][] = $use;
            }
        }
        if (null !== $ids && count($uses) === count($ids)) {
            return $uses;
        }
        foreach ($this->revisions as $provider) {
            $retained = $provider->references();
            if (null !== $ids) {
                $retained = array_intersect_key($retained, array_flip($ids));
            }
            foreach ($retained as $id => $revision) {
                $uses[$id] ??= [$revision];
            }
        }

        return $uses;
    }

    /**
     * @param array<string, non-empty-list<MediaUse>> $uses
     *
     * @return array{active:int,unfiled:int,unused:int,history:int,archived:int,bytes:int}
     */
    private function summary(array $uses): array
    {
        $counts = ['active' => 0, 'unfiled' => 0, 'unused' => 0, 'history' => 0, 'archived' => 0, 'bytes' => 0];
        $blobs = [];
        foreach ($this->repository->inventory() as $item) {
            $blob = $item['blobKey'];
            if (null !== $blob && !isset($blobs[$blob])) {
                $blobs[$blob] = true;
                $counts['bytes'] += $item['bytes'];
            }
            if ($item['archived']) {
                ++$counts['archived'];
                continue;
            }
            ++$counts['active'];
            if (null === $item['folderId']) {
                ++$counts['unfiled'];
            }
            if (!isset($uses[$item['id']])) {
                ++$counts['unused'];
            } elseif ('revision' === $uses[$item['id']][0]->type) {
                ++$counts['history'];
            }
        }

        return $counts;
    }

    public function folders(): array
    {
        $counts = $this->repository->folderCounts();
        $archivedCounts = $this->repository->folderCounts(true);

        return array_map(fn (Folder $folder): MediaFolder => $this->folderView($folder, $counts[$folder->getId()] ?? 0, $archivedCounts[$folder->getId()] ?? 0), $this->repository->folders());
    }

    public function createFolder(string $name): MediaFolder
    {
        $folder = new Folder(bin2hex(random_bytes(16)), $name);
        $this->repository->saveFolder($folder);

        return $this->folderView($folder);
    }

    public function renameFolder(string $id, string $name): MediaFolder
    {
        $folder = $this->repository->folder($id);
        if (null === $folder) {
            throw new UserFacingError('This collection is no longer available.');
        }
        $folder->rename($name);
        $this->repository->saveFolder($folder);

        return $this->folderView($folder);
    }

    public function deleteFolder(string $id): void
    {
        $folder = $this->repository->folder($id);
        if (null === $folder || 'site' !== $folder->getScope()) {
            throw new UserFacingError('This collection is no longer available.');
        }
        $this->repository->removeFolder($folder);
    }

    public function move(string $assetId, ?string $folderId, ?int $version = null): MediaItem
    {
        $this->requireFolder($folderId);
        $asset = $this->repository->find($assetId);
        if (null === $asset) {
            throw new MediaMissing();
        }
        if (null !== $version && $asset->getVersion() !== $version) {
            throw new MediaConflict();
        }
        $asset->move($folderId);
        $this->repository->save($asset);

        return $this->view($asset);
    }

    public function update(string $id, int $version, string $name, string $alt = '', string $caption = ''): MediaItem
    {
        $asset = $this->versioned($id, $version);
        if ($asset->isArchived()) {
            throw new UserFacingError('Restore this media item before changing its library details.');
        }
        $asset->update($name, $alt, $caption);
        $this->repository->save($asset);

        return $this->view($asset);
    }

    public function archive(string $id, int $version): MediaItem
    {
        return $this->availability($id, $version, true);
    }

    public function restore(string $id, int $version): MediaItem
    {
        return $this->availability($id, $version, false);
    }

    public function delete(string $id, int $version): void
    {
        $this->batch([['id' => $id, 'version' => $version]], 'delete');
    }

    private function availability(string $id, int $version, bool $archived): MediaItem
    {
        $asset = $this->versioned($id, $version);
        $asset->setArchived($archived);
        $this->repository->save($asset);

        return $this->view($asset);
    }

    public function batch(array $items, string $action, ?string $folderId = null): array
    {
        if (!in_array($action, ['move', 'archive', 'restore', 'delete'], true) || !array_is_list($items) || count($items) < 1 || count($items) > 60) {
            throw new UserFacingError('Choose 1 to 60 media items and a valid action.');
        }
        if ('move' === $action) {
            $this->requireFolder($folderId);
        } elseif (null !== $folderId) {
            throw new UserFacingError('A collection is only needed when moving media.');
        }

        if ('delete' === $action) {
            $this->withFileAccess(function () use ($items): void {
                $assets = array_values($this->batchAssets($items));
                $blobs = [];
                foreach ($assets as $asset) {
                    if (null !== $blob = $asset->getBlobKey()) {
                        $blobs[] = $blob;
                    }
                }
                $this->withBlobs($blobs, function () use ($assets): void {
                    $this->deleteUnused($assets);
                    $this->discardFiles($assets);
                });
            });

            return [];
        }

        return $this->repository->transactional(function () use ($items, $action, $folderId): array {
            $assets = $this->batchAssets($items);
            foreach ($assets as $asset) {
                if ('move' === $action) {
                    $asset->move($folderId);
                } else {
                    $asset->setArchived('archive' === $action);
                }
                $this->repository->save($asset);
            }
            $uses = $this->uses(array_keys($assets));

            return array_values(array_map(fn (Asset $asset): MediaItem => $this->view($asset, $uses), $assets));
        });
    }

    /**
     * @param array<array-key, mixed> $items
     *
     * @return array<string, Asset>
     */
    private function batchAssets(array $items): array
    {
        $assets = [];
        foreach ($items as $item) {
            if (!is_array($item) || array_diff(array_keys($item), ['id', 'version'])
                || !is_string($item['id'] ?? null) || !is_int($item['version'] ?? null) || isset($assets[$item['id']])) {
                throw new UserFacingError('Choose each media item once with its current version.');
            }
            $assets[$item['id']] = $this->versioned($item['id'], $item['version']);
        }

        return $assets;
    }

    /** @param list<Asset> $assets */
    private function deleteUnused(array $assets): void
    {
        $lock = $this->locks->createLock(SiteGalleryLibrary::MEMBERSHIP_LOCK);
        if (!$lock->acquire()) {
            throw new UserFacingError('A gallery is being saved. Try deleting this media again shortly.');
        }
        try {
            $this->repository->transactional(function () use ($assets): void {
                $this->requireUnused($assets);
                foreach ($assets as $asset) {
                    $this->repository->remove($asset);
                }
            });
        } finally {
            $lock->release();
        }
    }

    /** @param list<Asset> $assets */
    private function requireUnused(array $assets): void
    {
        $uses = $this->uses(array_map(static fn (Asset $asset): string => $asset->getId(), $assets));
        if ([] === $uses) {
            return;
        }
        if (1 === count($assets)) {
            $where = reset($uses);
            if ('revision' === $where[0]->type) {
                throw new UserFacingError('A saved revision still needs this file. Archive it instead.');
            }
            $places = count(array_unique(array_map(static fn (MediaUse $use): string => $use->type.':'.$use->id, $where)));

            throw new UserFacingError(sprintf('This item is still used in %d %s. Remove it from %s first, or archive it instead.', $places, 1 === $places ? 'place' : 'places', 1 === $places ? 'there' : 'them'));
        }
        $used = count($uses);

        throw new UserFacingError(sprintf('%d of the selected files %s still used, so nothing was deleted. Filter by Usage: Unused to find files you can delete, or archive them instead.', $used, 1 === $used ? 'is' : 'are'));
    }

    /**
     * Runs after the records are gone, so a failure can only leave an unreachable file behind.
     *
     * @param list<Asset> $assets
     */
    private function discardFiles(array $assets): void
    {
        $blobs = [];
        foreach ($assets as $asset) {
            $this->variants?->forget($asset->getId());
            $blob = $asset->getBlobKey();
            if (null !== $blob) {
                $blobs[$blob] = $asset;
            }
        }
        // Check shared originals and any legacy links by storage name once per batch.
        $retained = $this->uses(array_keys($blobs));
        foreach (array_diff_key($blobs, $retained) as $blob => $asset) {
            if (!$this->repository->hasBlob($blob)) {
                ('document' === $asset->getKind() ? $this->documents : $this->storage)->remove($blob);
            }
        }
    }

    /**
     * @template T
     *
     * @param callable(): T $action
     *
     * @return T
     */
    private function withFileAccess(callable $action): mixed
    {
        $lock = $this->locks->createLock('cms89.content-backup', 1800);
        if (!$lock->acquireRead()) {
            throw new UserFacingError('A backup or restore is running. Try again shortly.');
        }
        try {
            return $action();
        } finally {
            $this->uploads->release($lock);
        }
    }

    /**
     * @template T
     *
     * @param list<string>  $blobs
     * @param callable(): T $action
     *
     * @return T
     */
    private function withBlobs(array $blobs, callable $action): mixed
    {
        // Acquire every lock before writing so a busy file cannot leave a batch partially deleted.
        $locks = [];
        try {
            foreach ($blobs as $blob) {
                $digest = substr($blob, 0, 64);
                if (isset($locks[$digest])) {
                    continue;
                }
                $lock = $this->locks->createLock('cms89.media.'.$digest, 300);
                if (!$lock->acquire()) {
                    throw new UserFacingError('This file is being updated. Try again shortly.');
                }
                $locks[$digest] = $lock;
            }

            return $action();
        } finally {
            foreach ($locks as $lock) {
                $this->uploads->release($lock);
            }
        }
    }

    private function versioned(string $id, int $version): Asset
    {
        $asset = $this->repository->find($id);
        if (null === $asset) {
            throw new MediaMissing();
        }
        if ($version < 1 || $asset->getVersion() !== $version) {
            throw new MediaConflict();
        }

        return $asset;
    }

    public function find(string $id): ?MediaItem
    {
        $asset = $this->repository->find($id);

        return null === $asset ? null : $this->view($asset);
    }

    public function binary(string $id): ?MediaFile
    {
        if (!preg_match('/^[a-f0-9]{64}\.(jpg|png|webp|pdf)$/D', $id)) {
            return null;
        }
        $asset = $this->repository->find($id);
        if (str_ends_with($id, '.pdf')) {
            if (null === $asset || null === $asset->getBlobKey()) {
                return null;
            }
            $file = $this->documents->find($asset->getBlobKey());

            return null === $file ? null : new MediaFile($id, $file->path, $file->mimeType, 0, 0, $asset->getName(), $file->bytes);
        }
        // Existing page URLs remain valid before the metadata import runs.
        $file = $this->storage->find($asset?->getBlobKey() ?? $id);

        return null === $file ? null : new MediaFile($id, $file->path, $file->mimeType, $file->width, $file->height, $asset?->getName(), $file->bytes);
    }

    public function importLegacy(): int
    {
        return $this->withFileAccess($this->importFiles(...));
    }

    private function importFiles(): int
    {
        $imported = 0;
        $referenced = $this->uses();
        foreach ($this->storage->existing() as $file) {
            $imported += $this->withBlobs([$file->blobKey], function () use ($file, $referenced): int {
                if (null === $this->storage->find($file->blobKey) || null !== $this->repository->find($file->blobKey)
                    || ($this->repository->hasBlob($file->blobKey) && !isset($referenced[$file->blobKey]))) {
                    return 0;
                }
                $name = 'Imported image '.substr($file->blobKey, 0, 8).'.'.pathinfo($file->blobKey, PATHINFO_EXTENSION);
                $asset = new Asset($file->blobKey, $file->blobKey, $name, $file->mimeType, $file->width, $file->height, $file->bytes, createdAt: $file->createdAt);

                return (int) $this->repository->addIfAbsent($asset);
            });
        }

        return $imported;
    }

    private function requireFolder(?string $folderId): void
    {
        if (null === $folderId) {
            return;
        }
        $folder = $this->repository->folder($folderId);
        if (null === $folder || 'site' !== $folder->getScope()) {
            throw new UserFacingError('This collection is no longer available.');
        }
    }

    /** @param array<string, non-empty-list<MediaUse>>|null $uses */
    private function view(Asset $asset, ?array $uses = null): MediaItem
    {
        $uses ??= $this->uses([$asset->getId()]);
        $video = null === $asset->getSourceUrl() ? null : ExternalVideo::fromUrl($asset->getSourceUrl());

        return new MediaItem(
            $asset->getId(), $asset->getDisplayName(), $asset->getFolderId(), $asset->getMimeType(),
            $asset->getWidth(), $asset->getHeight(), $asset->getBytes(), $asset->getCreatedAt(),
            $uses[$asset->getId()] ?? [],
            $asset->getScope(), $asset->getKind(), $video?->sourceUrl, $video?->provider, $video?->embedUrl,
            $asset->getName(), $asset->getTitle(), $asset->getAlt(), $asset->getCaption(),
            $asset->getVersion(), $asset->isArchived(), $asset->getUpdatedAt(),
        );
    }

    private function folderView(Folder $folder, ?int $count = null, ?int $archivedCount = null): MediaFolder
    {
        return new MediaFolder($folder->getId(), $folder->getName(), $count ?? $this->repository->count($folder->getId()), $folder->getScope(), $archivedCount ?? $this->repository->count($folder->getId(), archived: true));
    }
}
