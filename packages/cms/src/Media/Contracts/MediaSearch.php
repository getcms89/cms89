<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Contracts;

interface MediaSearch
{
    /**
     * @param list<string> $ids
     *
     * @return array<string, bool> image availability by ID, including archived and legacy images
     */
    public function availableImages(array $ids): array;

    /** @return list<array{id: string, name: string, kind: string}> Active media matching the library's search, newest first. */
    public function matchingFiles(string $query, int $limit): array;
}
