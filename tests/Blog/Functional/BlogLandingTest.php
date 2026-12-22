<?php

declare(strict_types=1);

namespace App\Tests\Blog\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Application\DeletePage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class BlogLandingTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $id;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $landing = new Page('The journal', 'blog', 'An introduction to our work.', routeKey: 'blog.index');
        $landing->reviseDocument('The journal', 'blog', Document::fromArray($this->document('An introduction to our work.')));
        $landing->setDisplay(true, false);
        $landing->publish();
        self::getContainer()->get(PageRepository::class)->save($landing);
        $this->id = $landing->getId();
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
    }

    private function document(string $text, bool $feed = true): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]],
            ...($feed ? [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list', 'pageSize' => 10]]]] : []),
        ]];
    }

    private function post(string $slug): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Story '.$slug, $slug, $this->document('Published story body.', false));
        $posts->publish($post->id, $post->version);
    }

    private function configure(?string $homepage): void
    {
        $site = self::getContainer()->get(SiteConfiguration::class);
        $item = static fn (string $type, string $target, string $label): array => [
            'id' => bin2hex(random_bytes(16)), 'type' => $type, 'target' => $target, 'label' => $label, 'children' => [],
        ];
        $site->save($site->get()->version, $homepage, [
            $item('page', $this->id, 'Journal page'),
            $item('blog', 'index', 'Legacy blog link'),
        ]);
    }

    public function testTheBlogPageUsesPublishedPageContentAndTheExistingEditorWorkflow(): void
    {
        $this->post('first-story');
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'The journal');
        self::assertSelectorTextContains('.blog-introduction', 'An introduction to our work.');
        self::assertSelectorCount(1, '.blog-card');
        self::assertSelectorNotExists('script[src^="/editor/"]');

        $this->login();
        $crawler = $this->browser->request('GET', '/admin/posts');
        $crawler = $this->browser->click($crawler->selectLink('Edit blog page')->link());
        self::assertResponseIsSuccessful();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($this->id, $config['page']['id']);
        self::assertSame('/admin/posts', $config['listUrl']);
        self::assertSame('blog.index', $config['page']['routeKey']);
        $this->browser->jsonRequest('PUT', '/admin/editor/api/pages/'.$this->id, [
            'version' => $config['page']['version'], 'title' => 'Our edited journal', 'slug' => 'blog',
            'document' => $this->document('A private introduction.'), 'showTitle' => true, 'showDate' => false,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        $draft = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertTrue($draft['hasUnpublishedChanges']);
        $this->browser->request('GET', '/blog');
        self::assertSelectorTextContains('h1', 'The journal');
        self::assertSelectorTextContains('.blog-introduction', 'An introduction to our work.');
        self::assertSelectorTextNotContains('main', 'A private introduction.');

        $this->browser->jsonRequest('POST', '/admin/editor/preview', [
            'pageId' => $this->id, 'title' => 'Preview journal', 'document' => $this->document('Unsaved introduction.'),
            'showTitle' => true, 'showDate' => false,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Preview journal');
        self::assertSelectorTextContains('.blog-introduction', 'Unsaved introduction.');
        self::assertSelectorCount(1, '.blog-card');
        self::assertSelectorNotExists('.sidebar');
        self::assertSelectorNotExists('script[src^="/bundles/cms89cms/navigation.js"]');

        $this->browser->jsonRequest('POST', '/admin/editor/api/pages/'.$this->id.'/publish', [
            'version' => $draft['version'],
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog');
        self::assertSelectorTextContains('h1', 'Our edited journal');
        self::assertSelectorTextContains('.blog-introduction', 'A private introduction.');
        self::assertSelectorCount(1, '.blog-card');
    }

    public function testTheBlogCanBeTheHomepageWithCanonicalPaginationAndStablePostUrls(): void
    {
        for ($number = 1; $number <= 12; ++$number) {
            $this->post('story-'.$number);
        }
        $this->configure($this->id);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'The journal');
        self::assertSelectorTextContains('.blog-introduction', 'An introduction to our work.');
        self::assertSelectorCount(10, '.blog-card');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/"]');
        self::assertSelectorExists('a[rel="next"][href="/?page=2"]');
        self::assertSelectorCount(2, 'nav[aria-label="Main navigation"] a[href="/"][aria-current="page"]');
        $this->browser->request('GET', '/?page=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorTextContains('.blog-introduction', 'An introduction to our work.');
        self::assertSelectorExists('a[rel="prev"][href="/"]');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/?page=2"]');
        $this->browser->request('GET', '/blog?page=2');
        self::assertResponseRedirects('/?page=2', 302);
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/blog');
        self::assertResponseRedirects('/', 302);
        $this->browser->request('GET', '/blog/story-1');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Story story-1');
        $this->browser->request('GET', '/?page=3');
        self::assertResponseStatusCodeSame(404);

        $this->configure(null);
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('a[rel="next"][href="/blog?page=2"]');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/blog"]');
    }

    public function testUnpublishingTheBlogPageHidesItsContentAndMenuWithoutExposingTheDraft(): void
    {
        $this->post('independent-story');
        $this->configure($this->id);
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($this->id);
        $page = $pages->unpublish($this->id, $page->version);
        $pages->save($this->id, $page->version, 'Private blog header', 'blog', $this->document('Private landing copy.'));
        $this->browser->request('GET', '/blog');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextNotContains('body', 'Private blog header');
        self::assertSelectorTextNotContains('body', 'Private landing copy.');
        self::assertSelectorNotExists('nav[aria-label="Main navigation"] a[href="/blog"]');
        self::assertSelectorTextNotContains('nav[aria-label="Main navigation"]', 'Legacy blog link');
        $this->browser->request('GET', '/blog/independent-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Story independent-story');
    }

    public function testTheDynamicBlogPageCanHaveAnEmptyIntroductionAndHiddenGeneratedHeader(): void
    {
        $this->post('minimal-story');
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($this->id);
        $page = $pages->save($this->id, $page->version, 'Journal', 'blog', [
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => []]]],
        ], false, false);
        $pages->publish($this->id, $page->version);
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main h1, .blog-heading');
        self::assertSelectorCount(1, '.blog-card');
        self::assertSelectorTextContains('title', 'Journal');
    }

    public function testTheFeaturePageCannotBeDeleted(): void
    {
        $page = self::getContainer()->get(PageEditor::class)->get($this->id);
        $this->expectException(UserFacingError::class);
        (self::getContainer()->get(DeletePage::class))($this->id, $page->version);
    }
}
