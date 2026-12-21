<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\ConfiguresAi;
use App\Tests\Support\UsesIsolatedDatabase;
use Cms89\AiModeration\Application\AssessmentResult;
use Cms89\AiModeration\Application\CheckComment;
use Cms89\AiModeration\Application\CommentClassifier;
use Cms89\AiModeration\Application\ReviewComments;
use Cms89\AiModeration\Infrastructure\CommentReviewSummaries;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\ManageCommentSettings;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Messenger\MessageBusInterface;
use Symfony\Component\Messenger\Stamp\ReceivedStamp;
use Symfony\Component\Messenger\Transport\TransportInterface;

final class AiModerationQueueTest extends KernelTestCase
{
    use ConfiguresAi;
    use UsesIsolatedDatabase;

    private EntityManagerInterface $em;
    private string $postId;
    private string $readerId;
    private int $providerCalls = 0;

    protected function setUp(): void
    {
        $this->useIsolatedDatabase();
        self::bootKernel();
        $container = self::getContainer();
        $this->em = $container->get(EntityManagerInterface::class);
        $this->createIsolatedSchema($this->em);
        $this->useAiFixtures();
        $this->configureAi('openai', 'gpt-4o-mini', 'private-integration-test-key');
        $classifier = $this->createStub(CommentClassifier::class);
        $classifier->method('classify')->willReturnCallback(function ($provider, $model, $key, $rules, $body): AssessmentResult {
            ++$this->providerCalls;
            self::assertSame(0, $this->em->getConnection()->getTransactionNestingLevel());
            self::assertSame('openai', $provider);
            self::assertSame('private-integration-test-key', $key);
            self::assertSame('A promotional link unrelated to the article.', $body);

            return new AssessmentResult(true, ['spam'], 'Promotional links unrelated to the article.');
        });
        $container->set(CommentClassifier::class, $classifier);

        $plugins = $container->get(PluginManager::class);
        $plugin = $plugins->get('ai-moderation');
        $plugins->configure('ai-moderation', $plugin->version, [...$plugin->settings, 'action' => 'hold', 'processing' => 'background']);
        $plugins->enable('ai-moderation', $plugins->get('ai-moderation')->version);
        $container->get(ManageCommentSettings::class)->configure(false, 0);
        $this->readerId = $container->get(ManageUsers::class)->create(
            'queue-reader@example.test', 'test-password-123', 'user', 'Member', 'queue-reader',
        )->id;
        $posts = $container->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Queue integration story', 'queue-integration-story', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A published article.']]],
            ],
        ]);
        $posts->publish($post->id, $post->version);
        $this->postId = $post->id;
    }

    public function testSubmittedCommentTravelsThroughTheRealJsonQueueAndWorkerBusBeforeItIsHeld(): void
    {
        $container = self::getContainer();
        $comment = $container->get(SubmitComment::class)(
            $this->postId, $this->readerId, 'queue-reader', 'A promotional link unrelated to the article.',
        );
        self::assertSame('approved', $comment->status);
        self::assertSame(0, $this->providerCalls);
        $reviews = $container->get(ReviewComments::class);
        self::assertSame('queued', $reviews->find($comment->id)->getState());

        $row = $this->em->getConnection()->fetchAssociative(
            'SELECT body, headers FROM messenger_messages WHERE queue_name = ?', ['ai_moderation'],
        );
        self::assertIsArray($row);
        self::assertJson($row['body']);
        $payload = json_decode($row['body'], true, flags: JSON_THROW_ON_ERROR);
        self::assertSame(['commentId', 'generation', 'manual'], array_keys($payload));
        self::assertFalse($payload['manual']);
        self::assertSame($comment->id, $payload['commentId']);
        self::assertSame(CheckComment::class, json_decode($row['headers'], true, flags: JSON_THROW_ON_ERROR)['type']);
        self::assertStringNotContainsString('private-integration-test-key', $row['body'].$row['headers']);
        self::assertStringNotContainsString('promotional link', $row['body'].$row['headers']);

        $transport = $container->get('messenger.transport.ai_moderation');
        self::assertInstanceOf(TransportInterface::class, $transport);
        $messages = iterator_to_array($transport->get());
        self::assertCount(1, $messages);
        $envelope = array_values($messages)[0];
        self::assertInstanceOf(CheckComment::class, $envelope->getMessage());
        self::assertSame($comment->id, $envelope->getMessage()->commentId);
        $container->get(MessageBusInterface::class)->dispatch($envelope->with(new ReceivedStamp('ai_moderation')));
        $transport->ack($envelope);

        self::assertSame(1, $this->providerCalls);
        self::assertSame('pending', $container->get(CommentModeration::class)->get($comment->id)->status);
        $this->em->clear();
        $assessment = $reviews->find($comment->id);
        self::assertSame('flagged', $assessment->getState());
        self::assertSame(['spam'], $assessment->getCategories());
        self::assertSame('Promotional links unrelated to the article.', $assessment->getReason());
        $summary = $container->get(CommentReviewSummaries::class)->summaries([$comment->id])[$comment->id];
        self::assertSame('flagged', $summary->state);
        self::assertStringContainsString($comment->id, $summary->url);
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM messenger_messages'));
    }

    public function testRollingBackCommentSubmissionAlsoRollsBackItsAssessmentAndQueuedMessage(): void
    {
        $connection = $this->em->getConnection();
        $connection->beginTransaction();
        try {
            $comment = self::getContainer()->get(SubmitComment::class)(
                $this->postId, $this->readerId, 'queue-reader', 'A promotional link unrelated to the article.',
            );
            self::assertSame(1, (int) $connection->fetchOne('SELECT COUNT(*) FROM blog_comments WHERE id = ?', [$comment->id]));
            self::assertSame(1, (int) $connection->fetchOne('SELECT COUNT(*) FROM plugin_ai_comment_reviews WHERE comment_id = ?', [$comment->id]));
            self::assertSame(1, (int) $connection->fetchOne('SELECT COUNT(*) FROM messenger_messages WHERE queue_name = ?', ['ai_moderation']));
        } finally {
            $connection->rollBack();
            $this->em->clear();
        }

        self::assertSame(0, (int) $connection->fetchOne('SELECT COUNT(*) FROM blog_comments'));
        self::assertSame(0, (int) $connection->fetchOne('SELECT COUNT(*) FROM plugin_ai_comment_reviews'));
        self::assertSame(0, (int) $connection->fetchOne('SELECT COUNT(*) FROM messenger_messages'));
        self::assertSame(0, $this->providerCalls);
    }
}
