<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Contracts;

final class RevisionView
{
    private readonly string $encodedSnapshot;

    /** @var array<string, mixed> */
    public array $snapshot {
        get => json_decode($this->encodedSnapshot, true, flags: JSON_THROW_ON_ERROR);
    }

    public function __construct(
        public readonly string $id,
        public readonly int $version,
        array|string $snapshot,
        public readonly string $status,
        public readonly ?string $actorId,
        public readonly \DateTimeImmutable $createdAt,
    ) {
        $this->encodedSnapshot = is_string($snapshot) ? $snapshot : json_encode($snapshot, JSON_THROW_ON_ERROR);
    }
}
