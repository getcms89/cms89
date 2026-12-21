<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Domain;

interface MediaRepository
{
    public function find(string $id): ?Asset;

    public function save(Asset $asset): void;

    public function remove(Asset $asset): void;

    public function transactional(callable $operation): mixed;

    public function addIfAbsent(Asset $asset): bool;

    public function inTransaction(): bool;

    public function hasBlob(string $blobKey): bool;

    public function activeCopy(string $blobKey): ?Asset;

    /** @return iterable<array{id: string, blobKey: ?string, bytes: int, archived: bool, folderId: ?string}> */
    public function inventory(): iterable;

    /** @param list<string>|null $assetIds
     * @param list<string> $excludedIds
     *
     * @return list<Asset>
     */
    public function search(
        ?string $folderId,
        string $search,
        int $offset,
        int $limit,
        ?array $assetIds = null,
        ?string $kind = null,
        string $sort = 'newest',
        ?bool $archived = false,
        array $excludedIds = [],
    ): array;

    /**
     * @param list<string>|null $assetIds
     * @param list<string>      $excludedIds
     */
    public function position(
        string $id,
        ?string $folderId,
        string $search,
        ?array $assetIds,
        ?string $kind,
        string $sort,
        ?bool $archived,
        array $excludedIds,
    ): ?int;

    /** @param list<string>|null $assetIds
     * @param list<string> $excludedIds
     */
    public function count(
        ?string $folderId = null,
        string $search = '',
        ?array $assetIds = null,
        ?string $kind = null,
        ?bool $archived = false,
        array $excludedIds = [],
    ): int;

    /** @return list<Folder> */
    public function folders(): array;

    /** @return array<string, int> */
    public function folderCounts(?bool $archived = false): array;

    public function folder(string $id): ?Folder;

    public function saveFolder(Folder $folder): void;

    /** Deletes a collection after taking every item, active or archived, out of it. */
    public function removeFolder(Folder $folder): void;
}
