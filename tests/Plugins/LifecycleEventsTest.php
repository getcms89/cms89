<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\Event\PostDeleted;
use Cms89\Cms\Blog\Contracts\Event\PostPublished;
use Cms89\Cms\Blog\Contracts\Event\PostUnpublished;
use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaReferences;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrinePostRepository;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Contracts\Event\PageDeleted;
use Cms89\Cms\Content\Contracts\Event\PagePublished;
use Cms89\Cms\Content\Contracts\Event\PageUnpublished;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\Content\Infrastructure\Persistence\DoctrinePageRepository;
use Cms89\Cms\Identity\Contracts\Event\UserRegistered;
use Cms89\Cms\Identity\Contracts\Event\UserUpdated;
use Cms89\Cms\Identity\Contracts\Event\UserVerified;
use Cms89\Cms\Identity\Domain\AccountToken;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Identity\Infrastructure\Persistence\DoctrineAccountTokenRepository;
use Cms89\Cms\Identity\Infrastructure\Persistence\DoctrineUserRepository;
use Cms89\Cms\Media\Contracts\Event\MediaCreated;
use Cms89\Cms\Media\Contracts\Event\MediaMoved;
use Cms89\Cms\Media\Contracts\ExternalVideo;
use Cms89\Cms\Media\Domain\Asset;
use Cms89\Cms\Media\Domain\Folder;
use Cms89\Cms\Media\Infrastructure\Persistence\DoctrineMediaRepository;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\EventDispatcher\EventDispatcher;

final class LifecycleEventsTest extends KernelTestCase
{
    private string $database;
    private EntityManager $em;
    private EventDispatcher $dispatcher;
    /** @var list<object> */
    private array $events = [];

    protected function setUp(): void
    {
        self::bootKernel();
        $database = tempnam(sys_get_temp_dir(), 'cms89-events-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated lifecycle-events database.');
        }
        $this->database = $database;
        $this->em = new EntityManager(
            TestDatabase::isolatedSqlite($database),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $this->dispatcher = new EventDispatcher();
        foreach ([
            PagePublished::class, PageUnpublished::class, PageDeleted::class,
            PostPublished::class, PostUnpublished::class, PostDeleted::class,
            MediaCreated::class, MediaMoved::class,
            UserRegistered::class, UserUpdated::class, UserVerified::class,
        ] as $event) {
            $this->dispatcher->addListener($event, function (object $event): void {
                self::assertTrue($this->em->getConnection()->isTransactionActive());
                $this->events[] = $event;
            });
        }
    }

    protected function tearDown(): void
    {
        if (isset($this->em)) {
            $this->em->close();
            $this->em->getConnection()->close();
        }
        if (isset($this->database)) {
            unlink($this->database);
        }
        parent::tearDown();
    }

    private function pages(): DoctrinePageRepository
    {
        return new DoctrinePageRepository($this->em, new PageMediaReferences($this->em->getConnection()), events: $this->dispatcher);
    }

    private function posts(): DoctrinePostRepository
    {
        return new DoctrinePostRepository(
            $this->em, new PostMediaReferences($this->em->getConnection(), self::getContainer()->get(DocumentFormat::class)),
            events: $this->dispatcher,
        );
    }

    private function post(): Post
    {
        return new Post(bin2hex(random_bytes(16)), 'Event post', 'event-post', [
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Public body.']]]],
        ], 'Public body.');
    }

    public function testPageEventsTrackPublicationAndDeletionWithoutDraftAutosaveNoise(): void
    {
        $pages = $this->pages();
        $page = new Page('Event page', 'event-page', 'Public body.');
        $pages->save($page);
        self::assertSame([], $this->events);
        $page->publish();
        $pages->save($page);
        self::assertInstanceOf(PagePublished::class, $this->events[0]);
        self::assertSame($page->getId(), $this->events[0]->pageId);
        self::assertSame($page->getVersion(), $this->events[0]->version);
        self::assertSame('event-page', $this->events[0]->slug);

        $page->setSeo(['title' => 'Private working metadata']);
        $pages->save($page);
        self::assertCount(1, $this->events);
        $page->publish();
        $pages->save($page);
        $pages->save($page);
        self::assertCount(2, $this->events);

        $page->unpublish();
        $pages->save($page);
        self::assertInstanceOf(PageUnpublished::class, $this->events[2]);
        self::assertSame('event-page', $this->events[2]->previousSlug);
        $pages->remove($page);
        self::assertInstanceOf(PageDeleted::class, $this->events[3]);
        self::assertSame($page->getId(), $this->events[3]->pageId);
        self::assertNull($pages->find($page->getId()));
    }

