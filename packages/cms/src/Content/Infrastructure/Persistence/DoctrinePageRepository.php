<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Infrastructure\Persistence;

use Cms89\Cms\Content\Contracts\EditConflict;
use Cms89\Cms\Content\Contracts\Event\PageDeleted;
use Cms89\Cms\Content\Contracts\Event\PagePublished;
use Cms89\Cms\Content\Contracts\Event\PageUnpublished;
use Cms89\Cms\Content\Domain\DuplicateSlug;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Content\Domain\PageStatus;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\History\Contracts\RevisionRecorder;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Shared\Persistence\SlugClaims;
use Cms89\Cms\Shared\Persistence\VersionedWrite;
use Cms89\Cms\Site\Contracts\PublishedUrlHistory;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\FlockStore;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;

#[AsAlias(PageRepository::class)]
final readonly class DoctrinePageRepository implements PageRepository
{
    public function __construct(
        private EntityManagerInterface $em,
        private PageMediaReferences $references,
        private ?RevisionRecorder $history = null,
        private ?CurrentIdentity $identity = null,
        private ?PublishedUrlHistory $urls = null,
        private ?EventDispatcherInterface $events = null,
        private LockFactory $locks = new LockFactory(new FlockStore()),
    ) {
    }

    public function find(string $id): ?Page
    {
        return $this->em->find(Page::class, $id);
    }

    public function findByRouteKey(string $key): ?Page
    {
        return $this->em->getRepository(Page::class)->findOneBy(['routeKey' => $key]);
    }

    public function findBySlug(string $slug): ?Page
    {
        return $this->em->createQueryBuilder()->select('p')->from(Page::class, 'p')
            ->where('p.slug = :slug OR p.publishedSlug = :slug')->setParameter('slug', $slug)
            ->orderBy('p.id', 'ASC')->setMaxResults(1)->getQuery()->getOneOrNullResult();
    }

    public function findPublishedBySlug(string $slug): ?Page
    {
        return $this->em->getRepository(Page::class)->findOneBy(['publishedSlug' => $slug, 'status' => PageStatus::Published]);
    }

    public function all(): array
    {
        return $this->em->getRepository(Page::class)->findBy([], ['updatedAt' => 'DESC']);
    }

    public function published(): array
    {
        return $this->em->getRepository(Page::class)->findBy(['status' => PageStatus::Published], ['publishedAt' => 'DESC']);
    }

    public function save(Page $page): void
    {
        $claims = new SlugClaims('content_pages', $page->getSlug(), $page->getPublishedSlug());
        try {
            $claims->acquire($this->locks);
            $this->em->getConnection()->transactional(function () use ($page, $claims): void {
                if ($claims->belongsToAnother($this->em->getConnection(), $page->getId())) {
                    throw new DuplicateSlug();
                }
                $original = $this->em->getUnitOfWork()->getOriginalEntityData($page);
                $before = $original['publishedSlug'] ?? null;
                $wasPublished = in_array($original['status'] ?? null, [PageStatus::Published, PageStatus::Published->value], true);
                $publishedChanged = ($original['publishedUpdatedAt'] ?? null) !== $page->getPublishedUpdatedAt();
                $previous = is_string($before) ? $before : null;
                $current = PageStatus::Published === $page->getStatus() ? $page->getPublishedSlug() : null;
                VersionedWrite::touch($this->em, $page, $page->getUpdatedAt());
                $this->em->persist($page);
                $this->em->flush();
                if ($previous !== $current) {
                    foreach (array_unique(array_filter([$previous, $current], static fn (?string $value): bool => null !== $value)) as $slug) {
                        $this->urls?->remember('/'.$slug, 'page', $page->getId());
                    }
                }
                $this->references->replace($page);
                $this->history?->capture('page', $page->getId(), $page->getVersion(), $page->draftSnapshot()->toArray(), $this->identity?->id(), $page->getStatus()->value);
                if (PageStatus::Published === $page->getStatus() && (!$wasPublished || $publishedChanged)) {
                    $this->events?->dispatch(new PagePublished($page->getId(), $page->getVersion(), $page->getPublishedSlug() ?? $page->getSlug()));
                } elseif ($wasPublished && PageStatus::Draft === $page->getStatus()) {
                    $this->events?->dispatch(new PageUnpublished($page->getId(), $page->getVersion(), $previous));
                }
            });
        } catch (\Throwable $error) {
            // A rolled-back flush must not leave an uncommitted snapshot in memory.
            $this->em->clear();

            throw match (true) {
                $error instanceof UniqueConstraintViolationException => new DuplicateSlug(),
                $error instanceof OptimisticLockException => new EditConflict(),
                default => $error,
            };
        } finally {
            $claims->release();
        }
    }

    public function remove(Page $page): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($page): void {
                $deleted = $this->em->createQueryBuilder()->delete(Page::class, 'p')
                    ->where('p.id = :id AND p.version = :version')
                    ->setParameter('id', $page->getId())
                    ->setParameter('version', $page->getVersion())
                    ->getQuery()->execute();
                if (1 !== $deleted) {
                    throw new EditConflict();
                }
                $this->references->remove($page->getId());
                $this->em->detach($page);
                $this->events?->dispatch(new PageDeleted($page->getId(), $page->getVersion(), $page->getPublishedSlug()));
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error;
        }
    }
}
