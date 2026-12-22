<?php

declare(strict_types=1);

namespace App\Tests\Comments\Application;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\DeletePost;
use Cms89\Cms\Blog\Application\EditPosts;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostMissing;
use Cms89\Cms\Blog\Domain\PostRepository;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaReferences;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrinePostReferences;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrinePostRepository;
use Cms89\Cms\Comments\Application\CommentConflict;
use Cms89\Cms\Comments\Application\CommentQueries;
use Cms89\Cms\Comments\Application\CommentReviewQueue;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Comments\Contracts\CommentReviewQueueProvider;
use Cms89\Cms\Comments\Contracts\Event\CommentModerated;
use Cms89\Cms\Comments\Contracts\Event\CommentReviewConfirmed;
use Cms89\Cms\Comments\Contracts\Event\CommentSubmitted;
use Cms89\Cms\Comments\Domain\Comment;
use Cms89\Cms\Comments\Domain\CommentStatus;
use Cms89\Cms\Comments\Infrastructure\Admin\PluginCommentReports;
use Cms89\Cms\Comments\Infrastructure\Persistence\DoctrineCommentModeration;
use Cms89\Cms\Comments\Infrastructure\Persistence\DoctrineCommentRepository;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Identity\Infrastructure\Persistence\DoctrinePublicUsernames;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Psr\Log\NullLogger;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\EventDispatcher\EventDispatcher;

final class CommentManagementTest extends KernelTestCase
{
    use CreatesDocuments;

    private string $database;
    private EntityManager $em;
    private PostRepository $posts;
    private DoctrinePostReferences $references;
    private EditPosts $editor;
    private DoctrineCommentRepository $comments;
    private SubmitComment $submit;
    private ModerateComment $moderate;
    private CommentQueries $queries;
    private EditorPost $post;
    private string $authorId;

    protected function setUp(): void
    {
        self::bootKernel();
        $database = tempnam(sys_get_temp_dir(), 'cms89-comments-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated comments database.');
        }
        $this->database = $database;
        $this->em = $this->entityManager();
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $documents = self::getContainer()->get(DocumentFormat::class);
        $this->posts = new DoctrinePostRepository($this->em, new PostMediaReferences($this->em->getConnection(), $documents));
        $this->editor = new EditPosts($this->posts, $documents);
        $this->references = new DoctrinePostReferences($this->em->getConnection());
        $this->comments = new DoctrineCommentRepository($this->em);
        $this->submit = new SubmitComment($this->comments, $this->references);
        $this->moderate = new ModerateComment($this->comments, $this->references);
        $this->queries = new CommentQueries($this->comments, $this->references, new DoctrinePublicUsernames($this->em), new CommentReviewQueue($this->comments, new PluginCommentReports([], new NullLogger())));
        $draft = $this->editor->save(bin2hex(random_bytes(16)), 0, 'Live story', 'live-story', $this->document('Live body.'));
        $this->post = $this->editor->publish($draft->id, $draft->version);
        $this->authorId = bin2hex(random_bytes(16));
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