    public function testPostEventsTrackPublicChangesAndKeepTheDeletedPublicSlug(): void
    {
        $posts = $this->posts();
        $post = $this->post();
        $posts->save($post);
        self::assertSame([], $this->events);
        $post->publish();
        $posts->save($post);
        $post->setSeo(['title' => 'Private working metadata']);
        $posts->save($post);
        self::assertCount(1, $this->events);
        $post->unpublish();
        $posts->save($post);
        self::assertInstanceOf(PostUnpublished::class, $this->events[1]);
        self::assertSame('event-post', $this->events[1]->previousSlug);
        $post->publish();
        $posts->save($post);
        $posts->save($post);
        self::assertCount(3, $this->events);
        self::assertInstanceOf(PostPublished::class, $this->events[2]);
        self::assertSame($post->getVersion(), $this->events[2]->version);

        $posts->remove($post);
        self::assertInstanceOf(PostDeleted::class, $this->events[3]);
        self::assertSame('event-post', $this->events[3]->previousSlug);
        self::assertNull($posts->find($post->getId()));
    }

    public function testListenersObserveTheWriteBeforeCommitAndFailuresRollbackBothWrites(): void
    {
        $pages = $this->pages();
        $page = new Page('Rollback', 'rollback', 'Public body.');
        $pages->save($page);
        $reader = TestDatabase::isolatedSqlite($this->database);
        $this->dispatcher->addListener(PagePublished::class, function () use ($reader): void {
            self::assertSame('published', $this->em->getConnection()->fetchOne('SELECT status FROM content_pages'));
            self::assertSame('draft', $reader->fetchOne('SELECT status FROM content_pages'));
            $this->em->getConnection()->insert('plugin_states', [
                'id' => 'event-transaction-probe', 'version' => 1, 'enabled' => 0, 'settings' => '[]',
            ]);

            throw new \RuntimeException('Listener failed.');
        });
        try {
            $page->publish();
            $pages->save($page);
            self::fail('A failed transactional listener must roll back its write.');
        } catch (\RuntimeException $error) {
            self::assertSame('Listener failed.', $error->getMessage());
        } finally {
            $reader->close();
        }
        self::assertSame('draft', $this->em->getConnection()->fetchOne('SELECT status FROM content_pages'));
        self::assertSame(1, (int) $this->em->getConnection()->fetchOne('SELECT draft_version FROM content_pages'));
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne("SELECT COUNT(*) FROM plugin_states WHERE id = 'event-transaction-probe'"));
        self::assertSame('draft', $pages->find($page->getId())?->getStatus()->value);
    }

    public function testStaleDeleteCannotEmitAnEvent(): void
    {
        $pages = $this->pages();
        $page = new Page('Stale', 'stale', 'Public body.');
        $pages->save($page);
        $stale = clone $page;
        $page->setSeo(['title' => 'Changed']);
        $pages->save($page);
        try {
            $pages->remove($stale);
            self::fail('The stale delete must be rejected.');
        } catch (\Cms89\Cms\Content\Contracts\EditConflict) {
        }
        self::assertSame([], $this->events);
        self::assertNotNull($pages->find($page->getId()));
    }

    public function testMediaCreationAndMovesIncludeImportedVideosWithoutDuplicates(): void
    {
        $media = new DoctrineMediaRepository($this->em, new RetiredVersions($this->em->getConnection()), $this->dispatcher);
        $id = str_repeat('a', 64).'.png';
        $asset = new Asset($id, str_repeat('b', 64).'.png', 'Image.png', 'image/png', 20, 10, 100);
        $media->save($asset);
        $media->save($asset);
        self::assertCount(1, $this->events);
        self::assertInstanceOf(MediaCreated::class, $this->events[0]);
        self::assertSame($id, $this->events[0]->mediaId);
        $folder = new Folder(bin2hex(random_bytes(16)), 'A collection');
        $media->saveFolder($folder);
        $asset->move($folder->getId());
        $media->save($asset);
        $asset->move($folder->getId());
        $media->save($asset);
        self::assertCount(2, $this->events);
        self::assertInstanceOf(MediaMoved::class, $this->events[1]);
        self::assertNull($this->events[1]->previousFolderId);
        self::assertSame($folder->getId(), $this->events[1]->folderId);

        $video = ExternalVideo::fromUrl('https://www.youtube.com/watch?v=M7lc1UVf-VE');
        $asset = new Asset($video->id(), null, 'External video', 'video/youtube', 0, 0, 0, sourceUrl: $video->sourceUrl);
        self::assertTrue($media->addIfAbsent($asset));
        $existing = $media->find($asset->getId());
        self::assertNotNull($existing);
        self::assertFalse($media->addIfAbsent($asset));
        self::assertTrue($this->em->contains($existing));
        self::assertCount(3, $this->events);
        self::assertSame('video/youtube', $this->events[2]->mimeType);
    }

    #[DataProvider('mediaListenerFailures')]
    public function testFailedMediaCreationListenersCannotReturnOrCacheAGhostItem(bool $uniqueFailure): void
    {
        $media = new DoctrineMediaRepository($this->em, new RetiredVersions($this->em->getConnection()), $this->dispatcher);
        $asset = new Asset(str_repeat('c', 64).'.png', str_repeat('d', 64).'.png', 'Rejected.png', 'image/png', 20, 10, 100);
        $probe = ['id' => 'listener-probe', 'version' => 1, 'enabled' => 0, 'settings' => '[]'];
        $this->em->getConnection()->insert('plugin_states', $probe);
        $loaded = null;
        $this->dispatcher->addListener(MediaCreated::class, function (MediaCreated $event) use ($media, $uniqueFailure, $probe, &$loaded): void {
            $loaded = $media->find($event->mediaId);
            self::assertNotNull($loaded);
            if ($uniqueFailure) {
                $this->em->getConnection()->insert('plugin_states', $probe);
            }

            throw new \RuntimeException('Media listener failed.');
        });
        $error = null;
        try {
            $media->addIfAbsent($asset);
        } catch (\Throwable $caught) {
            $error = $caught;
        }
        self::assertInstanceOf($uniqueFailure ? UniqueConstraintViolationException::class : \RuntimeException::class, $error);
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM media_assets'));
        self::assertNull($media->find($asset->getId()));
        self::assertNotNull($loaded);
        self::assertFalse($this->em->contains($loaded));
    }

    public static function mediaListenerFailures(): iterable
    {
        yield 'runtime exception after loading inserted asset' => [false];
        yield 'unrelated unique violation after loading inserted asset' => [true];
    }

    public function testAccountEventsCoverRegistrationEditsVerificationAndPasswordResetWithoutSecrets(): void
    {
        $users = new DoctrineUserRepository($this->em, $this->dispatcher);
        $tokens = new DoctrineAccountTokenRepository($this->em, $this->dispatcher);
        $user = new User('private@example.test', 'private-original-hash', 'user', 'A writer', false, 'event-writer');
        $users->save($user);
        $users->save($user);
        self::assertCount(1, $this->events);
        self::assertInstanceOf(UserRegistered::class, $this->events[0]);
        self::assertSame('event-writer', $this->events[0]->username);
        $user->setDisplayName('New public name');
        $users->save($user);
        self::assertSame(['displayName'], $this->events[1]->changedFields);

        $id = bin2hex(random_bytes(16));
        $hash = str_repeat('a', 64);
        $tokens->issue(new AccountToken($id, $hash, $user, 'verify', new \DateTimeImmutable('+1 hour')));
        self::assertTrue($tokens->consume($id, $hash, 'verify', new \DateTimeImmutable(), static fn (User $account) => $account->verifyEmail()));
        self::assertInstanceOf(UserUpdated::class, $this->events[2]);
        self::assertSame(['emailVerified'], $this->events[2]->changedFields);
        self::assertInstanceOf(UserVerified::class, $this->events[3]);
        self::assertSame($user->getVersion(), $this->events[3]->version);
        self::assertFalse($tokens->consume($id, $hash, 'verify', new \DateTimeImmutable(), static fn (User $account) => $account->verifyEmail()));
        self::assertCount(4, $this->events);

        $id = bin2hex(random_bytes(16));
        $tokens->issue(new AccountToken($id, $hash, $user, 'reset', new \DateTimeImmutable('+1 hour')));
        self::assertTrue($tokens->consume($id, $hash, 'reset', new \DateTimeImmutable(), static fn (User $account) => $account->changePassword('private-replacement-hash')));
        self::assertCount(5, $this->events);
        self::assertSame(['password'], $this->events[4]->changedFields);
        $serialized = json_encode($this->events, JSON_THROW_ON_ERROR);
        foreach (['private@example.test', 'private-original-hash', 'private-replacement-hash'] as $secret) {
            self::assertStringNotContainsString($secret, $serialized);
        }
    }
}
