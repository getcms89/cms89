<?php

declare(strict_types=1);

namespace App\Tests\Comments\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\CommentQueries;
use Cms89\Cms\Comments\Application\CommentView;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Identity\Application\ManageUsers;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class OwnPendingCommentsTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private EntityManagerInterface $em;
    private string $postId;
    private string $authorId;
    private string $otherId;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $this->em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($this->em);
        $users = self::getContainer()->get(ManageUsers::class);
        $this->authorId = $users->create('pending-author@example.test', 'test-password-123', 'user', 'The author', 'pending-author')->id;
        $this->otherId = $users->create('pending-other@example.test', 'test-password-123', 'user', 'Another reader', 'pending-other')->id;
        $this->postId = $this->publishedPost('own-pending-story');
    }

    public function testSubmittingAPendingCommentImmediatelyShowsItsAuthorAnEscapedPrivateCopy(): void
    {
        $this->loginAccount('author');
        $this->browser->request('GET', '/blog/own-pending-story');
        $this->browser->submitForm('Submit comment', ['comment[body]' => '<script>A private pending thought</script>']);
        self::assertResponseRedirects('/blog/own-pending-story#comments', 303);
        $this->browser->followRedirect();

        self::assertSelectorCount(1, '.pending-comment');
        self::assertSelectorTextContains('.pending-comment', '<script>A private pending thought</script>');
        self::assertSelectorNotExists('.pending-comment script');
        self::assertSelectorTextContains('.pending-comment-status', 'Awaiting approval');
        self::assertSelectorTextContains('.pending-comments', 'Only you can see these comments.');
        self::assertSelectorTextContains('#comments-heading .comment-count', '0');
        self::assertSelectorCount(0, '.public-comment');
        self::assertSelectorTextContains('.comments-empty', 'No published comments yet.');
        $this->assertPrivateDiscussion();
    }

    public function testAnonymousAndOtherAccountsCannotSeeOrRequestAnotherAuthorsPendingComments(): void
    {
        $this->submit($this->authorId, 'An author-only pending comment.');
        $this->submit($this->otherId, 'The other reader’s private comment.');
        $this->browser->request('GET', '/blog/own-pending-story?authorId='.$this->authorId);
        self::assertSelectorNotExists('.pending-comments');
        self::assertStringNotContainsString('An author-only pending comment.', (string) $this->browser->getResponse()->getContent());
        self::assertStringNotContainsString('The other reader’s private comment.', (string) $this->browser->getResponse()->getContent());

        $this->loginAccount('author');
        $this->browser->request('GET', '/blog/own-pending-story?authorId='.$this->otherId);
        self::assertSelectorCount(1, '.pending-comment');
        self::assertSelectorTextContains('.pending-comment', 'An author-only pending comment.');
        self::assertStringNotContainsString('The other reader’s private comment.', (string) $this->browser->getResponse()->getContent());
        $this->assertPrivateDiscussion();

        $this->browser->restart();
        $this->loginAccount('other');
        $this->browser->request('GET', '/blog/own-pending-story?authorId='.$this->authorId);
        self::assertSelectorCount(1, '.pending-comment');
        self::assertSelectorTextContains('.pending-comment', 'The other reader’s private comment.');
        self::assertStringNotContainsString('An author-only pending comment.', (string) $this->browser->getResponse()->getContent());
        $this->assertPrivateDiscussion();

        $this->browser->restart();
        $this->browser->request('GET', '/blog/own-pending-story');
        self::assertSelectorNotExists('.pending-comments');
        self::assertStringNotContainsString('The other reader’s private comment.', (string) $this->browser->getResponse()->getContent());
    }

    public function testAnAutomaticallyHeldCommentStaysVisibleToItsAuthorAndMovesToThePublicListAfterApproval(): void
    {
        $comment = $this->submit($this->authorId, 'An automatically held comment.');
        $comment = self::getContainer()->get(ModerateComment::class)($comment->id, $comment->version, 'approve');
        self::assertTrue(self::getContainer()->get(CommentModeration::class)->hold($comment->id, $comment->version));
        $this->em->clear();

        $this->loginAccount('author');
        $this->browser->request('GET', '/blog/own-pending-story');
        self::assertSelectorCount(1, '.pending-comment');
        self::assertSelectorTextContains('.pending-comment', 'An automatically held comment.');
        self::assertSelectorCount(0, '.public-comment');
        $this->assertPrivateDiscussion();

        $this->browser->restart();
        $this->browser->request('GET', '/blog/own-pending-story');
        self::assertSelectorNotExists('.pending-comment');
        self::assertStringNotContainsString('An automatically held comment.', (string) $this->browser->getResponse()->getContent());

        $current = self::getContainer()->get(CommentQueries::class)->one($comment->id);
        self::getContainer()->get(ModerateComment::class)($current->id, $current->version, 'approve');
        $this->loginAccount('author');
        $this->browser->request('GET', '/blog/own-pending-story');
        self::assertSelectorNotExists('.pending-comments');
        self::assertSelectorCount(1, '#comment-'.$comment->id);
        self::assertSelectorTextContains('.public-comment', 'An automatically held comment.');
        self::assertSelectorTextContains('#comments-heading .comment-count', '1');

        $this->browser->restart();
        $this->browser->request('GET', '/blog/own-pending-story');
        self::assertSelectorTextContains('.public-comment', 'An automatically held comment.');
        self::assertSelectorNotExists('.pending-comment');
    }

    public function testSpamTrashAndPendingCommentsOnAnotherPostStayOutOfThePostDiscussion(): void
    {
        $pending = $this->submit($this->authorId, 'My pending comment on this post.');
        $spam = $this->submit($this->authorId, 'My comment marked as spam.');
        $trash = $this->submit($this->authorId, 'My comment moved to trash.');
        self::getContainer()->get(ModerateComment::class)($spam->id, $spam->version, 'spam');
        self::getContainer()->get(ModerateComment::class)($trash->id, $trash->version, 'trash');
        $otherPost = $this->publishedPost('another-pending-story');
        self::getContainer()->get(SubmitComment::class)($otherPost, $this->authorId, 'pending-author', 'My pending comment on another post.');

        $this->loginAccount('author');
        $this->browser->request('GET', '/blog/own-pending-story');
        self::assertSelectorCount(1, '.pending-comment');
        self::assertSelectorExists('.pending-comment#comment-'.$pending->id);
        $body = (string) $this->browser->getResponse()->getContent();
        foreach (['My comment marked as spam.', 'My comment moved to trash.', 'My pending comment on another post.'] as $hidden) {
            self::assertStringNotContainsString($hidden, $body);
        }
    }

    public function testPrivatePendingFeedbackIsBoundedAndIndependentOfPublicCommentPagination(): void
    {
        for ($index = 0; $index < 21; ++$index) {
            $approved = $this->submit($this->otherId, 'Published conversation '.$index.'.');
            self::getContainer()->get(ModerateComment::class)($approved->id, $approved->version, 'approve');
            $pending = $this->submit($this->authorId, 'Private pending feedback '.$index.'.');
            $this->em->getConnection()->update('blog_comments', ['created_at' => sprintf('2026-11-07 12:%02d:00', $index)], ['id' => $pending->id]);
        }
        $this->em->clear();

        $this->loginAccount('author');
        $this->browser->request('GET', '/blog/own-pending-story?commentPage=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.public-comment');
        self::assertSelectorCount(20, '.pending-comment');
        self::assertSelectorTextContains('.pending-comment:first-child', 'Private pending feedback 20.');
        self::assertSelectorTextNotContains('.pending-comments', 'Private pending feedback 0.');
        self::assertSelectorTextContains('#comments-heading .comment-count', '21');
        self::assertSelectorTextContains('#pending-comments-heading .comment-count', '21');
        self::assertSelectorExists('.pending-comments a[href="/account/comments"]');
        self::assertSelectorTextContains('.comment-pagination', 'Page 2 of 2');
        $this->assertPrivateDiscussion();
        $this->browser->request('GET', '/blog/own-pending-story?commentPage=3');
        self::assertResponseStatusCodeSame(404);
    }

    public function testPendingCommentsDoNotMakeAnUnpublishedPostAccessible(): void
    {
        $privateBody = 'Private feedback '.bin2hex(random_bytes(12));
        $this->submit($this->authorId, $privateBody);
        $editor = self::getContainer()->get(PostEditor::class);
        $post = $editor->get($this->postId);
        $editor->unpublish($post->id, $post->version);

        $this->loginAccount('author');
        $this->browser->request('GET', '/blog/own-pending-story');
        self::assertResponseStatusCodeSame(404);
        self::assertSelectorNotExists('#comments, .pending-comments, .comment-body');
        self::assertStringNotContainsString($privateBody, (string) $this->browser->getResponse()->getContent());
        self::assertSame(0, self::getContainer()->get(CommentQueries::class)->pendingForAuthor($this->postId, $this->authorId)->total);
    }

    private function publishedPost(string $slug): string
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A conversation', $slug, [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A published story.']]],
            ],
        ]);
        $posts->publish($post->id, $post->version);

        return $post->id;
    }

    private function submit(string $authorId, string $body): CommentView
    {
        return self::getContainer()->get(SubmitComment::class)(
            $this->postId, $authorId, $authorId === $this->authorId ? 'pending-author' : 'pending-other', $body,
        );
    }

    private function loginAccount(string $account): void
    {
        $this->login('pending-'.$account.'@example.test');
    }

    private function assertPrivateDiscussion(): void
    {
        $response = $this->browser->getResponse();
        self::assertTrue($response->headers->hasCacheControlDirective('private'));
        self::assertTrue($response->headers->hasCacheControlDirective('no-store'));
        self::assertContains('Cookie', $response->getVary());
    }
}
