<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\Contracts;

interface DraftCatalog
{
    public function type(): string;

    /** Only the live snapshot, in editor format.
     * @return array<string, mixed>|null
     */
    public function published(string $id): ?array;

    /** @return array{items:list<array>,total:int,offset:int,limit:int} */
    public function search(string $query, int $offset, int $limit): array;

    /** Whether a draft or published item of this type already uses the slug. */
    public function slugInUse(string $slug): bool;
}
