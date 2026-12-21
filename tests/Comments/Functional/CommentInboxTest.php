<?php

declare(strict_types=1);

namespace App\Tests\Comments\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\AiModeration\Domain\Assessment;
use Cms89\AiModeration\Domain\AssessmentRepository;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Comments\Contracts\CommentSnapshot;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Form;

final class CommentInboxTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $postId;
    private string $readerId;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('inbox-admin@example.test', 'test-password-123', 'admin');
        $this->readerId = $users->create('inbox-reader@example.test', 'test-password-123', 'user', 'A reader', 'inbox-reader')->id;
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'An inbox conversation', 'inbox-story', [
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

    public function testOneInboxContainsEachPendingOrReportedCommentOnceEvenWithThePluginDisabled(): void
    {
        $pending = $this->comment('A plain pending comment.');
        $pendingFlag = $this->comment('A pending flagged comment.', review: 'flagged');
        $publishedFlag = $this->comment('A published flagged comment.', 'approved', 'flagged');
        $publishedFailure = $this->comment('A published comment with a failed check.', 'approved', 'failed');
        $trash = $this->comment('An archived flag.', 'trash', 'flagged');
        $clear = $this->comment('A published comment without concerns.', 'approved');
        $this->login('inbox-admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/comments');

        self::assertResponseIsSuccessful();
        self::assertSelectorCount(4, '.moderation-comment');
        foreach ([$pending, $pendingFlag, $publishedFlag, $publishedFailure] as $id) {
            self::assertSelectorCount(1, '.moderation-comment[data-comment-id="'.$id.'"]');
        }
        foreach ([$trash, $clear] as $id) {
            self::assertSelectorNotExists('.moderation-comment[data-comment-id="'.$id.'"]');
        }
        self::assertSelectorCount(1, '.attention-menu-item');
        self::assertSelectorCount(1, '[data-attention-id="comments.review"]');
        self::assertSelectorTextContains('[data-attention-id="comments.review"] .review-count', '4');
        self::assertSelectorNotExists('[data-attention-id^="ai-moderation."]');
        self::assertSelectorTextContains('.moderation-primary-filters [aria-current="page"]', 'Needs review');
        self::assertSame('4', $crawler->filter('.moderation-primary-filters [aria-current="page"] span')->text());
        self::assertSelectorTextContains('.moderation-comment[data-comment-id="'.$pendingFlag.'"] .moderation-comment-status', 'Pending');
        self::assertSelectorTextContains('.moderation-comment[data-comment-id="'.$pendingFlag.'"] .moderation-comment-status', 'Flagged');
        self::assertSelectorTextContains('.moderation-comment[data-comment-id="'.$publishedFailure.'"] .moderation-comment-status', 'Check failed');
        self::assertSelectorExists('.moderation-comment[data-comment-id="'.$publishedFlag.'"] form[action$="/confirm"]');
        self::assertFalse(self::getContainer()->get(PluginManager::class)->isEnabled('ai-moderation'));
    }

    public function testApprovingAPendingFlaggedCommentClosesItsConcernAndRemovesItFromTheInbox(): void
    {
        $id = $this->comment('Ready for publication.', review: 'flagged');
        $this->login('inbox-admin@example.test');
        $this->browser->request('GET', '/admin/comments');
        $this->browser->submit($this->formFor($id, 'Approve'));

        self::assertResponseRedirects('/admin/comments', 303);
        self::assertSame('approved', $this->snapshot($id)->status);
        self::assertSame('dismissed', $this->assessment($id)->getState());
        self::assertSame('A concern that needs a human decision.', $this->assessment($id)->getReason());
        $this->browser->followRedirect();
        self::assertSelectorCount(0, '.moderation-comment');
        self::assertSelectorCount(0, '[data-attention-id="comments.review"]');
        self::assertSelectorTextContains('.empty-state', 'all caught up');

        $this->browser->request('GET', '/blog/inbox-story');
        self::assertSelectorCount(1, '.public-comment');
        self::assertSelectorTextContains('.public-comment', 'Ready for publication.');
    }

    public function testKeepingPublishedResolvesFlagsAndFailedChecksWithoutUnpublishing(): void
    {
        $flag = $this->comment('A flagged published comment.', 'approved', 'flagged');
        $failure = $this->comment('A published comment whose check failed.', 'approved', 'failed');
        $this->login('inbox-admin@example.test');

        foreach ([$flag, $failure] as $id) {
            $before = $this->snapshot($id);
            $reason = $this->assessment($id)->getReason();
            $this->browser->request('GET', '/admin/comments');
            $this->browser->submit($this->formFor($id, 'Keep published'));
            self::assertResponseRedirects('/admin/comments', 303);
            $after = $this->snapshot($id);
            self::assertSame('approved', $after->status);
            self::assertSame($before->version + 1, $after->version);
            self::assertSame('dismissed', $this->assessment($id)->getState());
            self::assertSame($reason, $this->assessment($id)->getReason());
        }
        $this->browser->followRedirect();
        self::assertSelectorCount(0, '.moderation-comment');
        $this->browser->request('GET', '/blog/inbox-story');
        self::assertSelectorCount(2, '.public-comment');
    }

    public function testConfirmationRequiresCsrfRejectsStaleVersionsAndPreservesTheFocusedComment(): void
    {
        $id = $this->comment('A published concern.', 'approved', 'flagged');
        $before = $this->snapshot($id);
        $this->login('inbox-admin@example.test');
        $this->browser->request('GET', '/admin/comments?status=all&id='.$id);
        $form = $this->formFor($id, 'Keep published');
        $invalid = $form->getPhpValues();
        $invalid['moderation']['_token'] = 'invalid';
        $this->browser->request('POST', '/admin/comments/'.$id.'/confirm', $invalid);
        self::assertResponseStatusCodeSame(403);
        self::assertSame($before->version, $this->snapshot($id)->version);
        self::assertSame('flagged', $this->assessment($id)->getState());

        $this->browser->submit($form);
        self::assertResponseRedirects('/admin/comments?status=all&id='.$id, 303);
        $this->browser->followRedirect();
        self::assertSelectorCount(1, '.moderation-comment[data-comment-id="'.$id.'"]');
        self::assertSelectorTextContains('.moderation-comment-status', 'Published');
        self::assertSelectorNotExists('form[action$="/confirm"]');
        self::assertSame('dismissed', $this->assessment($id)->getState());

        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(409);
        self::assertSame($before->version + 1, $this->snapshot($id)->version);
        self::assertSame('approved', $this->snapshot($id)->status);
    }

    public function testActionsPreserveTheCurrentFilterAndPageAndClampTheLastReviewPage(): void
    {
        for ($i = 1; $i <= 22; ++$i) {
            $this->comment('Pending comment '.$i.'.');
        }
        $this->login('inbox-admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/comments?status=all&page=2');
        self::assertSelectorCount(2, '.moderation-comment');
        $this->browser->submit($crawler->filter('.moderation-comment')->first()->selectButton('Trash')->form());
        self::assertResponseRedirects('/admin/comments?status=all&page=2', 303);
        $this->browser->followRedirect();
        self::assertSelectorCount(2, '.moderation-comment');

        $crawler = $this->browser->request('GET', '/admin/comments?status=review&page=2');
        self::assertSelectorCount(1, '.moderation-comment');
        $this->browser->submit($crawler->selectButton('Approve')->form());
        self::assertResponseRedirects('/admin/comments', 303);
        $this->browser->followRedirect();
        self::assertSelectorCount(20, '.moderation-comment');
        self::assertSelectorTextContains('.library-footer', '20 comments');
        self::assertSelectorNotExists('nav[aria-label="Moderation pages"]');
    }

    private function comment(string $body, string $status = 'pending', ?string $review = null): string
    {
        $comment = (self::getContainer()->get(SubmitComment::class))($this->postId, $this->readerId, 'inbox-reader', $body);
        if ('pending' !== $status) {
            $comment = (self::getContainer()->get(ModerateComment::class))(
                $comment->id, $comment->version, 'approved' === $status ? 'approve' : $status,
            );
        }
        if (null !== $review) {
            $plugin = self::getContainer()->get(PluginManager::class)->get('ai-moderation');
            $assessment = new Assessment($comment->id, $comment->version, $plugin->version, 'openai', 'gpt-4o-mini', hash('sha256', $body));
            if ('failed' === $review) {
                $assessment->fail('The provider could not complete this check.');
            } else {
                $assessment->complete(true, ['harassment'], 'A concern that needs a human decision.');
            }
            self::getContainer()->get(AssessmentRepository::class)->save($assessment);
        }

        return $comment->id;
    }

    private function snapshot(string $id): CommentSnapshot
    {
        return self::getContainer()->get(CommentModeration::class)->get($id) ?? throw new \LogicException('Fixture comment missing.');
    }

    private function assessment(string $id): Assessment
    {
        return self::getContainer()->get(AssessmentRepository::class)->find($id) ?? throw new \LogicException('Fixture assessment missing.');
    }

    private function formFor(string $id, string $label): Form
    {
        return $this->browser->getCrawler()->filter('.moderation-comment[data-comment-id="'.$id.'"]')->selectButton($label)->form();
    }
}