    private function entityManager(): EntityManager
    {
        return new EntityManager(
            TestDatabase::isolatedSqlite($this->database),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
    }

    public function testSubmissionsStorePlainTextAndThePublicNameButAlwaysStartPending(): void
    {
        $comment = ($this->submit)($this->post->id, $this->authorId, '  Reader  ', '  <script>Literal words</script>  ');
        self::assertSame('pending', $comment->status);
        self::assertSame(1, $comment->version);
        self::assertSame($this->authorId, $comment->authorId);
        self::assertSame('Reader', $comment->authorName);
        self::assertSame('<script>Literal words</script>', $comment->body);
        self::assertSame('Live story', $comment->postTitle);
        self::assertSame('live-story', $comment->postSlug);
        self::assertSame([], $this->queries->approved($this->post->id)->items);
        self::assertSame(0, $this->queries->approved($this->post->id)->total);
        $this->em->clear();
        self::assertSame($comment->id, $this->queries->moderation()->items[0]->id);
        self::assertSame(['pending' => 1, 'approved' => 0, 'spam' => 0, 'trash' => 0, 'all' => 1, 'review' => 1], $this->queries->counts());
    }

    public function testReviewQueueCombinesPendingAndExtensionReportsWithoutDuplicatesOrHiddenStates(): void
    {
        $pending = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Pending with two review reasons.');
        $reported = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Published with an extension concern.');
        ($this->moderate)($reported->id, $reported->version, 'approve');
        $spam = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Already spam.');
        ($this->moderate)($spam->id, $spam->version, 'spam');
        $trash = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Already trashed.');
        ($this->moderate)($trash->id, $trash->version, 'trash');
        $ordinary = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Published without a concern.');
        ($this->moderate)($ordinary->id, $ordinary->version, 'approve');
        $provider = $this->createStub(CommentReviewQueueProvider::class);
        $provider->method('commentIds')->willReturn([$pending->id, $reported->id, $reported->id, $spam->id, $trash->id, str_repeat('0', 32)]);
        $queue = new CommentReviewQueue($this->comments, new PluginCommentReports([$provider, $provider], new NullLogger()));
        self::assertSame(2, $queue->count());
        $first = $queue->page(0, 1);
        $second = $queue->page(1, 1);
        self::assertCount(1, $first);
        self::assertCount(1, $second);
        self::assertEqualsCanonicalizing([$pending->id, $reported->id], [$first[0]->getId(), $second[0]->getId()]);
        self::assertSame([], $queue->page(2, 1));
        self::assertSame(1, $this->queries->counts()['pending']);
    }

    public function testReviewQueueKeepsPendingApprovalWhenAnExtensionFails(): void
    {
        $pending = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Still needs approval.');
        $broken = $this->createStub(CommentReviewQueueProvider::class);
        $broken->method('commentIds')->willThrowException(new \RuntimeException('Private provider diagnostics.'));
        $queue = new CommentReviewQueue($this->comments, new PluginCommentReports([$broken], new NullLogger()));
        self::assertSame(1, $queue->count());
        self::assertSame($pending->id, $queue->page(0, 20)[0]->getId());
    }

    public function testReviewQueueBatchesLargeReportsAndOrdersEveryPageLikeTheCommentList(): void
    {
        $ids = [];
        for ($index = 0; $index < 502; ++$index) {
            $comment = new Comment($this->post->id, $this->authorId, 'Reader', 'A reported comment '.$index.'.');
            $comment->moderate('approve');
            $this->em->persist($comment);
            $ids[] = $comment->getId();
        }
        $this->em->flush();
        $this->em->clear();
        ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Pending approval.');
        $provider = $this->createStub(CommentReviewQueueProvider::class);
        $provider->method('commentIds')->willReturn($ids);
        $queue = new CommentReviewQueue($this->comments, new PluginCommentReports([$provider], new NullLogger()));
        self::assertSame(503, $queue->count());
        foreach ([0, 20, 500] as $offset) {
            self::assertSame(
                array_map(static fn ($comment): string => $comment->getId(), $this->comments->moderation(null, $offset, 20)),
                array_map(static fn ($comment): string => $comment->getId(), $queue->page($offset, 20)),
            );
        }
    }

    public function testModerationApprovesWithdrawsSpamsTrashesAndRestoresToPending(): void
    {
        $comment = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Thoughtful words.');
        foreach ([
            'approve' => 'approved',
            'unapprove' => 'pending',
            'spam' => 'spam',
            'trash' => 'trash',
            'restore' => 'pending',
        ] as $action => $status) {
            $before = $comment->version;
            $comment = ($this->moderate)($comment->id, $comment->version, $action);
            self::assertSame($status, $comment->status);
            self::assertGreaterThan($before, $comment->version);
            self::assertSame('approved' === $status ? 1 : 0, $this->queries->approved($this->post->id)->total);
            self::assertSame(1, $this->queries->moderation($status)->total);
        }
        $same = ($this->moderate)($comment->id, $comment->version, 'restore');
        self::assertSame($comment->version, $same->version);
        self::assertSame('pending', $same->status);
    }

    #[DataProvider('invalidCommentFields')]
    public function testSubmissionValidationCannotPersistInvalidComments(string $name, string $body, ?string $authorId = null): void
    {
        try {
            ($this->submit)($this->post->id, $authorId ?? $this->authorId, $name, $body);
            self::fail('Invalid comments must not be persisted.');
        } catch (UserFacingError) {
        }
        self::assertSame(0, $this->queries->moderation('all')->total);
    }

    public static function invalidCommentFields(): iterable
    {
        yield 'blank name' => [' ', 'Body'];
        yield 'long name' => [str_repeat('a', 81), 'Body'];
        yield 'blank body' => ['Reader', "\n \r\t"];
        yield 'long body' => ['Reader', str_repeat('x', 5001)];
        yield 'invalid author identity' => ['Reader', 'Body', 'someone'];
    }

    public function testOnlyPublishedExistingPostsAcceptComments(): void
    {
        $draft = $this->editor->save(bin2hex(random_bytes(16)), 0, 'Private draft', 'private-draft', $this->document('Private body.'));
        foreach ([$draft->id, str_repeat('f', 32)] as $id) {
            try {
                ($this->submit)($id, $this->authorId, 'Reader', 'Body');
                self::fail('Comments require a published post.');
            } catch (PostMissing) {
            }
        }
        self::assertSame(0, $this->queries->moderation('all')->total);
    }

    public function testPublicQueriesNeverUseDraftTitlesAndHideCommentsOnUnpublishedPosts(): void
    {
        $comment = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'A public comment.');
        ($this->moderate)($comment->id, $comment->version, 'approve');
        $draft = $this->editor->save($this->post->id, $this->post->version, 'Private replacement title', 'private-url', $this->document('Private body.'));
        self::assertSame('Live story', $this->queries->approved($this->post->id)->items[0]->postTitle);
        self::assertSame('live-story', $this->queries->approved($this->post->id)->items[0]->postSlug);
        self::assertSame('Private replacement title', $this->queries->moderation('approved')->items[0]->postTitle);
        $this->editor->unpublish($this->post->id, $draft->version);
        self::assertSame(0, $this->queries->approved($this->post->id)->total);
        self::assertSame([], $this->queries->approved($this->post->id)->items);
        self::assertSame(1, $this->queries->moderation('approved')->total);
    }

