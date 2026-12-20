<?php

declare(strict_types=1);

namespace Cms89\EditorialReview\Infrastructure\Persistence;

use Cms89\EditorialReview\Domain\DraftReview;
use Cms89\EditorialReview\Domain\DraftReviews;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(DraftReviews::class)]
final readonly class DoctrineDraftReviews implements DraftReviews
{
    public function __construct(private EntityManagerInterface $em)
    {
    }

    public function find(string $type, string $id): ?DraftReview
    {
        return $this->em->find(DraftReview::class, ['contentType' => $type, 'contentId' => $id]);
    }

    public function save(DraftReview $review): void
    {
        $this->em->persist($review);
        $this->em->flush();
    }
}
