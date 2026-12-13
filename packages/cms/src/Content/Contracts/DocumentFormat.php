<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Contracts;

/** Shared rich-document boundary for content-producing modules. */
interface DocumentFormat
{
    public function normalize(array $document): array;

    public function plainText(array $document): string;

    /** @return list<string> Library asset IDs for images, files and videos (legacy method name). */
    public function imageIds(array $document): array;

    /** @return list<string> File IDs and gallery:<id> references for usage projections. */
    public function mediaReferenceIds(array $document): array;

    /**
     * @param array<string, mixed> $snapshot
     *
     * @return list<string> files retained by a saved revision or shared preview
     */
    public function snapshotMediaIds(array $snapshot): array;
}
