<?php

declare(strict_types=1);

namespace Cms89\Cms\Patterns\Infrastructure\Persistence;

use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Patterns\Contracts\PatternConflict;
use Cms89\Cms\Patterns\Domain\Pattern;
use Cms89\Cms\Patterns\Domain\PatternRepository;
use Cms89\Cms\Shared\Persistence\LikePattern;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Cms89\Cms\Shared\Persistence\VersionedWrite;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Doctrine\ORM\QueryBuilder;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(PatternRepository::class)]
final readonly class DoctrinePatternRepository implements PatternRepository
{
    public function __construct(private EntityManagerInterface $em, private DocumentFormat $documents, private ?RetiredVersions $retired = null)
    {
    }

    public function find(string $id): ?Pattern
    {
        return $this->em->find(Pattern::class, $id);
    }

    public function search(string $search, int $offset, int $limit): array
    {
        return $this->query($search)->select('p')->orderBy('p.updatedAt', 'DESC')->addOrderBy('p.id', 'DESC')->setFirstResult($offset)->setMaxResults($limit)->getQuery()->getResult();
    }

    public function count(string $search): int
    {
        return (int) $this->query($search)->select('COUNT(p.id)')->getQuery()->getSingleScalarResult();
    }

    public function save(Pattern $p): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($p): void {
                VersionedWrite::touch($this->em, $p, $p->getUpdatedAt());
                $this->em->persist($p);
                $this->em->flush();
                $this->em->getConnection()->delete('pattern_media_references', ['pattern_id' => $p->getId()]);
                foreach ($this->documents->mediaReferenceIds($p->getDocument()) as $id) {
                    $this->em->getConnection()->insert('pattern_media_references', ['pattern_id' => $p->getId(), 'asset_id' => $id]);
                }
            });
        } catch (OptimisticLockException) {
            throw new PatternConflict();
        }
    }

    public function remove(Pattern $p): void
    {
        $this->em->getConnection()->transactional(function () use ($p): void {
            $n = $this->em->createQueryBuilder()->delete(Pattern::class, 'p')->where('p.id = :id AND p.version = :version')->setParameter('id', $p->getId())->setParameter('version', $p->getVersion())->getQuery()->execute();
            if (1 !== $n) {
                throw new PatternConflict();
            }
            $this->retired?->remember('content_patterns', $p->getVersion());
            $this->em->getConnection()->delete('pattern_media_references', ['pattern_id' => $p->getId()]);
        });
        $this->em->detach($p);
    }

    private function query(string $search): QueryBuilder
    {
        $q = $this->em->createQueryBuilder()->from(Pattern::class, 'p');
        if ('' !== $search) {
            $q->where("LOWER(p.name) LIKE :search ESCAPE '!'")
                ->setParameter('search', LikePattern::contains(mb_strtolower($search)));
        }

        return $q;
    }
}
