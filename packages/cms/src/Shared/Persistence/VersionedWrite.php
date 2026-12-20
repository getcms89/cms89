<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Persistence;

use Doctrine\ORM\EntityManagerInterface;

final class VersionedWrite
{
    /** Keep explicit saves subject to optimistic locking even when DBAL rounds both timestamps to the same second. */
    public static function touch(EntityManagerInterface $em, object $entity, \DateTimeImmutable $updatedAt): void
    {
        $work = $em->getUnitOfWork();
        $previous = $work->getOriginalEntityData($entity)['updatedAt'] ?? null;
        if (!$previous instanceof \DateTimeImmutable || $previous === $updatedAt || $previous->getTimestamp() !== $updatedAt->getTimestamp()) {
            return;
        }

        $work->propertyChanged($entity, 'updatedAt', $previous, $updatedAt);
        $work->scheduleForUpdate($entity);
    }
}
