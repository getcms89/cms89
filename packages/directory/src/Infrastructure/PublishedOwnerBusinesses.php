<?php

declare(strict_types=1);

namespace Cms89\Directory\Infrastructure;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Directory\Contracts\OwnerBusiness;
use Cms89\Directory\Contracts\OwnerBusinesses;
use Cms89\Directory\Domain\Entry;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(OwnerBusinesses::class)]
final readonly class PublishedOwnerBusinesses implements OwnerBusinesses
{
    public function __construct(private EntityManagerInterface $entities, private PluginManager $plugins)
    {
    }

    public function hasPublishedForOwner(string $ownerId): bool
    {
        return $this->plugins->isEnabled('directory') && null !== $this->entities->createQuery(
            'SELECT 1 FROM '.Entry::class.' entry WHERE entry.ownerId = :owner AND entry.published = true',
        )->setParameter('owner', $ownerId)->setMaxResults(1)->getOneOrNullResult();
    }

    public function publishedForOwner(string $ownerId): array
    {
        if (!$this->plugins->isEnabled('directory')) {
            return [];
        }

        return array_map(
            static fn (Entry $entry): OwnerBusiness => new OwnerBusiness($entry->navigationId(), $entry->slug(), $entry->name(), $entry->address()),
            $this->entities->getRepository(Entry::class)->findBy(['ownerId' => $ownerId, 'published' => true], ['name' => 'ASC', 'slug' => 'ASC']),
        );
    }

    public function stillOwns(string $ownerId, string $businessId): bool
    {
        if (!$this->plugins->isEnabled('directory')) {
            return false;
        }
        $entry = $this->entities->createQuery(
            'SELECT entry.ownerId, entry.published FROM '.Entry::class.' entry WHERE entry.navigationId = :id',
        )->setParameter('id', $businessId)->setLockMode(LockMode::PESSIMISTIC_WRITE)->getOneOrNullResult();

        return null !== $entry && (bool) $entry['published'] && $ownerId === $entry['ownerId'];
    }
}
