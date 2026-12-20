<?php

declare(strict_types=1);

namespace Cms89\EditorialReview\Domain;

interface DraftReviews
{
    public function find(string $type, string $id): ?DraftReview;

    public function save(DraftReview $review): void;
}
