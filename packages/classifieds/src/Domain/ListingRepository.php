<?php

declare(strict_types=1);

namespace Cms89\Classifieds\Domain;

interface ListingRepository
{
    public const int PAGE_SIZE = 24;

    public function find(string $id): ?Listing;

    /** @phpstan-impure Reloads the listing from storage, ignoring any copy already loaded. */
    public function fresh(string $id): ?Listing;

    /** @phpstan-impure Reloads the listing, which is returned only while it is published and unexpired. */
    public function findPublished(string $id, \DateTimeImmutable $now): ?Listing;

    /** @return array{items: list<Listing>, total: int} */
    public function browse(
        \DateTimeImmutable $now,
        string $search = '',
        int $page = 1,
        ?\DateTimeImmutable $since = null,
        bool $oldest = false,
        ?string $topic = null,
    ): array;

    /** @return array<string, int> Published listings per topic slug. */
    public function topicCounts(\DateTimeImmutable $now, string $search, ?\DateTimeImmutable $since): array;

    /** @return array{items: list<Listing>, total: int} */
    public function mine(string $owner, int $page): array;

    /** @return array{items: list<Listing>, total: int} */
    public function moderation(
        \DateTimeImmutable $now,
        ?ListingStatus $status,
        int $page,
        string $search = '',
        bool $expired = false,
    ): array;

    /** @return array<string, int> Listings per status, with active listings past their date under "expired". */
    public function moderationCounts(\DateTimeImmutable $now, string $search): array;

    public function pendingCount(\DateTimeImmutable $now): int;

    /**
     * Stores the listing. With an expected version, it must still have that version.
     *
     * @throws ListingConflict when someone else changed the listing first
     */
    public function save(Listing $listing, ?int $expectedVersion = null, ?int $topicVersion = null): void;
}
