<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Domain;

final readonly class StoredDocument
{
    public function __construct(
        public string $blobKey,
        public string $path,
        public string $mimeType,
        public int $bytes,
        public \DateTimeImmutable $createdAt,
        public bool $created = false,
    ) {
    }
}
