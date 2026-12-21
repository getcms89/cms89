<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\ConfiguresAi;
use App\Tests\Support\TestNetwork;
use App\Tests\Support\UsesIsolatedDatabase;
use Cms89\AiModeration\Application\AssessmentResult;
use Cms89\AiModeration\Application\CommentClassifier;
use Cms89\AiModeration\Application\ReviewComments;
use Cms89\AiModeration\Infrastructure\Http\DeliverCommentChecks;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\ManageCommentSettings;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;

final class AiModerationRequestTest extends WebTestCase
{
    use ConfiguresAi;
    use UsesIsolatedDatabase;

    private const KEY = 'private-request-test-provider-key';
    private const BODY = 'A promotional link unrelated to the article.';

    private KernelBrowser $browser;
    private EntityManagerInterface $em;
    private string $postId;
    private string $readerId;
    private bool $providerFails = false;
    private bool $flagged = true;
    /** @var list<array{transactionLevel: int, sessionStarted: bool, hasSession: bool, body: string}> */
    private array $calls = [];

    protected function setUp(): void
    {
        $this->useIsolatedDatabase();
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $container = self::getContainer();
        $this->em = $container->get(EntityManagerInterface::class);
        $this->createIsolatedSchema($this->em);

        $this->useAiFixtures();
        $this->configureAi('openai', 'gpt-4o-mini', self::KEY);
        $classifier = $this->createStub(CommentClassifier::class);
        $classifier->method('classify')->willReturnCallback(function ($provider, $model, $key, $rules, $body): AssessmentResult {
            $request = self::getContainer()->get(RequestStack::class)->getMainRequest();
            $hasSession = null !== $request && $request->hasSession();
            $this->calls[] = [
                'transactionLevel' => $this->em->getConnection()->getTransactionNestingLevel(),
                'hasSession' => $hasSession,
                'sessionStarted' => $hasSession && $request->getSession()->isStarted(),
                'body' => $body,
            ];
            if ($this->providerFails) {
                throw new \RuntimeException('Provider diagnostic containing '.self::KEY);
            }

            return $this->flagged
                ? new AssessmentResult(true, ['spam'], 'Unrelated promotional links.')
                : new AssessmentResult(false, [], 'No issues flagged.');
        });
        $container->set(CommentClassifier::class, $classifier);

        $users = $container->get(ManageUsers::class);
        $users->create('request-admin@example.test', 'test-password-123', 'admin');
        $this->readerId = $users->create('request-reader@example.test', 'test-password-123', 'user', 'Member', 'request-reader')->id;
        $posts = $container->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A request-time conversation', 'request-story', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A published article.']]],
            ],
        ]);
        $posts->publish($post->id, $post->version);
        $this->postId = $post->id;

        $plugins = $container->get(PluginManager::class);
        $plugin = $plugins->get('ai-moderation');
        $plugins->configure('ai-moderation', $plugin->version, [...$plugin->settings, 'processing' => 'request', 'action' => 'hold']);
        $plugins->enable('ai-moderation', $plugins->get('ai-moderation')->version);
        $container->get(ManageCommentSettings::class)->configure(false, 0);
    }

    public function testHttpSubmissionIsCheckedAndHeldWithoutAWorkerOrQueuedMessage(): void
    {
        $id = $this->submitThroughBrowser();

        self::assertSame('flagged', $this->reviews()->find($id)->getState());
        self::assertSame('pending', self::getContainer()->get(CommentModeration::class)->get($id)->status);
        self::assertCount(1, $this->calls);
        $this->assertSafeProviderCalls();
        $this->assertQueueIsEmpty();

        $this->browser->followRedirect();
        self::assertSelectorTextContains('#comments [role="status"]', 'Your comment was submitted.');
        self::assertSelectorCount(0, '.public-comment');
        self::assertCount(1, $this->calls);
    }

    public function testClearRequestCheckNeverApprovesACommentWaitingForHumanApproval(): void
    {
        $this->flagged = false;
        $settings = self::getContainer()->get(ManageCommentSettings::class);
        $settings->configure(true, $settings->get()->version);

        $id = $this->submitThroughBrowser();

        self::assertSame('clear', $this->reviews()->find($id)->getState());
        self::assertSame('pending', self::getContainer()->get(CommentModeration::class)->get($id)->status);
        self::assertCount(1, $this->calls);
        $this->assertSafeProviderCalls();
        $this->assertQueueIsEmpty();
    }

    public function testProviderFailureKeepsTheCommentSavedAndCanBeRetriedFromTheReviewScreen(): void
    {
        $this->providerFails = true;
        $id = $this->submitThroughBrowser();

        self::assertSame('approved', self::getContainer()->get(CommentModeration::class)->get($id)->status);
        self::assertSame('failed', $this->reviews()->find($id)->getState());
        self::assertStringNotContainsString(self::KEY, $this->reviews()->find($id)->getReason());
        self::assertCount(1, $this->calls);
        $this->assertSafeProviderCalls();
        $this->assertQueueIsEmpty();

        $this->browser->followRedirect();
        self::assertSelectorTextContains('#comments [role="status"]', 'Your comment was submitted.');
        self::assertSelectorCount(1, '.public-comment');
        self::assertStringNotContainsString(self::KEY, (string) $this->browser->getResponse()->getContent());
        self::assertCount(1, $this->calls, 'A later GET must not automatically retry a request-time failure.');

        $this->browser->restart();
        $this->login('admin');
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?id='.$id.'&filter=all');
        self::assertSelectorTextContains('.ai-review-state', 'Check failed');
        self::assertStringNotContainsString(self::KEY, (string) $this->browser->getResponse()->getContent());
        $this->providerFails = false;
        $this->browser->submitForm('Retry check');
        self::assertResponseRedirects();

        self::assertCount(2, $this->calls);
        self::assertSame('flagged', $this->reviews()->find($id)->getState());
        self::assertSame('pending', self::getContainer()->get(CommentModeration::class)->get($id)->status);
        $this->assertSafeProviderCalls();
        $this->assertQueueIsEmpty();
        $this->browser->followRedirect();
        self::assertSelectorTextContains('.ai-review-state', 'Flagged');
    }

    public function testBackgroundModeStillQueuesHttpSubmissionsWithoutCallingTheProvider(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugin = $plugins->get('ai-moderation');
        $plugins->configure('ai-moderation', $plugin->version, [...$plugin->settings, 'processing' => 'background']);

        $id = $this->submitThroughBrowser();

        self::assertSame([], $this->calls);
        self::assertSame('approved', self::getContainer()->get(CommentModeration::class)->get($id)->status);
        self::assertSame('queued', $this->reviews()->find($id)->getState());
        self::assertSame(1, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM messenger_messages WHERE queue_name = ?', ['ai_moderation']));
    }

    #[DataProvider('unsafeResponseBoundaries')]
    public function testResponseChecksNeverCallTheProviderForUncommittedOrRolledBackWritesOrErrorResponses(string $boundary): void
    {
        $request = Request::create('/blog/request-story/comments', 'POST');
        $stack = self::getContainer()->get(RequestStack::class);
        $stack->push($request);
        $connection = $this->em->getConnection();
        $connection->beginTransaction();
        try {
            $comment = self::getContainer()->get(SubmitComment::class)(
                $this->postId, $this->readerId, 'request-reader', self::BODY,
            );
            self::assertSame('queued', $this->reviews()->find($comment->id)->getState());
            if ('rollback' === $boundary) {
                $connection->rollBack();
                $this->em->clear();
            } elseif ('error' === $boundary) {
                $connection->commit();
            }
            $this->finish($request, status: 'error' === $boundary ? 500 : 303);
            self::assertSame([], $this->calls);
            $this->assertQueueIsEmpty();
        } finally {
            if ($connection->isTransactionActive()) {
                $connection->rollBack();
                $this->em->clear();
            }
            $stack->pop();
        }

        if ('error' === $boundary) {
            self::assertSame('queued', $this->reviews()->find($comment->id)->getState());
            self::assertSame('approved', self::getContainer()->get(CommentModeration::class)->get($comment->id)->status);
        } else {
            self::assertSame(0, (int) $connection->fetchOne('SELECT COUNT(*) FROM blog_comments'));
            self::assertSame(0, (int) $connection->fetchOne('SELECT COUNT(*) FROM plugin_ai_comment_reviews'));
        }
    }

    public static function unsafeResponseBoundaries(): iterable
    {
        yield 'outer transaction is still active' => ['uncommitted'];
        yield 'outer transaction rolled back' => ['rollback'];
        yield 'failed HTTP response' => ['error'];
    }

    public function testSubrequestsDeferToTheMainResponseAndChecksDoNotLeakToAnotherRequest(): void
    {
        $main = Request::create('/main', 'POST');
        $sub = Request::create('/fragment', 'POST');
        $stack = self::getContainer()->get(RequestStack::class);
        $stack->push($main);
        $stack->push($sub);
        try {
            $comment = self::getContainer()->get(SubmitComment::class)(
                $this->postId, $this->readerId, 'request-reader', self::BODY,
            );
            $this->finish($sub, HttpKernelInterface::SUB_REQUEST);
            self::assertSame([], $this->calls);
            self::assertSame('queued', $this->reviews()->find($comment->id)->getState());
        } finally {
            $stack->pop();
        }
        try {
            $this->finish($main);
            self::assertCount(1, $this->calls);
            self::assertSame(0, $this->calls[0]['transactionLevel']);
            self::assertSame('pending', self::getContainer()->get(CommentModeration::class)->get($comment->id)->status);
            self::assertSame('flagged', $this->reviews()->find($comment->id)->getState());
            $this->finish($main);
            self::assertCount(1, $this->calls, 'The same response must not run a check twice.');
        } finally {
            $stack->pop();
        }

        $next = Request::create('/another-page');
        $stack->push($next);
        try {
            $this->finish($next);
            self::assertCount(1, $this->calls, 'A later request must not inherit deferred checks.');
            $this->assertQueueIsEmpty();
        } finally {
            $stack->pop();
        }
    }

    private function submitThroughBrowser(): string
    {
        $this->login('reader');
        $this->browser->request('GET', '/blog/request-story');
        $this->browser->submitForm('Submit comment', ['comment[body]' => self::BODY]);
        self::assertResponseRedirects('/blog/request-story#comments', 303);
        $id = $this->em->getConnection()->fetchOne('SELECT id FROM blog_comments WHERE post_id = ?', [$this->postId]);
        self::assertIsString($id);

        return $id;
    }

    private function login(string $account): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'request-'.$account.'@example.test', '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }

    private function reviews(): ReviewComments
    {
        return self::getContainer()->get(ReviewComments::class);
    }

    private function assertQueueIsEmpty(): void
    {
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM messenger_messages'));
    }

    private function assertSafeProviderCalls(): void
    {
        foreach ($this->calls as $call) {
            self::assertSame(0, $call['transactionLevel'], 'Provider calls must run after the database transaction commits.');
            self::assertTrue($call['hasSession'], 'The HTTP submission should have an authenticated session.');
            self::assertFalse($call['sessionStarted'], 'The session lock must be released before calling the provider.');
            self::assertSame(self::BODY, $call['body']);
        }
    }

    private function finish(Request $request, int $type = HttpKernelInterface::MAIN_REQUEST, int $status = 303): void
    {
        self::getContainer()->get(DeliverCommentChecks::class)->finish(new ResponseEvent(
            self::$kernel, $request, $type, new Response(status: $status),
        ));
    }
}
