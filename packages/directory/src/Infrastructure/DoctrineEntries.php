<?php

declare(strict_types=1);

namespace Cms89\Directory\Infrastructure;

use Cms89\Directory\Domain\Category;
use Cms89\Directory\Domain\DirectoryConflict;
use Cms89\Directory\Domain\Entries;
use Cms89\Directory\Domain\Entry;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(Entries::class)]
final readonly class DoctrineEntries implements Entries
{
    public function __construct(private EntityManagerInterface $entities)
    {
    }

    public function find(string $slug): ?Entry
    {
        return $this->entities->find(Entry::class, $slug);
    }

    public function findByNavigationId(string $id): ?Entry
    {
        return $this->entities->getRepository(Entry::class)->findOneBy(['navigationId' => $id]);
    }

    public function add(Entry $entry): void
    {
        $this->entities->persist($entry);
    }

    public function remove(Entry $entry): void
    {
        $this->entities->remove($entry);
    }

    public function lock(Entry $entry, ?int $version = null): void
    {
        $current = $this->entities->createQuery('SELECT entry.version, entry.navigationId FROM '.Entry::class.' entry WHERE entry.slug = :slug')
            ->setParameter('slug', $entry->slug())->setLockMode(LockMode::PESSIMISTIC_WRITE)->getOneOrNullResult();
        if (null === $current || $entry->navigationId() !== $current['navigationId'] || (null !== $version && $version !== (int) $current['version'])) {
            throw new DirectoryConflict('The entry changed.');
        }
        $this->entities->refresh($entry);
    }

    public function recordChange(Entry $entry): void
    {
        // A second-resolution timestamp alone may not dirty the row in Doctrine.
        $work = $this->entities->getUnitOfWork();
        $work->propertyChanged($entry, 'updatedAt', $work->getOriginalEntityData($entry)['updatedAt'], $entry->updatedAt());
        $work->scheduleForUpdate($entry);
    }

    public function hasOwner(string $ownerId): bool
    {
        return $this->entities->getRepository(Entry::class)->count(['ownerId' => $ownerId]) > 0;
    }

    public function countIn(Category $category): int
    {
        return $this->entities->getRepository(Entry::class)->count(['category' => $category]);
    }

    public function reassignCategory(Category $source, Category $replacement): int
    {
        return (int) $this->entities->createQuery(
            'UPDATE '.Entry::class.' entry SET entry.category = :replacement, entry.version = entry.version + 1, entry.updatedAt = :updated WHERE entry.category = :source',
        )->setParameter('replacement', $replacement)->setParameter('updated', new \DateTimeImmutable())
            ->setParameter('source', $source)->execute();
    }

    /** @return list<Entry> */
    public function published(string $categoryId = ''): array
    {
        $entries = $this->entities->createQueryBuilder()
            ->select('entry', 'category')->from(Entry::class, 'entry')->join('entry.category', 'category')
            ->where('entry.published = true')->orderBy('entry.name', 'ASC')->addOrderBy('entry.slug', 'ASC');
        if ('' !== $categoryId) {
            $entries->andWhere('category.id = :category')->setParameter('category', $categoryId);
        }

        return $entries->getQuery()->getResult();
    }

    /** @return list<Entry> */
    public function forAdministration(?string $ownerId = null): array
    {
        $entries = $this->entities->createQueryBuilder()
            ->select('entry', 'category')->from(Entry::class, 'entry')->join('entry.category', 'category')
            ->orderBy('entry.name', 'ASC')->addOrderBy('entry.slug', 'ASC');
        if (null !== $ownerId) {
            $entries->where('entry.ownerId = :owner')->setParameter('owner', $ownerId);
        }

        return $entries->getQuery()->getResult();
    }
}
