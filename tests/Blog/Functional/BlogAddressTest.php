<?php

declare(strict_types=1);

namespace App\Tests\Blog\Functional;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Application\ManageSeries;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class BlogAddressTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $blogId;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $blog = new Page('Blog', 'blog', 'Notes.', routeKey: 'blog.index');
        $blog->reviseDocument('Blog', 'blog', Document::fromArray($this->document('Notes.', true)));
        $blog->publish();
        self::getContainer()->get(PageRepository::class)->save($blog);
        $this->blogId = $blog->getId();
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('admin@example.test', 'test-password-123', 'admin');
        $users->create('reader@example.test', 'test-password-123', 'user', 'A reader', 'a-reader');

        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $category = $terms->save(null, 'category', 'News', 'news');
        $tag = $terms->save(null, 'tag', 'Notes', 'notes');
        $series = self::getContainer()->get(ManageSeries::class)->save(null, 0, 'Moving house', 'moving-house', 'A short series.');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Moving story', 'moving-story', $this->document('A story about moving.'), taxonomyIds: [$category->id, $tag->id], reading: ['seriesId' => $series['id'], 'showToc' => false]);
        $posts->publish($post->id, $post->version);
    }

    private function document(string $text, bool $feed = false): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]],
            ...($feed ? [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list', 'pageSize' => 10]]]] : []),
        ]];
    }

    private function moveBlogTo(string $slug): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($this->blogId);
        $page = $pages->save($this->blogId, $page->version, 'Journal', $slug, $this->document('Notes.', true));
        $pages->publish($this->blogId, $page->version);
    }

    private function login(string $email): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $email, '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }

    public function testRenamingTheBlogPageMovesEveryBlogAddress(): void
    {
        $this->moveBlogTo('journal');

        $this->browser->request('GET', '/journal');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main', 'Notes.');
        self::assertSelectorExists('main a[href="/journal/moving-story"]');
        self::assertSelectorExists('head link[rel="alternate"][href="http://localhost/feed.xml"]');
        self::assertSelectorExists('main a.rss-link[href="/feed.xml"]');
        self::assertSelectorExists('main button[hidden][data-copy-feed]');
        self::assertSelectorExists('script[src^="/bundles/cms89cms/rss.js"]');
        $this->browser->request('GET', '/journal/category/news/feed.xml');
        self::assertResponseIsSuccessful();
        self::assertStringContainsString('<link>http://localhost/journal/moving-story</link>', $this->browser->getResponse()->getContent());
        $this->browser->request('GET', '/blog/category/news/feed.xml');
        self::assertResponseRedirects('/journal/category/news/feed.xml', 301);
        $this->browser->request('GET', '/journal/moving-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Moving story');
        self::assertSelectorExists('a[href="/journal/category/news"]');
        foreach (['/journal/category/news', '/journal/tag/notes', '/journal/series/moving-house', '/journal/search/results?q=moving'] as $path) {
            $this->browser->request('GET', $path);
            self::assertResponseIsSuccessful($path);
            self::assertSelectorTextContains('main', 'Moving story');
        }
    }

    public function testMovingTheBlogStillAllowsPublishingRenamingAndUnpublishingPosts(): void
    {
        $prefix = str_repeat('j', 160);
        $slug = str_repeat('x', 160);
        $this->moveBlogTo($prefix);
        $posts = self::getContainer()->get(PostEditor::class);
        $draft = $posts->save(bin2hex(random_bytes(16)), 0, 'Another story', $slug, $this->document('A new story.'));
        $live = $posts->publish($draft->id, $draft->version);
        $renamed = $posts->save($live->id, $live->version, $live->title, 'renamed', $live->document);
        $live = $posts->publish($renamed->id, $renamed->version);

        $this->browser->request('GET', '/'.$prefix.'/'.$slug);
        self::assertResponseRedirects('/'.$prefix.'/renamed', 301);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('h1', 'Another story');
        self::getContainer()->get(PostEditor::class)->unpublish($live->id, $live->version);
        $this->browser->request('GET', '/'.$prefix.'/renamed');
        self::assertResponseStatusCodeSame(404);
    }

    public function testOldLinksToTheBlogAndItsPostsRedirect(): void
    {
        $this->moveBlogTo('journal');

        $this->browser->request('GET', '/blog');
        self::assertResponseRedirects('/journal', 301);
        $this->browser->request('GET', '/blog/moving-story');
        self::assertResponseRedirects('/journal/moving-story', 301);
        $this->browser->request('GET', '/blog/tag/notes');
        self::assertResponseRedirects('/journal/tag/notes', 301);
        $this->moveBlogTo('notebook');
        $this->browser->request('GET', '/journal/moving-story');
        self::assertResponseRedirects('/notebook/moving-story', 301);
        $this->browser->request('GET', '/blog/moving-story');
        self::assertResponseRedirects('/notebook/moving-story', 301);
    }

    public function testAnotherPageCanTakeTheOldAddress(): void
    {
        $this->moveBlogTo('journal');
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'About this blog', 'blog', $this->document('Who writes here.'));
        $pages->publish($page->id, $page->version);

        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main', 'Who writes here.');
        $this->browser->request('GET', '/blog/moving-story');
        self::assertResponseRedirects('/journal/moving-story', 301);
    }

    public function testAnUnpublishedBlogKeepsItsAddressUntilItIsPublishedAgain(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->unpublish($this->blogId, $pages->get($this->blogId)->version);
        // Saving a new URL is a draft change: the posts that stay online keep their address.
        $page = $pages->save($this->blogId, $page->version, 'Journal', 'journal', $this->document('Notes.', true));
        $this->browser->request('GET', '/blog/moving-story');
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog/tag/notes');
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/journal/moving-story');
        self::assertResponseStatusCodeSame(404);
        try {
            $pages->save(bin2hex(random_bytes(16)), 0, 'Another blog', 'blog', $this->document('Not here.'));
            self::fail('The posts still use /blog.');
        } catch (UserFacingError) {
        }

        $pages->publish($this->blogId, $page->version);
        $this->browser->request('GET', '/journal/moving-story');
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog/moving-story');
        self::assertResponseRedirects('/journal/moving-story', 301);
    }

    public function testTheBlogCannotMoveUnderAnotherPartOfTheSite(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        // /search/results and /oauth/token are fixed routes: they would hide posts called results or token.
        foreach (['search', 'oauth'] as $slug) {
            try {
                $pages->save($this->blogId, $pages->get($this->blogId)->version, 'Blog', $slug, $this->document('Notes.', true));
                self::fail('/'.$slug.' belongs to another part of the site.');
            } catch (UserFacingError $error) {
                self::assertSame('Another part of the site already uses /'.$slug.'. Choose another URL for the blog.', $error->getMessage());
            }
        }
        self::assertSame('blog', $pages->get($this->blogId)->slug);
        // Other pages are not affected: their own address has nothing below it.
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Search tips', 'search', $this->document('How to search.'));
        $pages->publish($page->id, $page->version);
        $this->browser->request('GET', '/search');
        self::assertSelectorTextContains('main', 'How to search.');
    }

    public function testACommentWrittenBeforeTheBlogMovedFollowsIt(): void
    {
        $this->login('reader@example.test');
        $form = $this->browser->request('GET', '/blog/moving-story')->selectButton('Submit comment')->form();
        $this->moveBlogTo('journal');

        $this->browser->submit($form, ['comment[body]' => 'Written while you moved.']);
        self::assertResponseRedirects('/journal/moving-story/comments', 308);
        $this->browser->followRedirect();
        self::assertResponseRedirects('/journal/moving-story#comments', 303);
    }

    public function testCommentsAndTheEditorUseTheNewAddress(): void
    {
        $this->moveBlogTo('journal');

        $this->login('reader@example.test');
        $this->browser->request('GET', '/journal/moving-story');
        self::assertSelectorExists('form[action="/journal/moving-story/comments#comments"]');
        $this->browser->submitForm('Submit comment', ['comment[body]' => 'Good luck with the move.']);
        self::assertResponseRedirects('/journal/moving-story#comments', 303);

        $this->browser->getCookieJar()->clear();
        $this->login('admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/editor/posts/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('/journal/', $config['publicBase']);
    }
}
