<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Infrastructure\Persistence;

use Cms89\Cms\Media\Contracts\GalleryConflict;
use Cms89\Cms\Media\Domain\Gallery;
use Cms89\Cms\Media\Domain\GalleryRepository;
use Cms89\Cms\Shared\Persistence\JsonText;
use Cms89\Cms\Shared\Persistence\LikePattern;
use Cms89\Cms\Shared\Persistence\VersionedWrite;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Doctrine\ORM\QueryBuilder;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(GalleryRepository::class)]
final readonly class DoctrineGalleryRepository implements GalleryRepository
{
    public function __construct(private EntityManagerInterface $em)
    {
    }

    public function find(string $id): ?Gallery
    {
        return $this->em->find(Gallery::class, $id);
    }

    public function save(Gallery $gallery): void
    {
        try {
            VersionedWrite::touch($this->em, $gallery, $gallery->getUpdatedAt());
            $this->em->persist($gallery);
            $this->em->flush();
        } catch (OptimisticLockException) {
            $this->em->clear();

            throw new GalleryConflict();
        }
    }

    public function search(string $search, int $offset, int $limit, ?bool $archived): array
    {
        return $this->query($search, $archived)->select('g')->orderBy('g.updatedAt', 'DESC')->addOrderBy('g.id', 'DESC')
            ->setFirstResult($offset)->setMaxResults($limit)->getQuery()->getResult();
    }

    public function count(string $search, ?bool $archived): int
    {
        return (int) $this->query($search, $archived)->select('COUNT(g.id)')->getQuery()->getSingleScalarResult();
    }

    public function memberships(?array $assetIds = null): array
    {
        if ([] === $assetIds) {
            return [];
        }
        $batches = null === $assetIds ? [null] : array_chunk(array_values(array_unique($assetIds)), 200);
        $result = [];
        foreach ($batches as $batch) {
            $query = $this->em->getConnection()->createQueryBuilder()->select('id', 'name', 'images')->from('media_galleries');
            if (null !== $batch) {
                $where = [];
                foreach ($batch as $index => $id) {
                    $where[] = JsonText::of($this->em->getConnection()->getDatabasePlatform(), 'images').' LIKE :image'.$index;
                    $query->setParameter('image'.$index, '%'.$id.'%');
                }
                $query->where($query->expr()->or(...$where));
            }
            foreach ($query->executeQuery()->fetchAllAssociative() as $row) {
                $result[$row['id']] = ['id' => $row['id'], 'name' => $row['name'], 'images' => json_decode($row['images'], true, flags: JSON_THROW_ON_ERROR)];
            }
        }

        return array_values($result);
    }

    private function query(string $search, ?bool $archived): QueryBuilder
    {
        $query = $this->em->createQueryBuilder()->from(Gallery::class, 'g');
        if (null !== $archived) {
            $query->where('g.archived = :archived')->setParameter('archived', $archived);
        }
        if ('' !== $search) {
            $query->andWhere("g.searchName LIKE :search ESCAPE '!'")
                ->setParameter('search', LikePattern::contains(mb_strtolower($search)));
        }

        return $query;
    }
}
