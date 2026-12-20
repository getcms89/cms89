<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Persistence;

use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Domain\PostStatus;
use Cms89\Cms\Blog\Domain\Series;
use Cms89\Cms\Blog\Domain\SeriesRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(SeriesRepository::class)]
final readonly class DoctrineSeries implements SeriesRepository
{
    public function __construct(private EntityManagerInterface $em, private RetiredVersions $retired)
    {
    }

    public function find(string $id): ?Series
    {
        return $this->em->find(Series::class, $id);
    }

    public function bySlug(string $slug): ?Series
    {
        return $this->em->getRepository(Series::class)->findOneBy(['slug' => $slug]);
    }

    public function all(): array
    {
        return $this->em->getRepository(Series::class)->findBy([], ['title' => 'ASC']);
    }

    public function members(string $id, bool $publishedOnly): array
    {
        $q = $this->em->createQueryBuilder()->select('p')->from(Post::class, 'p')->setParameter('series', $id);
        if ($publishedOnly) {
            $q->where('p.status = :status AND p.publishedSeriesId = :series')->setParameter('status', PostStatus::Published)->orderBy('p.publishedAt', 'ASC');
        } else {
            $q->where('p.seriesId = :series OR p.publishedSeriesId = :series')->orderBy('p.createdAt', 'ASC');
        }

        return $q->addOrderBy('p.id', 'ASC')->getQuery()->getResult();
    }

    public function save(Series $series): void
    {
        try {
            $this->em->persist($series);
            $this->em->flush();
        } catch (UniqueConstraintViolationException|OptimisticLockException $e) {
            $this->em->clear();
            throw new UserFacingError('This series changed or its address is already used. Reload and try again.', previous: $e);
        }
    }

    public function remove(Series $series): void
    {
        $this->em->getConnection()->transactional(function () use ($series): void {
            $id = $series->getId();
            $deleted = $this->em->getConnection()->delete('blog_series', ['id' => $id, 'version' => $series->getVersion()]);
            if (1 !== $deleted) {
                throw new UserFacingError('This series changed. Reload it before deleting.');
            }
            if ($this->members($id, false)) {
                throw new UserFacingError('Remove this series from its posts before deleting it.');
            }
            $this->retired->remember('blog_series', $series->getVersion());
        });
        $this->em->detach($series);
    }
}
