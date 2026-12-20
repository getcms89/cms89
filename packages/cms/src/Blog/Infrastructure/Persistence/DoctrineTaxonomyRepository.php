<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Persistence;

use Cms89\Cms\Blog\Application\TaxonomyConflict;
use Cms89\Cms\Blog\Domain\TagName;
use Cms89\Cms\Blog\Domain\TaxonomyRepository;
use Cms89\Cms\Blog\Domain\TaxonomyTerm;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(TaxonomyRepository::class)]
final readonly class DoctrineTaxonomyRepository implements TaxonomyRepository
{
    public function __construct(private EntityManagerInterface $em, private ?RetiredVersions $retired = null)
    {
    }

    public function find(string $id): ?TaxonomyTerm
    {
        return $this->em->find(TaxonomyTerm::class, $id);
    }

    public function bySlug(string $type, string $slug): ?TaxonomyTerm
    {
        return $this->em->getRepository(TaxonomyTerm::class)->findOneBy(['type' => $type, 'slug' => $slug]);
    }

    public function all(): array
    {
        return $this->em->getRepository(TaxonomyTerm::class)->findBy([], ['type' => 'ASC', 'name' => 'ASC']);
    }

    public function tagByName(string $name): ?TaxonomyTerm
    {
        $key = TagName::key($name);
        foreach ($this->tagNames() as $row) {
            if (TagName::key($row['name']) === $key) {
                return $this->find($row['id']);
            }
        }

        return null;
    }

    public function matchingTags(string $search, int $limit): array
    {
        $key = TagName::key($search);
        $ids = [];
        foreach ($this->tagNames() as $row) {
            if ('' === $key || str_contains(TagName::key($row['name']), $key)) {
                $ids[] = $row['id'];
                if (count($ids) >= $limit) {
                    break;
                }
            }
        }

        return [] === $ids ? [] : $this->em->getRepository(TaxonomyTerm::class)->findBy(['id' => $ids], ['name' => 'ASC', 'id' => 'ASC']);
    }

    public function insert(TaxonomyTerm $term): bool
    {
        try {
            $this->em->getConnection()->insert('blog_taxonomy_terms', [
                'id' => $term->getId(), 'type' => $term->getType(), 'name' => $term->getName(),
                'slug' => $term->getSlug(), 'version' => $term->getVersion(),
            ]);

            return true;
        } catch (UniqueConstraintViolationException) {
            // A failed DBAL insert leaves the EntityManager usable for a retry.
            return false;
        }
    }

    /** @return iterable<array{id: string, name: string}> */
    private function tagNames(): iterable
    {
        return $this->em->getConnection()->iterateAssociative("SELECT id, name FROM blog_taxonomy_terms WHERE type = 'tag' ORDER BY name, id");
    }

    public function save(TaxonomyTerm $term): void
    {
        try {
            $this->em->persist($term);
            $this->em->flush();
        } catch (UniqueConstraintViolationException) {
            throw new UserFacingError('This category or tag slug is already in use.');
        } catch (OptimisticLockException) {
            throw new TaxonomyConflict();
        }
    }

    public function isUsed(string $id): bool
    {
        $db = $this->em->getConnection();
        $query = $db->createQueryBuilder()->select('1')->from('blog_post_taxonomies')
            ->where('term_id = :id')->setParameter('id', $id)->setMaxResults(1);
        if ($db->isTransactionActive() && $db->getDatabasePlatform() instanceof \Doctrine\DBAL\Platforms\AbstractMySQLPlatform) {
            $query->forUpdate();
        }

        return false !== $query->fetchOne();
    }

    public function remove(TaxonomyTerm $term): void
    {
        $this->em->getConnection()->transactional(function () use ($term): void {
            $deleted = $this->em->createQueryBuilder()->delete(TaxonomyTerm::class, 't')
                ->where('t.id = :id AND t.version = :version')->setParameter('id', $term->getId())->setParameter('version', $term->getVersion())->getQuery()->execute();
            if (1 !== $deleted) {
                throw new TaxonomyConflict();
            }
            if ($this->isUsed($term->getId())) {
                throw new UserFacingError('This term is used by a draft or published post. Remove those assignments first.');
            }
            $this->retired?->remember('blog_taxonomy_terms', $term->getVersion());
        });
        $this->em->detach($term);
    }
}
