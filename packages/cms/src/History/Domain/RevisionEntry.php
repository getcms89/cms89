<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Domain;

/** Keep the retained timeline compact even when every save contains a large document. */
final class RevisionEntry
{
    /** @var array<string, mixed> */
    public array $snapshot {
        get => json_decode($this->encodedSnapshot, true, flags: JSON_THROW_ON_ERROR);
    }

    public function __construct(
        public readonly string $id,
        public readonly int $contentVersion,
        public readonly string $encodedSnapshot,
        public readonly string $status,
        public readonly ?string $actorId,
        public readonly \DateTimeImmutable $createdAt,
    ) {
    }
}
