<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Contracts;

interface RevisionReader
{
    /** @return list<RevisionView> */
    public function list(string $type, string $id): array;

    public function get(string $type, string $id, string $revisionId): RevisionView;
}
