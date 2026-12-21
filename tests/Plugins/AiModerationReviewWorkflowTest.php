<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\TestNetwork;
use App\Tests\Support\UsesIsolatedDatabase;
use Cms89\AiModeration\Application\ReviewComments;
use Cms89\AiModeration\Domain\Assessment;
use Cms89\AiModeration\Domain\AssessmentRepository;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class AiModerationReviewWorkflowTest extends WebTestCase
{
    use UsesIsolatedDatabase;

    private KernelBrowser $browser;
    private string $postId;
    private string $readerId;

    protected function setUp(): void
    {
        $this->useIsolatedDatabase();
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $this->createIsolatedSchema(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('review-admin@example.test', 'test-password-123', 'admin');
        $users->create('review-editor@example.test', 'test-password-123', 'editor');
        $this->readerId = $users->create('review-reader@example.test', 'test-password-123', 'user', 'A writer', 'review-writer')->id;
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A useful conversation', 'review-workflow-story', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A published article.']]],
            ],
        ]);
        $posts->publish($post->id, $post->version);
        $this->postId = $post->id;
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugin = $plugins->get('ai-moderation');
        $plugins->configure('ai-moderation', $plugin->version, $plugin->settings);
    }

    public function testReviewQueueShowsContextAndExcludesTrashedSpamAndDeletedComments(): void
    {
        $pending = $this->flag('Needs a human decision.');
        $trash = $this->flag('Already in the trash.', 'trash');
        $this->flag('Already classified as spam.', 'spam');
        $deleted = $this->flag('A deleted comment.');
        $connection = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $connection->delete('blog_comments', ['id' => $deleted]);
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.ai-review');
        self::assertSelectorTextContains('.ai-review-context', 'review-writer');
        self::assertSelectorTextContains('.ai-review-context', 'A useful conversation');
        self::assertSelectorTextContains('.ai-review-status', 'Pending approval');
        self::assertSelectorExists('.ai-review form[action$="/'.$pending.'/approve"]');
        self::assertSelectorNotExists('.ai-review[data-comment-id="'.$trash.'"]');
        self::assertSame(['Needs review 1', 'Failed checks 0', 'All checks 4'], array_map(
            static fn (string $text): string => preg_replace('/\s+/', ' ', trim($text)),
            $crawler->filter('[aria-label="AI review queues"] a')->each(static fn ($link) => $link->text()),
        ));

        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?filter=all');
        self::assertSelectorCount(4, '.ai-review');
        self::assertSelectorTextContains('.ai-review[data-comment-id="'.$trash.'"]', 'Trash');
        self::assertSelectorTextContains('.ai-review[data-comment-id="'.$deleted.'"]', 'Comment deleted');
        self::assertSelectorExists('select[name="filter"]');
    }

    #[DataProvider('decisions')]
    public function testModeratorsCanDecideDirectlyInTheQueueEvenWhenThePluginIsDisabled(string $status, string $button, string $expected): void
    {
        $id = $this->flag('A comment needing a decision.', $status);
        $this->login();
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews');
        self::assertSelectorTextContains('body', 'Automatic checks are off');
        $this->browser->submitForm($button);
        self::assertResponseRedirects('/admin/plugins/ai-moderation/reviews?filter=flagged', 303);
        self::assertSame($expected, self::getContainer()->get(CommentModeration::class)->get($id)->status);
        $assessment = self::getContainer()->get(ReviewComments::class)->find($id);
        self::assertSame('dismissed', $assessment->getState());
        self::assertSame('Potential harassment requiring human review.', $assessment->getReason());
        self::assertSame(['harassment'], $assessment->getCategories());
        $this->browser->followRedirect();
        self::assertSelectorCount(0, '.ai-review');
        self::assertSelectorTextContains('.empty-state', 'No comments need AI review.');
    }

    public static function decisions(): iterable
    {
        yield 'approve pending' => ['pending', 'Approve', 'approved'];
        yield 'hold published' => ['approved', 'Move to Pending', 'pending'];
        yield 'confirm published' => ['approved', 'Keep published', 'approved'];
        yield 'mark spam' => ['pending', 'Spam', 'spam'];
        yield 'trash published' => ['approved', 'Trash', 'trash'];
    }

    public function testActionsRejectMissingCsrfAndStaleReviewOrCommentVersions(): void
    {
        $id = $this->flag('A pending comment.');
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews');
        $old = $crawler->selectButton('Approve')->form();
        $data = $old->getPhpValues();
        $data['review_action']['_token'] = 'invalid';
        $this->browser->request('POST', '/admin/plugins/ai-moderation/reviews/'.$id.'/approve', $data);
        self::assertResponseStatusCodeSame(403);
        self::assertSame('pending', self::getContainer()->get(CommentModeration::class)->get($id)->status);

        self::getContainer()->get(ReviewComments::class)->dismiss($id);
        $this->browser->submit($old);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('pending', self::getContainer()->get(CommentModeration::class)->get($id)->status);

        $crawler = $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?id='.$id.'&filter=all');
        $staleComment = $crawler->selectButton('Approve')->form();
        $snapshot = self::getContainer()->get(CommentModeration::class)->get($id);
        (self::getContainer()->get(ModerateComment::class))($id, $snapshot->version, 'spam');
        $this->browser->submit($staleComment);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('spam', self::getContainer()->get(CommentModeration::class)->get($id)->status);
    }

    public function testNonAdministratorsCannotModerateThroughPluginActions(): void
    {
        $id = $this->flag('Private pending comment.');
        foreach (['editor', 'reader'] as $role) {
            $this->browser->restart();
            $this->login($role);
            $this->browser->request('POST', '/admin/plugins/ai-moderation/reviews/'.$id.'/approve');
            self::assertResponseStatusCodeSame(403);
        }
        self::assertSame('pending', self::getContainer()->get(CommentModeration::class)->get($id)->status);
        self::assertSame('flagged', self::getContainer()->get(ReviewComments::class)->find($id)->getState());
    }

    public function testFinishingTheLastItemOnPageTwoReturnsToTheRemainingQueue(): void
    {
        for ($i = 0; $i < 21; ++$i) {
            $this->flag('Queue item '.$i.'.');
        }
        $this->login();
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?filter=flagged&page=2');
        self::assertSelectorCount(1, '.ai-review');
        $this->browser->submitForm('Approve');
        self::assertResponseRedirects('/admin/plugins/ai-moderation/reviews?filter=flagged', 303);
        $this->browser->followRedirect();
        self::assertSelectorCount(20, '.ai-review');
        self::assertSelectorTextContains('.library-footer', '20 comments');
    }

    private function flag(string $body, string $status = 'pending'): string
    {
        $comment = (self::getContainer()->get(SubmitComment::class))($this->postId, $this->readerId, 'review-writer', $body);
        if ('pending' !== $status) {
            $comment = (self::getContainer()->get(ModerateComment::class))(
                $comment->id, $comment->version, 'approved' === $status ? 'approve' : $status,
            );
        }
        $plugin = self::getContainer()->get(PluginManager::class)->get('ai-moderation');
        $assessment = new Assessment($comment->id, $comment->version, $plugin->version, 'openai', 'gpt-4o-mini', hash('sha256', $body));
        $assessment->complete(true, ['harassment'], 'Potential harassment requiring human review.');
        self::getContainer()->get(AssessmentRepository::class)->save($assessment);

        return $comment->id;
    }

    private function login(string $role = 'admin'): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', [
            '_username' => 'review-'.$role.'@example.test', '_password' => 'test-password-123',
        ]);
        self::assertResponseRedirects();
    }
}
