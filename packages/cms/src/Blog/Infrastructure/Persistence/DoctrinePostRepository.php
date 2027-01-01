<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Persistence;

use Cms89\Cms\Blog\Application\PostViews;
use Cms89\Cms\Blog\Contracts\EditConflict;
use Cms89\Cms\Blog\Contracts\Event\PostDeleted;
use Cms89\Cms\Blog\Contracts\Event\PostPublished;
use Cms89\Cms\Blog\Contracts\Event\PostUnpublished;
use Cms89\Cms\Blog\Domain\DuplicateSlug;
use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Domain\PostRepository;
use Cms89\Cms\Blog\Domain\PostStatus;
use Cms89\Cms\Blog\Domain\PostTaxonomyReference;
use Cms89\Cms\Blog\Domain\Series;
use Cms89\Cms\Blog\Domain\TaxonomyTerm;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaReferences;
use Cms89\Cms\Blog\Infrastructure\Routing\BlogAddress;
use Cms89\Cms\History\Contracts\RevisionRecorder;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\SlugClaims;
use Cms89\Cms\Shared\Persistence\VersionedWrite;
use Cms89\Cms\Site\Contracts\PublishedUrlHistory;
use Doctrine\DBAL\Exception\RetryableException;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Doctrine\ORM\QueryBuilder;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\FlockStore;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;

