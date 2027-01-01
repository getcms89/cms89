<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Domain;

interface RevisionRepository
{
    /** @return list<RevisionEntry> */
    public function forContent(string $type, string $id): array;

    public function find(string $type, string $id, string $revisionId): ?Revision;
}
