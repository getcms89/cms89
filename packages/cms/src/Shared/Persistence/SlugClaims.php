<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Persistence;

use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Symfony\Component\DependencyInjection\Attribute\Exclude;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\LockInterface;

/** Draft and published slugs share a namespace even though each has its own unique index. */
#[Exclude]
final class SlugClaims
{
    /** @var list<LockInterface> */
    private array $locks = [];

    /** @var list<string> */
    private readonly array $slugs;

    /** @param 'content_pages'|'blog_posts' $table */
    public function __construct(private readonly string $table, string $draft, ?string $published)
    {
        $slugs = null === $published || $draft === $published ? [$draft] : [$draft, $published];
        sort($slugs, SORT_STRING);
        $this->slugs = $slugs;
    }

    public function acquire(LockFactory $factory): void
    {
        foreach ($this->slugs as $slug) {
            $lock = $factory->createLock('cms89.slug.'.$this->table.'.'.$slug, 60);
            if (!$lock->acquire()) {
                throw new UserFacingError('This address is being updated. Try saving again in a moment.');
            }
            $this->locks[] = $lock;
        }
    }

    public function belongsToAnother(Connection $db, string $id): bool
    {
        $query = $db->createQueryBuilder()->select('id')->from($this->table)
            ->where('id <> :id AND (slug IN (:slugs) OR published_slug IN (:slugs))')
            ->setParameter('id', $id)->setParameter('slugs', $this->slugs, ArrayParameterType::STRING)
            ->setMaxResults(1);
        // A locking read sees the newest committed values even inside an outer MySQL REPEATABLE READ transaction.
        if ($db->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
            $query->forUpdate();
        }

        return false !== $query->fetchOne();
    }

    public function release(): void
    {
        foreach ($this->locks as $lock) {
            $lock->release();
        }
    }
}
