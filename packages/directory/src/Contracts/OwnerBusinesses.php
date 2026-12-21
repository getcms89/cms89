<?php

declare(strict_types=1);

namespace Cms89\Directory\Contracts;

interface OwnerBusinesses
{
    public function hasPublishedForOwner(string $ownerId): bool;

    /** @return list<OwnerBusiness> */
    public function publishedForOwner(string $ownerId): array;

    /** Recheck and lock this business within the caller's write transaction. */
    public function stillOwns(string $ownerId, string $businessId): bool;
}
