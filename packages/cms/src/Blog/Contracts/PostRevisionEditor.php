<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Contracts;

/** Optional capabilities for editors that understand minor corrections. */
interface PostRevisionEditor extends PostEditor
{
    public function publish(string $id, int $version, bool $minor = false): EditorPost;

    /**
     * @param array<string, mixed> $snapshot
     *
     * @return array{publishedAt: \DateTimeImmutable, modifiedAt: \DateTimeImmutable}|null
     */
    public function previewDates(string $id, array $snapshot, bool $minor = false): ?array;
}
