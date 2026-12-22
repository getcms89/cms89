<?php

declare(strict_types=1);

namespace App\Tests\Comments\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\CommentQueries;
use Cms89\Cms\Comments\Application\ManageCommentSettings;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Comments\Contracts\CommentReviewProvider;
use Cms89\Cms\Comments\Contracts\CommentReviewSummary;
use Cms89\Cms\Comments\Domain\Comment;
use Cms89\Cms\Comments\UI\Presentation\CommentReviews;
use Cms89\Cms\Identity\Application\ManageUsers;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class CommentPolicyTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $postId;
    private string $readerId;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('admin@example.test', 'test-password-123', 'admin');
        $users->create('editor@example.test', 'test-password-123', 'editor');
        $this->readerId = $users->create('reader@example.test', 'test-password-123', 'user', 'Member', 'reader89')->id;
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A conversation', 'policy-story', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A published story.']]],
            ],
        ]);
        $posts->publish($post->id, $post->version);
        $this->postId = $post->id;
    }

    public function testOnlyAdministratorsCanChooseImmediatePublicationAndExistingCommentsKeepTheirStatus(): void
    {
        $this->browser->request('GET', '/admin/comments/settings');
        self::assertResponseRedirects('http://localhost/login');
        foreach (['reader', 'editor'] as $account) {
            $this->browser->restart();
            $this->loginAccount($account);
            $this->browser->request('GET', '/admin/comments/settings');
            self::assertResponseStatusCodeSame(403);
        }
        $this->browser->restart();
        $this->loginAccount('admin');
        $this->browser->request('GET', '/admin/comments');
        self::assertSelectorExists('a[href="/admin/comments/settings"]');
        $this->browser->request('GET', '/admin/comments/settings');
        self::assertSelectorExists('option[value="approval"][selected]');
        $pending = (self::getContainer()->get(SubmitComment::class))($this->postId, $this->readerId, 'reader89', 'Waiting before the policy change.');
        self::assertSame('pending', $pending->status);
        // This fixture predates the policy change; it is not a second live submission.
        $em = self::getContainer()->get(EntityManagerInterface::class);
        (new \ReflectionProperty(Comment::class, 'createdAt'))->setValue($em->find(Comment::class, $pending->id), new \DateTimeImmutable('-1 minute'));
        $em->flush();
        $this->browser->submitForm('Save comment settings', ['comment_settings[requireApproval]' => 'immediate']);
        self::assertResponseRedirects('/admin/comments/settings', 303);
        self::assertSame('pending', self::getContainer()->get(CommentQueries::class)->moderation()->items[0]->status);

        $this->browser->restart();
        $this->loginAccount('reader');
        $this->browser->request('GET', '/blog/policy-story');
        self::assertSelectorTextContains('form[name="comment"]', 'Comments appear immediately');
        $this->browser->submitForm('Submit comment', ['comment[body]' => 'Visible right away.']);
        self::assertResponseRedirects('/blog/policy-story#comments', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('#comments [role="status"]', 'Your comment was submitted.');
        self::assertSelectorCount(1, '.public-comment');
        self::assertSelectorTextContains('.public-comment', 'Visible right away.');
        self::assertSelectorTextNotContains('.public-comment', 'Waiting before the policy change.');
        self::assertSame(1, self::getContainer()->get(CommentQueries::class)->counts()['pending']);
    }

    public function testSettingsRejectStaleOrInvalidRequestsAndCanRestoreApprovalForFutureComments(): void
    {
        $this->loginAccount('admin');
        $crawler = $this->browser->request('GET', '/admin/comments/settings');
        $stale = $crawler->selectButton('Save comment settings')->form();
        self::getContainer()->get(ManageCommentSettings::class)->configure(false, 0);
        $this->browser->submit($stale, ['comment_settings[requireApproval]' => 'approval']);
        self::assertResponseStatusCodeSame(409);
        self::assertFalse(self::getContainer()->get(ManageCommentSettings::class)->get()->requireApproval);
        $this->browser->request('POST', '/admin/comments/settings', ['comment_settings' => [
            'requireApproval' => 'approval', 'version' => '1', '_token' => 'invalid',
        ]]);
        self::assertResponseStatusCodeSame(422);
        self::assertFalse(self::getContainer()->get(ManageCommentSettings::class)->get()->requireApproval);
        $this->browser->request('GET', '/admin/comments/settings');
        $this->browser->submitForm('Save comment settings', ['comment_settings[requireApproval]' => 'approval']);
        self::assertResponseRedirects('/admin/comments/settings', 303);
        self::assertTrue(self::getContainer()->get(ManageCommentSettings::class)->get()->requireApproval);

        $this->browser->restart();
        $this->loginAccount('reader');
        $this->browser->request('GET', '/blog/policy-story');
        $this->browser->submitForm('Submit comment', ['comment[body]' => 'Back to approval.']);
        self::assertResponseRedirects('/blog/policy-story#comments', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('#comments [role="status"]', 'waiting for administrator approval');
        self::assertSelectorCount(0, '.public-comment');
    }

    public function testInstalledReviewProvidersAddEscapedBadgesWithoutChangingPublicationStatus(): void
    {
        $comment = (self::getContainer()->get(SubmitComment::class))($this->postId, $this->readerId, 'reader89', 'A comment for review.');
        $provider = new class implements CommentReviewProvider {
            public function summaries(array $commentIds): array
            {
                return array_fill_keys($commentIds, new CommentReviewSummary('Example reviewer', 'flagged', '<script>Literal explanation</script>', '/admin/comments/settings'));
            }
        };
        self::getContainer()->set(CommentReviews::class, new CommentReviews([$provider]));
        $this->browser->disableReboot();
        $this->loginAccount('admin');
        $this->browser->request('GET', '/admin/comments');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.comment-review', 'Example reviewer · Flagged');
        self::assertSelectorTextContains('.comment-review', '<script>Literal explanation</script>');
        self::assertSelectorNotExists('.comment-review script');
        self::assertSelectorExists('.comment-review a[href="/admin/comments/settings"]');
        self::assertSame('pending', self::getContainer()->get(CommentQueries::class)->moderation()->items[0]->status);
        self::assertSame($comment->id, self::getContainer()->get(CommentQueries::class)->moderation()->items[0]->id);
    }

    private function loginAccount(string $account): void
    {
        $this->login($account.'@example.test');
    }
}
