<?php

declare(strict_types=1);

namespace Cms89\Classifieds\Infrastructure;

use Cms89\Classifieds\Domain\Listing;
use Cms89\Classifieds\Domain\ListingConflict;
use Cms89\Classifieds\Domain\ListingRepository;
use Cms89\Classifieds\Domain\ListingStatus;
use Cms89\Classifieds\Domain\SearchText;
use Doctrine\DBAL\Exception\RetryableException;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Doctrine\ORM\QueryBuilder;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(ListingRepository::class)]
final readonly class DoctrineListingRepository implements ListingRepository
{
    public function __construct(private EntityManagerInterface $em)
    {
    }

    public function find(string $id): ?Listing
    {
        return $this->em->find(Listing::class, $id);
    }

    /** @phpstan-impure A concurrent edit can change the moderation snapshot. */
    public function fresh(string $id): ?Listing
    {
        return $this->query()->where('l.id = :id')->setParameter('id', $id)
            ->getQuery()->setHint(\Doctrine\ORM\Query::HINT_REFRESH, true)->getOneOrNullResult();
    }

    /** @phpstan-impure A concurrent decision can change the published snapshot. */
    public function findPublished(string $id, \DateTimeImmutable $now): ?Listing
    {
        return $this->query()->where('l.id = :id AND l.status = :status AND l.expiresAt > :now')
            ->setParameter('id', $id)->setParameter('status', ListingStatus::Published)->setParameter('now', $now)
            ->getQuery()->setHint(\Doctrine\ORM\Query::HINT_REFRESH, true)->getOneOrNullResult();
    }

    /** @return array{items: list<Listing>, total: int} */
    public function browse(
        \DateTimeImmutable $now,
        string $search = '',
        int $page = 1,
        ?\DateTimeImmutable $since = null,
        bool $oldest = false,
        ?string $topic = null,
    ): array {
        $query = $this->publishedQuery($now, $search, $since, $topic);

        return $this->paginate($query, $page, 'l.publishedAt', $oldest ? 'ASC' : 'DESC');
    }

    /** @return array<string, int> */
    public function topicCounts(\DateTimeImmutable $now, string $search, ?\DateTimeImmutable $since): array
    {
        $query = $this->publishedQuery($now, $search, $since)
            ->select('IDENTITY(l.topic) AS slug, COUNT(l.id) AS total')
            ->andWhere('l.topic IS NOT NULL')->groupBy('slug');

        $counts = [];
        foreach ($query->getQuery()->getArrayResult() as $row) {
            $counts[$row['slug']] = (int) $row['total'];
        }

        return $counts;
    }

    /** @return array{items: list<Listing>, total: int} */
    public function mine(string $owner, int $page): array
    {
        $query = $this->query()->where('l.ownerId = :owner')->setParameter('owner', $owner);

        return $this->paginate($query, $page, 'l.submittedAt', 'DESC');
    }

    /** @return array{items: list<Listing>, total: int} */
    public function moderation(
        \DateTimeImmutable $now,
        ?ListingStatus $status,
        int $page,
        string $search = '',
        bool $expired = false,
    ): array {
        $query = $this->query();
        if ($expired) {
            $query->where('l.status IN (:active) AND l.expiresAt <= :now')
                ->setParameter('active', [ListingStatus::Pending->value, ListingStatus::Published->value])
                ->setParameter('now', $now);
        } elseif (null !== $status) {
            $query->where('l.status = :status')->setParameter('status', $status);
            if (in_array($status, [ListingStatus::Pending, ListingStatus::Published], true)) {
                $query->andWhere('l.expiresAt IS NULL OR l.expiresAt > :now')->setParameter('now', $now);
            }
        }
        $this->addSearch($query, $search);

        return $this->paginate($query, $page, 'l.submittedAt', ListingStatus::Pending === $status ? 'ASC' : 'DESC');
    }

    /** @return array<string, int> */
    public function moderationCounts(\DateTimeImmutable $now, string $search): array
    {
        $query = $this->query()
            ->select("CASE WHEN l.status IN (:active) AND l.expiresAt <= :now THEN 'expired' ELSE l.status END AS bucket", 'COUNT(l.id) AS total')
            ->setParameter('active', [ListingStatus::Pending->value, ListingStatus::Published->value])
            ->setParameter('now', $now)
            ->groupBy('bucket');
        $this->addSearch($query, $search);

        $counts = [];
        foreach ($query->getQuery()->getArrayResult() as $row) {
            $bucket = $row['bucket'];
            $counts[$bucket instanceof ListingStatus ? $bucket->value : (string) $bucket] = (int) $row['total'];
        }

        return $counts;
    }

    public function pendingCount(\DateTimeImmutable $now): int
    {
        return (int) $this->query()->select('COUNT(l.id)')
            ->where('l.status = :status AND (l.expiresAt IS NULL OR l.expiresAt > :now)')
            ->setParameter('status', ListingStatus::Pending)->setParameter('now', $now)
            ->getQuery()->getSingleScalarResult();
    }

    public function save(Listing $listing, ?int $expectedVersion = null, ?int $topicVersion = null): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($listing, $expectedVersion, $topicVersion): void {
                if (null !== $topicVersion && null !== $topic = $listing->getTopic()) {
                    $this->em->refresh($topic, LockMode::PESSIMISTIC_READ);
                    if ($topicVersion !== $topic->getVersion()) {
                        throw new ListingConflict('The topic changed.');
                    }
                }
                if (null !== $expectedVersion) {
                    $this->em->lock($listing, LockMode::OPTIMISTIC, $expectedVersion);
                }
                $this->em->persist($listing);
                $this->em->flush();
            });
        } catch (\Throwable $error) {
            if ($this->em->isOpen()) {
                $this->em->clear();
            }

            throw $error instanceof OptimisticLockException || $error instanceof RetryableException ? new ListingConflict('The listing changed.', previous: $error) : $error;
        }
    }

    private function publishedQuery(
        \DateTimeImmutable $now,
        string $search,
        ?\DateTimeImmutable $since,
        ?string $topic = null,
    ): QueryBuilder {
        $query = $this->query()
            ->where('l.status = :status AND l.expiresAt > :now')
            ->setParameter('status', ListingStatus::Published)
            ->setParameter('now', $now);
        if (null !== $since) {
            $query->andWhere('l.publishedAt >= :since')->setParameter('since', $since);
        }
        if (null !== $topic) {
            $query->andWhere('IDENTITY(l.topic) = :topic')->setParameter('topic', $topic);
        }
        $this->addSearch($query, $search);

        return $query;
    }

    private function addSearch(QueryBuilder $query, string $search): void
    {
        foreach (array_slice(preg_split('/\s+/u', trim(SearchText::fold($search)), flags: PREG_SPLIT_NO_EMPTY) ?: [], 0, 10) as $index => $word) {
            $query->andWhere("l.searchText LIKE :word$index ESCAPE '!'")
                ->setParameter('word'.$index, '%'.strtr($word, ['!' => '!!', '%' => '!%', '_' => '!_']).'%');
        }
    }

    private function query(): QueryBuilder
    {
        return $this->em->createQueryBuilder()->select('l')->from(Listing::class, 'l');
    }

    /** @return array{items: list<Listing>, total: int} */
    private function paginate(QueryBuilder $query, int $page, string $field, string $direction): array
    {
        $count = (int) (clone $query)->select('COUNT(l.id)')->getQuery()->getSingleScalarResult();
        $items = $query->leftJoin('l.topic', 'topic')->addSelect('topic')->orderBy($field, $direction)->addOrderBy('l.id', $direction)
            ->setFirstResult(($page - 1) * self::PAGE_SIZE)->setMaxResults(self::PAGE_SIZE)->getQuery()->getResult();

        return ['items' => $items, 'total' => $count];
    }
}