    public function testPublicAndModerationPaginationIsStableBoundedAndStatusFiltered(): void
    {
        for ($index = 1; $index <= 12; ++$index) {
            $comment = ($this->submit)($this->post->id, $this->authorId, 'Reader '.$index, 'Comment '.$index);
            ($this->moderate)($comment->id, $comment->version, 'approve');
        }
        ($this->submit)($this->post->id, $this->authorId, 'Pending reader', 'Not public.');
        $first = $this->queries->approved($this->post->id, 1, 5);
        $second = $this->queries->approved($this->post->id, 2, 5);
        $third = $this->queries->approved($this->post->id, 3, 5);
        self::assertSame(12, $first->total);
        self::assertCount(5, $first->items);
        self::assertCount(5, $second->items);
        self::assertCount(2, $third->items);
        self::assertCount(12, array_unique(array_column([...$first->items, ...$second->items, ...$third->items], 'id')));
        self::assertSame(array_column($first->items, 'id'), array_column($this->queries->approved($this->post->id, 1, 5)->items, 'id'));
        self::assertSame(13, $this->queries->moderation('all')->total);
        self::assertSame(1, $this->queries->moderation()->total);
        self::assertCount(5, $this->queries->moderation('approved', 1, 5)->items);
        self::assertSame([], $this->queries->approved($this->post->id, 4, 5)->items);
    }

    #[DataProvider('invalidPagination')]
    public function testCommentQueriesRejectUnboundedArguments(int $page, int $perPage): void
    {
        $this->expectException(UserFacingError::class);
        $this->queries->approved($this->post->id, $page, $perPage);
    }

    public static function invalidPagination(): iterable
    {
        yield [0, 20];
        yield [100001, 20];
        yield [1, 0];
        yield [1, 101];
    }

