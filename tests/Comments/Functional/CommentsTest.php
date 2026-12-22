<?php

declare(strict_types=1);

namespace App\Tests\Comments\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\CommentQueries;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Identity\Application\ManageUsers;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;

#[Group('database')]
final class CommentsTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $postId;
    private string $visitorId;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('admin@example.test', 'test-password-123', 'admin');
        $users->create('editor@example.test', 'test-password-123', 'editor');
        $this->visitorId = $users->create('visitor@example.test', 'test-password-123', 'user', 'A reader', 'visitor-reader')->id;
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A commentable story', 'comment-story', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'The published story.']]],
            ],
        ]);
        $posts->publish($post->id, $post->version);
        $this->postId = $post->id;
    }

    private function submit(string $body = 'A thoughtful response.'): void
    {
        $this->browser->request('GET', '/blog/comment-story');
        $this->browser->submitForm('Submit comment', ['comment[body]' => $body]);
    }

    private function pending(): array
    {
        return self::getContainer()->get(CommentQueries::class)->moderation('pending')->items;
    }

    private function comment(string $body, bool $approved = false): string
    {
        $comment = (self::getContainer()->get(SubmitComment::class))($this->postId, $this->visitorId, 'Reader', $body);
        if ($approved) {
            (self::getContainer()->get(ModerateComment::class))($comment->id, $comment->version, 'approve');
        }

        return $comment->id;
    }

    private function moderationForm(string $id, string $action, string $status = 'pending'): Crawler
    {
        $crawler = $this->browser->request('GET', '/admin/comments?status='.$status);
        self::assertResponseIsSuccessful();

        return $crawler->filter('form[action="/admin/comments/'.$id.'/'.$action.'"]');
    }

    public function testSignedInRegularUsersSubmitToPendingAndAdminApprovalPublishesOnlyEscapedPublicFields(): void
    {
        $this->browser->request('GET', '/blog/comment-story');
        self::assertSelectorNotExists('form[name="comment"]');
        self::assertSelectorExists('#comments a[href^="/login?"]');
        $this->login('visitor@example.test');
        $this->submit("<script>alert(1)</script>\nSecond line.");
        self::assertResponseRedirects('/blog/comment-story#comments', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('#comments [role="status"]', 'waiting for administrator approval');
        self::assertSelectorCount(0, '.public-comment');
        $pending = $this->pending();
        self::assertCount(1, $pending);
        self::assertSame($this->visitorId, $pending[0]->authorId);
        self::assertSame('visitor-reader', $pending[0]->authorName);
        $this->browser->restart();
        $this->browser->request('GET', '/blog/comment-story');
        self::assertSelectorTextNotContains('#comments', 'Second line.');
        $this->login('admin@example.test');
        $form = $this->moderationForm($pending[0]->id, 'approve')->form();
        self::assertSelectorExists('.sidebar a[href="/admin/comments"][aria-current="page"]');
        $this->browser->submit($form);
        self::assertResponseRedirects('/admin/comments?status=pending', 303);
        $this->browser->restart();
        $this->browser->request('GET', '/blog/comment-story');
        self::assertSelectorCount(1, '.public-comment');
        self::assertSelectorTextContains('.public-comment .comment-byline', 'visitor-reader');
        self::assertSelectorTextContains('.public-comment .comment-body', '<script>alert(1)</script>');
        self::assertSelectorNotExists('#comments script');
        self::assertSelectorTextNotContains('#comments', 'visitor@example.test');
        self::assertSelectorNotExists('script[src^="/editor/"], script[src^="/bundles/cms89cms/cms.js"]');
    }

    public function testAnonymousAndEditorialAccountsCannotBypassModerationPermissions(): void
    {
        $id = $this->comment('Awaiting review.');
        $this->browser->request('POST', '/blog/comment-story/comments', [
            'comment' => ['authorName' => 'Anonymous', 'body' => 'Do not save', '_token' => 'bad'],
        ]);
        self::assertResponseRedirects('http://localhost/login');
        foreach (['visitor@example.test', 'editor@example.test'] as $email) {
            $this->browser->restart();
            $this->login($email);
            $this->browser->request('GET', '/admin/comments');
            self::assertResponseStatusCodeSame(403);
            $this->browser->request('POST', '/admin/comments/'.$id.'/approve', [
                'moderation' => ['version' => '1', '_token' => 'bad'],
            ]);
            self::assertResponseStatusCodeSame(403);
        }
        self::assertCount(1, $this->pending());
    }

    public function testInvalidCommentFormsPreserveWritingAndCannotForgeTheAuthor(): void
    {
        $this->login('visitor@example.test');
        $this->browser->request('GET', '/blog/comment-story');
        $this->browser->request('POST', '/blog/comment-story/comments', [
            'comment' => ['authorName' => 'Reader', 'body' => 'Keep this text.', '_token' => 'invalid'],
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertInputValueSame('comment[authorName]', 'visitor-reader');
        self::assertSelectorExists('input[name="comment[authorName]"][disabled][readonly]');
        self::assertSelectorTextContains('textarea[name="comment[body]"]', 'Keep this text.');
        self::assertSelectorTextContains('#comments [role="alert"]', 'could not be submitted');
        self::assertCount(0, $this->pending());
        $crawler = $this->browser->request('GET', '/blog/comment-story');
        $token = $crawler->filter('input[name="comment[_token]"]')->attr('value');
        $this->browser->request('POST', '/blog/comment-story/comments', [
            'comment' => ['authorName' => 'Reader', 'body' => 'Forged author.', '_token' => $token, 'authorId' => str_repeat('f', 32)],
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertCount(0, $this->pending());
        $this->submit(body: '');
        self::assertResponseStatusCodeSame(422);
        self::assertCount(0, $this->pending());
        $crawler = $this->browser->request('GET', '/blog/comment-story');
        $form = $crawler->selectButton('Submit comment')->form();
        $this->browser->request('POST', '/blog/comment-story/comments', [
            'comment' => ['authorName' => 'Reader', 'body' => str_repeat('x', 5001), '_token' => $form['comment[_token]']->getValue()],
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertCount(0, $this->pending());
    }

    public function testTheAccountUsernameOverridesTamperedCommentNames(): void
    {
        $this->login('visitor@example.test');
        $crawler = $this->browser->request('GET', '/blog/comment-story');
        self::assertInputValueSame('comment[authorName]', 'visitor-reader');
        self::assertSelectorExists('input[name="comment[authorName]"][disabled][readonly]');
        $this->browser->request('POST', '/blog/comment-story/comments', [
            'comment' => [
                'authorName' => 'Administrator', 'body' => 'My identity comes from my account.',
                '_token' => $crawler->filter('input[name="comment[_token]"]')->attr('value'),
            ],
        ]);
        self::assertResponseRedirects('/blog/comment-story#comments', 303);
        $comment = $this->pending()[0];
        self::assertSame($this->visitorId, $comment->authorId);
        self::assertSame('visitor-reader', $comment->authorName);
        self::assertSame('My identity comes from my account.', $comment->body);
    }

    public function testExistingCommentsFollowUsernameChangesAndCannotBeClaimedByAnotherAccount(): void
    {
        $this->comment('An older approved comment.', true);
        $users = self::getContainer()->get(ManageUsers::class);
        $visitor = $users->get($this->visitorId);
        $users->update($visitor->id, $visitor->email, $visitor->role, true, null, 'admin@example.test', $visitor->version, username: 'renamed-reader');
        $other = $users->create('other@example.test', 'test-password-123', 'user', 'Another reader', 'visitor-reader');
        $comment = (self::getContainer()->get(SubmitComment::class))($this->postId, $other->id, 'visitor-reader', 'A different account.');
        (self::getContainer()->get(ModerateComment::class))($comment->id, $comment->version, 'approve');

        $this->browser->request('GET', '/blog/comment-story');
        self::assertSelectorTextContains('#comments', 'renamed-reader');
        $items = self::getContainer()->get(CommentQueries::class)->approved($this->postId)->items;
        self::assertSame('renamed-reader', array_values(array_filter($items, fn ($item) => $item->authorId === $this->visitorId))[0]->authorName);
        self::assertSame('visitor-reader', array_values(array_filter($items, fn ($item) => $item->authorId === $other->id))[0]->authorName);
        self::assertSelectorTextNotContains('#comments', 'visitor@example.test');
        self::assertSelectorTextNotContains('#comments', 'other@example.test');
        $moderated = self::getContainer()->get(CommentQueries::class)->moderation('approved')->items;
        self::assertSame('renamed-reader', array_values(array_filter($moderated, fn ($item) => $item->authorId === $this->visitorId))[0]->authorName);
    }

    public function testRejectedCommentKeepsPublishedTopicsWhileDraftTopicChangesStayPrivate(): void
    {
        $taxonomy = self::getContainer()->get(ManageTaxonomy::class);
        $category = $taxonomy->save(null, 'category', 'Published category', 'published-category');
        $tag = $taxonomy->save(null, 'tag', 'Published tag', 'published-tag');
        $draftCategory = $taxonomy->save(null, 'category', 'Private draft category', 'private-draft-category');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->get($this->postId);
        $post = $posts->save($post->id, $post->version, $post->title, $post->slug, $post->document, taxonomyIds: [$category->id, $tag->id]);
        $post = $posts->publish($post->id, $post->version);
        $posts->save($post->id, $post->version, $post->title, $post->slug, $post->document, taxonomyIds: [$draftCategory->id]);

        $this->login('visitor@example.test');
        $this->browser->request('POST', '/blog/comment-story/comments', [
            'comment' => ['authorName' => 'Reader', 'body' => 'Keep this text.', '_token' => 'invalid'],
        ]);

        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.post-topics', 'Published category');
        self::assertSelectorTextContains('.post-topics', 'Published tag');
        self::assertSelectorTextNotContains('.post-topics', 'Private draft category');
        self::assertSelectorTextContains('textarea[name="comment[body]"]', 'Keep this text.');
        self::assertCount(0, $this->pending());
    }

    public function testModerationCanUnapproveSpamTrashAndRestoreWithoutAccidentallyPublishing(): void
    {
        $id = $this->comment('A moderated response.');
        $this->login('admin@example.test');
        foreach ([
            ['pending', 'approve', 'approved'],
            ['approved', 'unapprove', 'pending'],
            ['pending', 'spam', 'spam'],
            ['spam', 'restore', 'pending'],
            ['pending', 'approve', 'approved'],
            ['approved', 'trash', 'trash'],
            ['trash', 'restore', 'pending'],
        ] as [$before, $action, $after]) {
            $this->browser->submit($this->moderationForm($id, $action, $before)->form());
            self::assertResponseRedirects('/admin/comments?status='.$before, 303);
            $this->browser->request('GET', '/blog/comment-story');
            self::assertSelectorCount('approved' === $after ? 1 : 0, '.public-comment');
        }
        self::assertCount(1, $this->pending());
    }

    public function testStaleModerationAndInvalidCsrfCannotOverwriteAnotherReview(): void
    {
        $id = $this->comment('Review once.');
        $this->login('admin@example.test');
        $old = $this->moderationForm($id, 'approve')->form();
        (self::getContainer()->get(ModerateComment::class))($id, 1, 'spam');
        $this->browser->submit($old);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('[role="alert"]', 'changed');
        self::assertSame('spam', self::getContainer()->get(CommentQueries::class)->moderation('spam')->items[0]->status);
        $this->browser->request('POST', '/admin/comments/'.$id.'/restore', [
            'moderation' => ['version' => '2', '_token' => 'invalid'],
        ]);
        self::assertResponseStatusCodeSame(403);
        self::assertCount(0, $this->pending());
    }

    public function testPublicAndModerationPaginationAreBoundedAndPendingContentStaysPrivate(): void
    {
        for ($index = 1; $index <= 21; ++$index) {
            $this->comment('Approved response '.$index, true);
            $this->comment('Private pending response '.$index);
        }
        $this->browser->request('GET', '/blog/comment-story');
        self::assertSelectorCount(20, '.public-comment');
        self::assertSelectorExists('nav[aria-label="Comment pages"] a[href="/blog/comment-story?commentPage=2#comments"]');
        self::assertSelectorTextNotContains('#comments', 'Private pending');
        $this->browser->request('GET', '/blog/comment-story?commentPage=2');
        self::assertSelectorCount(1, '.public-comment');
        $this->browser->request('GET', '/blog/comment-story?commentPage=3');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/blog/comment-story?commentPage=0');
        self::assertResponseStatusCodeSame(404);
        $this->login('admin@example.test');
        $this->browser->request('GET', '/admin/comments');
        self::assertSelectorCount(20, '.moderation-comment');
        self::assertSelectorExists('nav[aria-label="Moderation pages"] a[href="/admin/comments?status=review&page=2"]');
        $this->browser->request('GET', '/admin/comments?status=pending&page=2');
        self::assertSelectorCount(1, '.moderation-comment');
        $this->browser->request('GET', '/admin/comments?status=unknown');
        self::assertResponseStatusCodeSame(404);
    }

    public function testSignInFromTheCommentPromptReturnsTheVisitorToThePost(): void
    {
        $crawler = $this->browser->request('GET', '/blog/comment-story');
        $this->browser->click($crawler->selectLink('Sign in to comment')->link());
        self::assertResponseIsSuccessful();
        $this->browser->submitForm('Sign in', ['_username' => 'visitor@example.test', '_password' => 'test-password-123']);
        self::assertResponseRedirects('/blog/comment-story#comments');
        $this->browser->followRedirect();
        self::assertSelectorExists('form[name="comment"]');
    }
}
