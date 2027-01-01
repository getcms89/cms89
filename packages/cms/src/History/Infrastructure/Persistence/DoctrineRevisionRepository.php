<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Infrastructure\Persistence;

use Cms89\Cms\History\Domain\Revision;
use Cms89\Cms\History\Domain\RevisionEntry;
use Cms89\Cms\History\Domain\RevisionRepository;
use Doctrine\DBAL\Connection;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(RevisionRepository::class)]
final readonly class DoctrineRevisionRepository implements RevisionRepository
{
    public function __construct(private Connection $connection)
    {
    }

    public function forContent(string $type, string $id): array
    {
        $rows = $this->connection->createQueryBuilder()
            ->select('id', 'content_version', 'snapshot', 'status', 'actor_id', 'created_at')->from('history_revisions')
            ->where('type = :type')->andWhere('content_id = :id')
            ->setParameter('type', $type)->setParameter('id', $id)
            ->orderBy('content_version', 'DESC')->setMaxResults(50)
            ->executeQuery()->iterateAssociative();
        $revisions = [];
        foreach ($rows as $row) {
            $revisions[] = new RevisionEntry(
                $row['id'], (int) $row['content_version'], $row['snapshot'],
                $row['status'], $row['actor_id'], new \DateTimeImmutable($row['created_at']),
            );
        }

        return $revisions;
    }

    public function find(string $type, string $id, string $revisionId): ?Revision
    {
        $row = $this->connection->createQueryBuilder()->select('*')->from('history_revisions')
            ->where('type = :type')->andWhere('content_id = :id')->andWhere('id = :revision')
            ->setParameter('type', $type)->setParameter('id', $id)->setParameter('revision', $revisionId)
            ->executeQuery()->fetchAssociative();

        return false === $row ? null : $this->hydrate($row);
    }

    private function hydrate(array $row): Revision
    {
        return new Revision(
            $row['type'], $row['content_id'], (int) $row['content_version'],
            json_decode($row['snapshot'], true, flags: JSON_THROW_ON_ERROR),
            $row['status'], $row['actor_id'], $row['id'], new \DateTimeImmutable($row['created_at']),
        );
    }
}