    public function testUnknownStatusAndUnknownModerationActionAreRejected(): void
    {
        $comment = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'A comment.');
        foreach ([
            fn () => $this->queries->moderation('mystery'),
            fn () => ($this->moderate)($comment->id, $comment->version, 'erase'),
        ] as $action) {
            try {
                $action();
                self::fail('Unknown status or action must be rejected.');
            } catch (UserFacingError) {
            }
        }
        self::assertSame('pending', $this->queries->moderation()->items[0]->status);
    }

    public function testStaleModerationCannotOverrideAReviewMadeInAnotherTab(): void
    {
        $comment = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'A comment.');
        ($this->moderate)($comment->id, $comment->version, 'approve');
        $this->expectException(CommentConflict::class);
        ($this->moderate)($comment->id, $comment->version, 'trash');
    }

    public function testOverlappingReviewsAreRejectedEvenAfterBothReadersSeeTheSameVersion(): void
    {
        $saved = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'A comment.');
        $other = $this->entityManager();
        try {
            $secondRepository = new DoctrineCommentRepository($other);
            $first = $this->comments->find($saved->id);
            $second = $secondRepository->find($saved->id);
            $first->moderate('approve');
            $second->moderate('spam');
            $this->comments->save($first);
            try {
                $secondRepository->save($second);
                self::fail('An overlapping stale review must not be persisted.');
            } catch (CommentConflict) {
            }
            $this->em->clear();
            self::assertSame(CommentStatus::Approved, $this->comments->find($saved->id)->getStatus());
        } finally {
            $other->close();
            $other->getConnection()->close();
        }
    }

    public function testSubmissionRechecksPublicationAfterAnEarlierReaderCachedThePost(): void
    {
        $other = $this->entityManager();
        try {
            $repository = new DoctrinePostRepository($other, new PostMediaReferences($other->getConnection(), self::getContainer()->get(DocumentFormat::class)));
            $post = $repository->find($this->post->id);
            $post->unpublish();
            $repository->save($post);
            try {
                ($this->submit)($this->post->id, $this->authorId, 'Reader', 'A comment.');
                self::fail('A stale cached published post must not accept comments.');
            } catch (PostMissing) {
            }
            self::assertSame(0, $this->queries->moderation('all')->total);
        } finally {
            $other->close();
            $other->getConnection()->close();
        }
    }

    public function testCommentEventsAreTransactionalVersionedAndNotRepeatedForNoOpSaves(): void
    {
        $events = new EventDispatcher();
        $submitted = [];
        $moderated = [];
        $events->addListener(CommentSubmitted::class, function (CommentSubmitted $event) use (&$submitted): void {
            self::assertTrue($this->em->getConnection()->isTransactionActive());
            self::assertSame(1, (int) $this->em->getConnection()->createQueryBuilder()->select('COUNT(*)')->from('blog_comments')
                ->where('id = :id')->setParameter('id', $event->commentId)->executeQuery()->fetchOne());
            $submitted[] = $event;
        });
        $events->addListener(CommentModerated::class, function (CommentModerated $event) use (&$moderated): void {
            self::assertTrue($this->em->getConnection()->isTransactionActive());
            $moderated[] = $event;
        });
        $repository = new DoctrineCommentRepository($this->em, $events);
        $submit = new SubmitComment($repository, $this->references);
        $moderate = new ModerateComment($repository, $this->references);
        $comment = $submit($this->post->id, $this->authorId, 'Reader', 'Review me.');
        self::assertCount(1, $submitted);
        self::assertSame($comment->id, $submitted[0]->commentId);
        self::assertSame(1, $submitted[0]->version);
        $repository->save($repository->find($comment->id));
        self::assertCount(1, $submitted);
        self::assertCount(0, $moderated);

        $approved = $moderate($comment->id, $comment->version, 'approve');
        self::assertCount(1, $moderated);
        self::assertSame('pending', $moderated[0]->previousStatus);
        self::assertSame('approved', $moderated[0]->status);
        self::assertSame($approved->version, $moderated[0]->version);
        $moderate($approved->id, $approved->version, 'approve');
        self::assertCount(1, $moderated);

        $api = new DoctrineCommentModeration($this->em->getConnection(), $events, $this->references);
        self::assertTrue($api->hold($approved->id, $approved->version));
        self::assertCount(2, $moderated);
        self::assertSame('approved', $moderated[1]->previousStatus);
        self::assertSame('pending', $moderated[1]->status);
        self::assertFalse($api->hold($approved->id, $approved->version));
        self::assertCount(2, $moderated);
        self::assertSame('pending', $api->get($approved->id)->status);
        self::assertSame($approved->version + 1, $api->get($approved->id)->version);
    }

    public function testExplicitPublishedConfirmationIsVersionedAndDistinctFromAStatusChange(): void
    {
        $comment = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'A published comment.');
        $approved = ($this->moderate)($comment->id, $comment->version, 'approve');
        $events = new EventDispatcher();
        $confirmations = [];
        $events->addListener(CommentReviewConfirmed::class, function (CommentReviewConfirmed $event) use (&$confirmations): void {
            self::assertTrue($this->em->getConnection()->isTransactionActive());
            $confirmations[] = $event;
        });
        $events->addListener(CommentModerated::class, static function (): void {
            self::fail('Keeping a published comment is a human decision without a status transition.');
        });
        $moderate = new ModerateComment(new DoctrineCommentRepository($this->em, $events), $this->references);
        $confirmed = $moderate($approved->id, $approved->version, 'confirm');
        self::assertSame('approved', $confirmed->status);
        self::assertSame($approved->body, $confirmed->body);
        self::assertGreaterThan($approved->version, $confirmed->version);
        self::assertCount(1, $confirmations);
        self::assertSame($confirmed->id, $confirmations[0]->commentId);
        self::assertSame($confirmed->version, $confirmations[0]->version);
        try {
            $moderate($approved->id, $approved->version, 'confirm');
            self::fail('A stale confirmation must not supersede another decision.');
        } catch (CommentConflict) {
        }
        self::assertCount(1, $confirmations);
    }

    public function testConfirmationFailureRollsBackTheDecisionVersionAndListenerWrites(): void
    {
        $saved = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'A published comment.');
        $approved = ($this->moderate)($saved->id, $saved->version, 'approve');
        $events = new EventDispatcher();
        $events->addListener(CommentReviewConfirmed::class, function (): void {
            $this->em->getConnection()->insert('blog_comment_settings', ['id' => 'confirmation-check', 'require_approval' => 1, 'version' => 1]);
            throw new \RuntimeException('A review extension could not save its decision.');
        });
        $moderate = new ModerateComment(new DoctrineCommentRepository($this->em, $events), $this->references);
        try {
            $moderate($approved->id, $approved->version, 'confirm');
            self::fail('A confirmation and extension changes must be atomic.');
        } catch (\RuntimeException $error) {
            self::assertSame('A review extension could not save its decision.', $error->getMessage());
        }
        $this->em->clear();
        self::assertSame($approved->version, $this->comments->find($approved->id)->getVersion());
        self::assertFalse($this->em->getConnection()->fetchOne('SELECT id FROM blog_comment_settings WHERE id = ?', ['confirmation-check']));
    }

    public function testAListenerFailureRollsBackTheCommentAndItsQueuedSideEffects(): void
    {
        $events = new EventDispatcher();
        $events->addListener(CommentSubmitted::class, function (): void {
            $this->em->getConnection()->insert('blog_comment_settings', ['id' => 'listener-check', 'require_approval' => 1, 'version' => 1]);
            throw new \RuntimeException('The durable queue could not be written.');
        });
        $submit = new SubmitComment(new DoctrineCommentRepository($this->em, $events), $this->references);
        try {
            $submit($this->post->id, $this->authorId, 'Reader', 'Must be atomic.');
            self::fail('A failed listener must roll back the submission.');
        } catch (\RuntimeException $error) {
            self::assertSame('The durable queue could not be written.', $error->getMessage());
        }
        self::assertSame(0, $this->queries->moderation('all')->total);
        self::assertFalse($this->em->getConnection()->createQueryBuilder()->select('id')->from('blog_comment_settings')
            ->where('id = :id')->setParameter('id', 'listener-check')->executeQuery()->fetchOne());
    }

    public function testDelayedAutomaticHoldsCannotOverrideAHumanDecisionEvenWithACachedEntity(): void
    {
        $saved = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'Checked asynchronously.');
        $approved = ($this->moderate)($saved->id, $saved->version, 'approve');
        $api = new DoctrineCommentModeration($this->em->getConnection(), new EventDispatcher(), $this->references);
        self::assertSame('approved', $api->get($saved->id)->status);
        $other = $this->entityManager();
        try {
            $moderate = new ModerateComment(new DoctrineCommentRepository($other), new DoctrinePostReferences($other->getConnection()));
            $moderate($saved->id, $approved->version, 'trash');
            self::assertFalse($api->hold($saved->id, $approved->version));
            self::assertSame('trash', $api->get($saved->id)->status);
            self::assertSame($approved->version + 1, $api->get($saved->id)->version);
            self::assertNull($api->get(str_repeat('0', 32)));
            self::assertFalse($api->hold(str_repeat('0', 32), 1));
        } finally {
            $other->close();
            $other->getConnection()->close();
        }
    }

    public function testDeletedPostsNeverExposeTheirCommentsAndRemainModeratableForAudit(): void
    {
        $saved = ($this->submit)($this->post->id, $this->authorId, 'Reader', 'A comment.');
        $approved = ($this->moderate)($saved->id, $saved->version, 'approve');
        (new DeletePost($this->posts))($this->post->id, $this->post->version);
        self::assertSame([], $this->queries->approved($this->post->id)->items);
        self::assertSame(0, $this->queries->approved($this->post->id)->total);
        $orphan = $this->queries->moderation('all')->items[0];
        self::assertSame('[Deleted post]', $orphan->postTitle);
        self::assertNull($orphan->postSlug);
        self::assertSame('trash', ($this->moderate)($orphan->id, $approved->version, 'trash')->status);
    }
}
