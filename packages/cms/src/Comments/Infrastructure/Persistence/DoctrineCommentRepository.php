<?php

declare(strict_types=1);

namespace Cms89\Cms\Comments\Infrastructure\Persistence;

use Cms89\Cms\Comments\Application\CommentConflict;
use Cms89\Cms\Comments\Contracts\Event\CommentModerated;
use Cms89\Cms\Comments\Contracts\Event\CommentReviewConfirmed;
use Cms89\Cms\Comments\Contracts\Event\CommentSubmitted;
use Cms89\Cms\Comments\Domain\Comment;
use Cms89\Cms\Comments\Domain\CommentRepository;
use Cms89\Cms\Comments\Domain\CommentStatus;
use Cms89\Cms\Shared\Persistence\VersionedWrite;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Doctrine\ORM\QueryBuilder;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;

#[AsAlias(CommentRepository::class)]
final readonly class DoctrineCommentRepository implements CommentRepository
{
    public function __construct(private EntityManagerInterface $em, private ?EventDispatcherInterface $events = null)
    {
    }

    public function find(string $id): ?Comment
    {
        return $this->em->find(Comment::class, $id);
    }

    public function approved(string $postId, int $offset, int $limit): array
    {
        return $this->publicQuery($postId)->select('c')
            ->orderBy('c.createdAt', 'ASC')->addOrderBy('c.id', 'ASC')
            ->setFirstResult($offset)->setMaxResults($limit)->getQuery()->getResult();
    }

    public function approvedCount(string $postId): int
    {
        return (int) $this->publicQuery($postId)->select('COUNT(c.id)')->getQuery()->getSingleScalarResult();
    }

    public function pendingForAuthor(string $postId, string $authorId, int $limit): array
    {
        return $this->pendingAuthorQuery($postId, $authorId)->select('c')
            ->orderBy('c.createdAt', 'DESC')->addOrderBy('c.id', 'DESC')
            ->setMaxResults($limit)->getQuery()->getResult();
    }

    public function pendingForAuthorCount(string $postId, string $authorId): int
    {
        return (int) $this->pendingAuthorQuery($postId, $authorId)->select('COUNT(c.id)')->getQuery()->getSingleScalarResult();
    }

    public function moderation(?CommentStatus $status, int $offset, int $limit): array
    {
        return $this->moderationQuery($status)->select('c')
            ->orderBy('c.createdAt', 'DESC')->addOrderBy('c.id', 'DESC')
            ->setFirstResult($offset)->setMaxResults($limit)->getQuery()->getResult();
    }

    public function moderationCount(?CommentStatus $status): int
    {
        return (int) $this->moderationQuery($status)->select('COUNT(c.id)')->getQuery()->getSingleScalarResult();
    }

    public function review(array $reportedIds, int $offset, int $limit): array
    {
        $size = $offset + $limit;
        // Merge identifiers only; hydrate comment bodies only for the requested page.
        $rows = $this->reviewRows($this->moderationQuery(CommentStatus::Pending), $size);
        foreach (array_chunk(array_values(array_unique($reportedIds)), 500) as $batch) {
            $rows = array_merge($rows, $this->reviewRows($this->reportedQuery($batch), $size));
            usort($rows, self::newestFirst(...));
            $rows = array_slice($rows, 0, $size);
        }
        $ids = array_column(array_slice($rows, $offset, $limit), 'id');
        if ([] === $ids) {
            return [];
        }
        $items = [];
        foreach ($this->em->getRepository(Comment::class)->findBy(['id' => $ids]) as $comment) {
            $items[$comment->getId()] = $comment;
        }

        return array_map(static fn (string $id): Comment => $items[$id], $ids);
    }

    public function reviewCount(array $reportedIds): int
    {
        $total = $this->moderationCount(CommentStatus::Pending);
        foreach (array_chunk(array_values(array_unique($reportedIds)), 500) as $batch) {
            $total += (int) $this->reportedQuery($batch)->select('COUNT(c.id)')->getQuery()->getSingleScalarResult();
        }

        return $total;
    }

    /** @param list<string> $ids */
    private function reportedQuery(array $ids): QueryBuilder
    {
        // Pending comments are already included. Spam, trash and deleted comments are excluded.
        return $this->moderationQuery(CommentStatus::Approved)
            ->andWhere('c.id IN (:reported)')->setParameter('reported', $ids);
    }

    /** @return list<array{id: string, createdAt: \DateTimeImmutable}> */
    private function reviewRows(QueryBuilder $query, int $limit): array
    {
        return $query->select('c.id, c.createdAt')
            ->orderBy('c.createdAt', 'DESC')->addOrderBy('c.id', 'DESC')
            ->setMaxResults($limit)->getQuery()->getArrayResult();
    }

    /** @param array{id: string, createdAt: \DateTimeImmutable} $a
     * @param array{id: string, createdAt: \DateTimeImmutable} $b
     */
    private static function newestFirst(array $a, array $b): int
    {
        return $b['createdAt'] <=> $a['createdAt'] ?: strcmp($b['id'], $a['id']);
    }

    public function byAuthor(string $authorId, int $offset, int $limit): array
    {
        return $this->authorQuery($authorId)->select('c')
            ->orderBy('c.createdAt', 'DESC')->addOrderBy('c.id', 'DESC')
            ->setFirstResult($offset)->setMaxResults($limit)->getQuery()->getResult();
    }

    public function byAuthorCount(string $authorId): int
    {
        return (int) $this->authorQuery($authorId)->select('COUNT(c.id)')->getQuery()->getSingleScalarResult();
    }

    public function counts(): array
    {
        $counts = ['pending' => 0, 'approved' => 0, 'spam' => 0, 'trash' => 0, 'all' => 0];
        $rows = $this->em->createQueryBuilder()->select('c.status, COUNT(c.id) AS total')->from(Comment::class, 'c')->groupBy('c.status')->getQuery()->getArrayResult();
        foreach ($rows as $row) {
            $status = $row['status'] instanceof CommentStatus ? $row['status']->value : $row['status'];
            $counts[$status] = (int) $row['total'];
            $counts['all'] += (int) $row['total'];
        }

        return $counts;
    }

    public function lastSubmittedAt(string $authorId): ?\DateTimeImmutable
    {
        $comment = $this->em->createQueryBuilder()->select('c')->from(Comment::class, 'c')
            ->where('c.authorId = :author')->setParameter('author', $authorId)
            ->orderBy('c.createdAt', 'DESC')->addOrderBy('c.id', 'DESC')
            ->setMaxResults(1)->getQuery()->getOneOrNullResult();

        return $comment?->getCreatedAt();
    }

    public function duplicateSubmittedAt(
        string $authorId,
        string $postId,
        string $body,
        \DateTimeImmutable $since,
    ): ?\DateTimeImmutable {
        $comment = $this->em->createQueryBuilder()->select('c')->from(Comment::class, 'c')
            ->where('c.authorId = :author')->andWhere('c.postId = :post')
            ->andWhere('c.body = :body')->andWhere('c.createdAt >= :since')
            ->setParameter('author', $authorId)->setParameter('post', $postId)
            ->setParameter('body', trim($body))->setParameter('since', $since)
            ->orderBy('c.createdAt', 'DESC')->addOrderBy('c.id', 'DESC')
            ->setMaxResults(1)->getQuery()->getOneOrNullResult();

        return $comment?->getCreatedAt();
    }

    public function save(Comment $comment): void
    {
        $new = !$this->em->contains($comment) || $this->em->getUnitOfWork()->isScheduledForInsert($comment);
        try {
            $this->em->getConnection()->transactional(function () use ($comment, $new): void {
                $before = $this->em->getUnitOfWork()->getOriginalEntityData($comment)['status'] ?? null;
                $previous = $before instanceof CommentStatus ? $before->value : (is_string($before) ? $before : null);
                VersionedWrite::touch($this->em, $comment, $comment->getUpdatedAt());
                $this->em->persist($comment);
                $this->em->flush();
                if ($new) {
                    $this->events?->dispatch(new CommentSubmitted($comment->getId(), $comment->getVersion()));
                } elseif (null !== $previous && $previous !== $comment->getStatus()->value) {
                    $this->events?->dispatch(new CommentModerated($comment->getId(), $comment->getVersion(), $previous, $comment->getStatus()->value));
                }
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error instanceof OptimisticLockException ? new CommentConflict() : $error;
        }
    }

    public function confirmReview(Comment $comment): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($comment): void {
                $this->save($comment);
                $this->events?->dispatch(new CommentReviewConfirmed($comment->getId(), $comment->getVersion()));
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error;
        }
    }

    private function publicQuery(string $postId): QueryBuilder
    {
        return $this->em->createQueryBuilder()->from(Comment::class, 'c')
            ->where('c.postId = :post')->andWhere('c.status = :approved')
            ->setParameter('post', $postId)->setParameter('approved', CommentStatus::Approved);
    }

    private function pendingAuthorQuery(string $postId, string $authorId): QueryBuilder
    {
        return $this->em->createQueryBuilder()->from(Comment::class, 'c')
            ->where('c.postId = :post')->andWhere('c.authorId = :author')->andWhere('c.status = :pending')
            ->setParameter('post', $postId)->setParameter('author', $authorId)->setParameter('pending', CommentStatus::Pending);
    }

    private function authorQuery(string $authorId): QueryBuilder
    {
        return $this->em->createQueryBuilder()->from(Comment::class, 'c')
            ->where('c.authorId = :author')->setParameter('author', $authorId);
    }

    private function moderationQuery(?CommentStatus $status): QueryBuilder
    {
        $query = $this->em->createQueryBuilder()->from(Comment::class, 'c');
        if (null !== $status) {
            $query->where('c.status = :status')->setParameter('status', $status);
        }

        return $query;
    }
}