#[AsAlias(PostRepository::class)]
final readonly class DoctrinePostRepository implements PostRepository
{
    public function __construct(
        private EntityManagerInterface $em,
        private PostMediaReferences $references,
        private ?PostTaxonomyReferences $taxonomies = null,
        private ?RevisionRecorder $history = null,
        private ?CurrentIdentity $identity = null,
        private ?PublishedUrlHistory $urls = null,
        private ?EventDispatcherInterface $events = null,
        private ?BlogAddress $address = null,
        private LockFactory $locks = new LockFactory(new FlockStore()),
    ) {
    }

    public function find(string $id): ?Post
    {
        return $this->em->find(Post::class, $id);
    }

    public function findBySlug(string $slug): ?Post
    {
        return $this->em->createQueryBuilder()->select('p')->from(Post::class, 'p')
            ->where('p.slug = :slug OR p.publishedSlug = :slug')->setParameter('slug', $slug)
            ->orderBy('p.id', 'ASC')->setMaxResults(1)->getQuery()->getOneOrNullResult();
    }

    public function findPublishedBySlug(string $slug): ?Post
    {
        return $this->em->getRepository(Post::class)->findOneBy(['publishedSlug' => $slug, 'status' => PostStatus::Published]);
    }

    public function all(): array
    {
        return $this->em->getRepository(Post::class)->findBy([], ['updatedAt' => 'DESC', 'id' => 'DESC']);
    }

    public function published(int $offset, int $limit, ?string $categoryId = null, ?string $tagId = null): array
    {
        return $this->latest($limit, $categoryId, $tagId)->select('p')
            ->setFirstResult($offset)->getQuery()->getResult();
    }

    public function publishedSummaries(int $limit, ?string $categoryId, ?string $tagId): array
    {
        $rows = $this->latest($limit, $categoryId, $tagId)
            ->select('p.id', 'p.publishedTitle AS title', 'p.publishedSlug AS slug', 'p.publishedAt',
                'p.publishedFeaturedImage AS featuredImage', 'p.publishedExcerpt AS excerpt', 'p.publishedText AS plainText')
            ->getQuery()->getArrayResult();

        return array_map(static function (array $row): array {
            $row['excerpt'] = PostViews::excerpt($row['excerpt'], $row['plainText']);
            unset($row['plainText']);

            return $row;
        }, $rows);
    }

    private function latest(int $limit, ?string $categoryId, ?string $tagId): QueryBuilder
    {
        return $this->filtered($categoryId, $tagId)
            ->orderBy('p.publishedAt', 'DESC')->addOrderBy('p.id', 'DESC')->setMaxResults($limit);
    }

    public function publishedCount(?string $categoryId = null, ?string $tagId = null): int
    {
        return (int) $this->filtered($categoryId, $tagId)->select('COUNT(p.id)')->getQuery()->getSingleScalarResult();
    }

    public function publishedCategoryIds(?string $tagId): array
    {
        return $this->filtered(null, $tagId)->select('DISTINCT r.termId')
            ->innerJoin(PostTaxonomyReference::class, 'r', 'ON', 'r.postId = p.id AND r.published = true')
            ->innerJoin(TaxonomyTerm::class, 't', 'ON', "t.id = r.termId AND t.type = 'category'")
            ->getQuery()->getSingleColumnResult();
    }

    private function filtered(?string $categoryId, ?string $tagId): QueryBuilder
    {
        $query = $this->em->createQueryBuilder()->from(Post::class, 'p')
            ->where('p.status = :published')->setParameter('published', PostStatus::Published);
        foreach (['category' => $categoryId, 'tag' => $tagId] as $key => $id) {
            if (null !== $id) {
                $query->andWhere('EXISTS (SELECT '.$key.'.postId FROM '.PostTaxonomyReference::class.' '.$key.' WHERE '.$key.'.postId = p.id AND '.$key.'.termId = :'.$key.' AND '.$key.'.published = true)')
                    ->setParameter($key, $id);
                $query->andWhere('EXISTS (SELECT '.$key.'Term.id FROM '.TaxonomyTerm::class.' '.$key.'Term WHERE '.$key.'Term.id = :'.$key.' AND '.$key.'Term.type = :'.$key.'Kind)')
                    ->setParameter($key.'Kind', $key);
            }
        }

        return $query;
    }

    public function save(Post $post, ?\Closure $checkAssignments = null): void
    {
        $claims = new SlugClaims('blog_posts', $post->getSlug(), $post->getPublishedSlug());
        try {
            $claims->acquire($this->locks);
            $this->em->getConnection()->transactional(function () use ($post, $claims, $checkAssignments): void {
                if ($claims->belongsToAnother($this->em->getConnection(), $post->getId())) {
                    throw new DuplicateSlug();
                }
                $original = $this->em->getUnitOfWork()->getOriginalEntityData($post);
                // Keep newly assigned series alive until the post commits.
                foreach ([$post->getReading()['seriesId'], $post->getPublishedReading()['seriesId']] as $seriesId) {
                    if (null !== $seriesId && !in_array($seriesId, [$original['seriesId'] ?? null, $original['publishedSeriesId'] ?? null], true)
                        && !$this->em->createQuery('SELECT s.id FROM '.Series::class.' s WHERE s.id = :id')
                            ->setParameter('id', $seriesId)->setLockMode(LockMode::PESSIMISTIC_READ)->getOneOrNullResult()) {
                        throw new UserFacingError('This series is no longer available.');
                    }
                }
                $before = $original['publishedSlug'] ?? null;
                $wasPublished = in_array($original['status'] ?? null, [PostStatus::Published, PostStatus::Published->value], true);
                $publishedChanged = ($original['publishedUpdatedAt'] ?? null) !== $post->getPublishedUpdatedAt();
                $previous = is_string($before) ? $before : null;
                $current = PostStatus::Published === $post->getStatus() ? $post->getPublishedSlug() : null;
                VersionedWrite::touch($this->em, $post, $post->getUpdatedAt());
                $this->em->persist($post);
                $this->em->flush();
                // SQLite now holds the writer lock. Server databases also lock the reviewed rows.
                if (null !== $checkAssignments) {
                    $checkAssignments();
                }
                if ($previous !== $current) {
                    foreach (array_unique(array_filter([$previous, $current], static fn (?string $value): bool => null !== $value)) as $slug) {
                        $this->urls?->remember('/'.($this->address?->current() ?? BlogAddress::DEFAULT).'/'.$slug, 'blog', $post->getId());
                    }
                }
                $this->references->replace($post);
                $this->taxonomies?->replace($post);
                $this->history?->capture('post', $post->getId(), $post->getVersion(), $post->draftSnapshot()->toArray(), $this->identity?->id(), $post->getStatus()->value);
                if (PostStatus::Published === $post->getStatus() && (!$wasPublished || $publishedChanged)) {
                    $this->events?->dispatch(new PostPublished($post->getId(), $post->getVersion(), $post->getPublishedSlug() ?? $post->getSlug()));
                } elseif ($wasPublished && PostStatus::Draft === $post->getStatus()) {
                    $this->events?->dispatch(new PostUnpublished($post->getId(), $post->getVersion(), $previous));
                }
            });
        } catch (\Throwable $error) {
            // A rolled-back flush must not leave an uncommitted snapshot in memory.
            $this->em->clear();

            throw match (true) {
                $error instanceof UniqueConstraintViolationException => new DuplicateSlug(),
                null !== $checkAssignments && $error instanceof RetryableException => new EditConflict(),
                $error instanceof OptimisticLockException => new EditConflict(),
                default => $error,
            };
        } finally {
            $claims->release();
        }
    }

    public function remove(Post $post): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($post): void {
                $deleted = $this->em->createQueryBuilder()->delete(Post::class, 'p')
                    ->where('p.id = :id AND p.version = :version')
                    ->setParameter('id', $post->getId())
                    ->setParameter('version', $post->getVersion())
                    ->getQuery()->execute();
                if (1 !== $deleted) {
                    throw new EditConflict();
                }
                $this->references->remove($post->getId());
                $this->taxonomies?->remove($post->getId());
                $this->em->detach($post);
                $this->events?->dispatch(new PostDeleted($post->getId(), $post->getVersion(), $post->getPublishedSlug()));
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error;
        }
    }
}
