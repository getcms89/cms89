<?php

declare(strict_types=1);

namespace App\Tests\Content\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Site\Contracts\SiteIdentity;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** What "/" shows before anyone has chosen a homepage. */
final class HomepageFallbackTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
    }

    public function testVisitorsSeeAWelcomeWithTheSiteNameWhileNoPostIsPublished(): void
    {
        $this->identity(['name' => 'Field Notes', 'tagline' => 'Letters from the allotment.']);
        $this->page('Blog', 'blog', 'blog.index');

        $this->browser->request('GET', '/');

        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('title', 'Field Notes');
        self::assertSelectorTextSame('.site-welcome h1', 'Field Notes');
        self::assertSelectorTextContains('.site-welcome', 'New writing will appear here as it’s published.');
        self::assertSelectorExists('meta[name="description"][content="Letters from the allotment."]');
        self::assertSelectorTextNotContains('main', 'check back');
        self::assertSelectorNotExists('.blog-feed');
        self::assertSelectorNotExists('.site-welcome-setup');
        self::assertSelectorNotExists('a[href="/admin/site/navigation"]');
    }

    public function testTheWelcomeSpeaksTheSiteLanguage(): void
    {
        $this->identity(['name' => 'Carnets', 'language' => 'fr']);

        $this->browser->request('GET', '/');

        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('.site-welcome-kicker', 'Bienvenue');
        self::assertSelectorTextContains('.site-welcome', 'Les nouveaux textes apparaîtront ici dès leur publication.');
    }

    public function testPublishedPostsNeedAPublishedBlogPageToReplaceTheWelcome(): void
    {
        $this->post('without-a-blog-page');

        $this->browser->request('GET', '/');

        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.site-welcome');
        self::assertSelectorNotExists('.blog-feed');
    }

    public function testAdministratorsAreAskedToChooseAHomepage(): void
    {
        $this->login();

        $crawler = $this->browser->request('GET', '/');

        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('.site-welcome-setup h1', 'Choose your homepage');
        self::assertSelectorExists('.site-welcome-setup a[href="/admin/editor/posts/new"]');
        self::assertSelectorExists('.site-welcome-setup a[href="/admin/site/settings"]');
        $this->browser->click($crawler->filter('.site-welcome-setup')->selectLink('Set your homepage')->link());
        self::assertResponseIsSuccessful();
        self::assertRouteSame('admin_site_navigation');
    }

    public function testVisitorsSeeTheLatestPostsUntilAHomepageIsChosen(): void
    {
        $this->page('The journal', 'blog', 'blog.index');
        for ($number = 1; $number <= 11; ++$number) {
            $this->post('story-'.$number);
        }

        $this->browser->request('GET', '/');

        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main h1', 'The journal');
        self::assertSelectorCount(10, '.blog-card');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/"]');
        self::assertSelectorExists('a[rel="next"][href="/?page=2"]');
        self::assertSelectorNotExists('.site-welcome');
        self::assertSelectorNotExists('.site-homepage-notice');
        $this->browser->request('GET', '/?page=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.blog-card');
        $this->browser->request('GET', '/?page=3');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/blog"]');

        $this->login();
        $crawler = $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(10, '.blog-card');
        self::assertSelectorTextContains('.site-homepage-notice', 'No homepage is chosen yet, so visitors see your latest posts here.');
        $this->browser->click($crawler->filter('.site-homepage-notice')->selectLink('Set your homepage')->link());
        self::assertRouteSame('admin_site_navigation');

        $this->homepage($this->page('About us', 'about'));
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main h1', 'About us');
        self::assertSelectorNotExists('.blog-feed');
        self::assertSelectorNotExists('.site-homepage-notice');
    }

    private function identity(array $changes): void
    {
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->saveIdentity($site->get()->version, [...SiteIdentity::defaults(), ...$changes]);
    }

    private function homepage(string $id): void
    {
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $id, []);
    }

    private function page(string $title, string $slug, ?string $routeKey = null): string
    {
        $page = new Page($title, $slug, 'Introduction to '.$title.'.', routeKey: $routeKey);
        $page->reviseDocument($title, $slug, Document::fromArray($this->document('Introduction to '.$title.'.', 'blog.index' === $routeKey)));
        $page->publish();
        self::getContainer()->get(PageRepository::class)->save($page);

        return $page->getId();
    }

    private function post(string $slug): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Story '.$slug, $slug, $this->document('Published story body.'));
        $posts->publish($post->id, $post->version);
    }

    private function document(string $text, bool $feed = false): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]],
            ...($feed ? [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list', 'pageSize' => 10]]]] : []),
        ]];
    }
}
