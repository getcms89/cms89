<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Infrastructure\Persistence;

use Cms89\Cms\Media\Contracts\Event\MediaCreated;
use Cms89\Cms\Media\Contracts\Event\MediaMoved;
use Cms89\Cms\Media\Contracts\MediaConflict;
use Cms89\Cms\Media\Domain\Asset;
use Cms89\Cms\Media\Domain\Folder;
use Cms89\Cms\Media\Domain\MediaRepository;
use Cms89\Cms\Shared\Persistence\LikePattern;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Cms89\Cms\Shared\Persistence\VersionedWrite;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Doctrine\ORM\QueryBuilder;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;

#[AsAlias(MediaRepository::class)]
final readonly class DoctrineMediaRepository implements MediaRepository
{
    private const ORDERS = [
        'newest' => ['createdAt' => 'DESC', 'id' => 'DESC'],
        'oldest' => ['createdAt' => 'ASC', 'id' => 'ASC'],
        'name' => ['searchName' => 'ASC', 'id' => 'ASC'],
        'size' => ['bytes' => 'DESC', 'createdAt' => 'DESC', 'id' => 'DESC'],
    ];

    public function __construct(
        private EntityManagerInterface $em,
        private ?EventDispatcherInterface $events = null,
        private ?RetiredVersions $retired = null,
    ) {
    }

    public function find(string $id): ?Asset
    {
        return $this->em->find(Asset::class, $id);
    }

    public function save(Asset $asset): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($asset): void {
                $original = $this->em->getUnitOfWork()->getOriginalEntityData($asset);
                VersionedWrite::touch($this->em, $asset, $asset->getUpdatedAt());
                $this->em->persist($asset);
                $this->em->flush();
                if ([] === $original) {
                    $this->events?->dispatch(new MediaCreated($asset->getId(), $asset->getMimeType()));
                } elseif (($original['folderId'] ?? null) !== $asset->getFolderId()) {
                    $this->events?->dispatch(new MediaMoved($asset->getId(), $original['folderId'] ?? null, $asset->getFolderId()));
                }
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error instanceof OptimisticLockException ? new MediaConflict() : $error;
        }
    }

    public function remove(Asset $asset): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($asset): void {
                // Doctrine's normal remove checks only the identifier, even on versioned entities.
                $deleted = $this->em->createQuery('DELETE FROM '.Asset::class.' a WHERE a.id = :id AND a.version = :version')
                    ->setParameter('id', $asset->getId())->setParameter('version', $asset->getVersion())->execute();
                if (1 !== $deleted) {
                    throw new MediaConflict();
                }
                $this->retired?->remember('media_assets', $asset->getVersion());
                $this->em->detach($asset);
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error;
        }
    }

    public function transactional(callable $operation): mixed
    {
        try {
            return $this->em->getConnection()->transactional(static fn () => $operation());
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error instanceof OptimisticLockException ? new MediaConflict() : $error;
        }
    }

    public function addIfAbsent(Asset $asset): bool
    {
        // A direct DBAL insert keeps a concurrent legacy import idempotent
        // without closing the ORM unit of work on an existing identifier.
        $inserted = false;
        try {
            return $this->em->getConnection()->transactional(function () use ($asset, &$inserted): bool {
                $this->em->getConnection()->insert('media_assets', [
                    'id' => $asset->getId(), 'blob_key' => $asset->getBlobKey(),
                    'name' => $asset->getName(), 'search_name' => $asset->getSearchName(), 'mime_type' => $asset->getMimeType(),
                    'search_text' => $asset->getSearchText(), 'title' => $asset->getTitle(), 'alt' => $asset->getAlt(), 'caption' => $asset->getCaption(), 'version' => $asset->getVersion(), 'archived' => $asset->isArchived(), 'updated_at' => $asset->getUpdatedAt(),
                    'width' => $asset->getWidth(), 'height' => $asset->getHeight(), 'bytes' => $asset->getBytes(),
                    'source_url' => $asset->getSourceUrl(), 'folder_id' => $asset->getFolderId(), 'scope' => $asset->getScope(), 'created_at' => $asset->getCreatedAt(),
                ], ['created_at' => Types::DATETIME_IMMUTABLE, 'updated_at' => Types::DATETIME_IMMUTABLE, 'archived' => Types::BOOLEAN]);
                $inserted = true;
                // Read after the insert, which waits for any deletion of this same ID.
                $highest = $this->retired?->highest('media_assets', afterInsert: true) ?? 0;
                if ($highest >= $asset->getVersion()) {
                    $asset->startAfter($highest);
                    $this->em->getConnection()->update('media_assets', ['version' => $asset->getVersion()], ['id' => $asset->getId()]);
                }
                $this->events?->dispatch(new MediaCreated($asset->getId(), $asset->getMimeType()));

                return true;
            });
        } catch (\Throwable $error) {
            // Only the insert itself can report an existing item. Listener failures
            // must roll back and clear any objects loaded from the aborted write.
            if (!$inserted && $error instanceof UniqueConstraintViolationException) {
                return false;
            }
            $this->em->clear();

            throw $error;
        }
    }

    public function inTransaction(): bool
    {
        return $this->em->getConnection()->isTransactionActive();
    }

    public function hasBlob(string $blobKey): bool
    {
        return 0 < $this->em->getRepository(Asset::class)->count(['blobKey' => $blobKey]);
    }

    public function activeCopy(string $blobKey): ?Asset
    {
        return $this->em->getRepository(Asset::class)->findOneBy(
            ['scope' => 'site', 'archived' => false, 'blobKey' => $blobKey],
            ['createdAt' => 'ASC', 'id' => 'ASC'],
        );
    }

    public function inventory(): iterable
    {
        return $this->em->createQueryBuilder()
            ->select('a.id, a.blobKey, a.bytes, a.archived, a.folderId')->from(Asset::class, 'a')
            ->where('a.scope = :scope')->setParameter('scope', 'site')
            ->getQuery()->toIterable();
    }

    public function search(
        ?string $folderId,
        string $search,
        int $offset,
        int $limit,
        ?array $assetIds = null,
        ?string $kind = null,
        string $sort = 'newest',
        ?bool $archived = false,
        array $excludedIds = [],
    ): array {
        $query = $this->query($folderId, $search, $assetIds, $kind, $archived, $excludedIds)->select('a');
        foreach (self::ORDERS[$sort] ?? self::ORDERS['newest'] as $field => $direction) {
            $query->addOrderBy('a.'.$field, $direction);
        }

        return $query->setFirstResult($offset)->setMaxResults($limit)->getQuery()->getResult();
    }

    public function position(
        string $id,
        ?string $folderId,
        string $search,
        ?array $assetIds,
        ?string $kind,
        string $sort,
        ?bool $archived,
        array $excludedIds,
    ): ?int {
        $order = self::ORDERS[$sort] ?? self::ORDERS['newest'];
        $query = $this->query($folderId, $search, $assetIds, $kind, $archived, $excludedIds);
        $target = (clone $query)
            ->select(...array_map(static fn (string $field): string => 'a.'.$field.' AS '.$field, array_keys($order)))
            ->andWhere('a.id = :target')->setParameter('target', $id)->getQuery()->getOneOrNullResult();
        if (null === $target) {
            return null;
        }

        // Count preceding files with the same sort keys and tie breaks as search().
        $before = $query->expr()->orX();
        $ties = [];
        foreach ($order as $field => $direction) {
            $comparison = 'ASC' === $direction ? '<' : '>';
            $before->add($query->expr()->andX(...[...$ties, 'a.'.$field.' '.$comparison.' :'.$field]));
            $ties[] = 'a.'.$field.' = :'.$field;
            $query->setParameter($field, $target[$field]);
        }

        return (int) $query->select('COUNT(a.id)')->andWhere($before)->getQuery()->getSingleScalarResult();
    }

    public function count(
        ?string $folderId = null,
        string $search = '',
        ?array $assetIds = null,
        ?string $kind = null,
        ?bool $archived = false,
        array $excludedIds = [],
    ): int {
        return (int) $this->query($folderId, $search, $assetIds, $kind, $archived, $excludedIds)->select('COUNT(a.id)')->getQuery()->getSingleScalarResult();
    }

    /**
     * @param list<string>|null $assetIds
     * @param list<string>      $excludedIds
     */
    private function query(
        ?string $folderId,
        string $search,
        ?array $assetIds,
        ?string $kind,
        ?bool $archived,
        array $excludedIds,
    ): QueryBuilder {
        $query = $this->em->createQueryBuilder()->from(Asset::class, 'a')->where('a.scope = :scope')->setParameter('scope', 'site');
        if (null !== $archived) {
            $query->andWhere('a.archived = :archived')->setParameter('archived', $archived);
        }
        if ('image' === $kind) {
            $query->andWhere('a.mimeType IN (:mimes)')->setParameter('mimes', ['image/jpeg', 'image/png', 'image/webp']);
        } elseif ('document' === $kind) {
            $query->andWhere('a.mimeType = :mime')->setParameter('mime', 'application/pdf');
        } elseif ('video' === $kind) {
            $query->andWhere('a.sourceUrl IS NOT NULL');
        }
        if ('unsorted' === $folderId) {
            $query->andWhere('a.folderId IS NULL');
        } elseif (null !== $folderId) {
            $query->andWhere('a.folderId = :folder')->setParameter('folder', $folderId);
        }
        if ('' !== $search) {
            $query->andWhere("COALESCE(a.searchText, a.searchName) LIKE :search ESCAPE '!'")
                ->setParameter('search', LikePattern::contains(mb_strtolower($search)));
        }
        if (null !== $assetIds) {
            if ([] === $assetIds) {
                $query->andWhere('1 = 0');
            } else {
                $parts = [];
                foreach (array_chunk(array_values(array_unique($assetIds)), 500) as $index => $batch) {
                    $parts[] = 'a.id IN (:included'.$index.')';
                    $query->setParameter('included'.$index, $batch);
                }
                $query->andWhere($query->expr()->orX(...$parts));
            }
        }
        foreach (array_chunk(array_values(array_unique($excludedIds)), 500) as $index => $batch) {
            $query->andWhere('a.id NOT IN (:excluded'.$index.')')->setParameter('excluded'.$index, $batch);
        }

        return $query;
    }

    public function folders(): array
    {
        return $this->em->getRepository(Folder::class)->findBy(['scope' => 'site'], ['name' => 'ASC', 'id' => 'ASC']);
    }

    public function folderCounts(?bool $archived = false): array
    {
        $query = $this->em->createQueryBuilder()->select('a.folderId AS folder, COUNT(a.id) AS total')
            ->from(Asset::class, 'a')->where('a.scope = :scope')->andWhere('a.folderId IS NOT NULL')
            ->setParameter('scope', 'site')->groupBy('a.folderId');
        if (null !== $archived) {
            $query->andWhere('a.archived = :archived')->setParameter('archived', $archived);
        }
        $rows = $query->getQuery()->getArrayResult();
        $counts = [];
        foreach ($rows as $row) {
            $counts[$row['folder']] = (int) $row['total'];
        }

        return $counts;
    }

    public function folder(string $id): ?Folder
    {
        return $this->em->find(Folder::class, $id);
    }

    public function saveFolder(Folder $folder): void
    {
        $this->em->persist($folder);
        $this->em->flush();
    }

    public function removeFolder(Folder $folder): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($folder): void {
                $assets = $this->em->getRepository(Asset::class)->findBy(['folderId' => $folder->getId()]);
                foreach ($assets as $asset) {
                    $asset->move(null);
                }
                $this->em->remove($folder);
                $this->em->flush();
                foreach ($assets as $asset) {
                    $this->events?->dispatch(new MediaMoved($asset->getId(), $folder->getId(), null));
                }
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error instanceof OptimisticLockException ? new MediaConflict() : $error;
        }
    }
}
