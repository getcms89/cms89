<?php

declare(strict_types=1);

namespace Cms89\Directory\Domain;

interface Entries
{
    public function find(string $slug): ?Entry;

    public function findByNavigationId(string $id): ?Entry;

    /** Adds a new entry; it is stored when the unit of work completes. */
    public function add(Entry $entry): void;

    public function remove(Entry $entry): void;

    /**
     * Locks the stored entry until the transaction ends and reloads it.
     *
     * @throws DirectoryConflict when the entry is gone, was replaced, or no longer has the expected version
     */
    public function lock(Entry $entry, ?int $version = null): void;

    /** Include photo and ownership changes in the locked entry's version. */
    public function recordChange(Entry $entry): void;

    public function hasOwner(string $ownerId): bool;

    public function countIn(Category $category): int;

    /** Moves every entry of $source to $replacement and returns how many moved. */
    public function reassignCategory(Category $source, Category $replacement): int;

    /** @return list<Entry> Published entries by name, optionally in one category. */
    public function published(string $categoryId = ''): array;

    /** @return list<Entry> */
    public function forAdministration(?string $ownerId = null): array;
}
