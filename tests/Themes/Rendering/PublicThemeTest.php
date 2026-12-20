<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Filesystem\Filesystem;

final class PublicThemeTest extends WebTestCase
{
    private KernelBrowser $browser;
    private array $archives = [];
    private array $themes = [];

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
    }

    protected function tearDown(): void
    {
        foreach ($this->themes as $id) {
            if (!preg_match('/^test-render-[a-f0-9]{12}$/D', $id)) {
                throw new \LogicException('Unexpected theme fixture.');
            }
            (new Filesystem())->remove(self::getContainer()->getParameter('kernel.project_dir').'/var/themes_test/'.$id);
        }
        foreach ($this->archives as $archive) {
            if (is_file($archive)) {
                unlink($archive);
            }
        }
        parent::tearDown();
    }

    public function testThemeSwitchKeepsPublishedContentSeoCommentsAndPrivateDraftsIndependent(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Our page', 'our-page', $this->document('A published page.'), showDate: false, seo: ['title' => 'Public search title']);
        $page = $pages->publish($page->id, $page->version);
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Published story', 'a-story', $this->document('Public story body.'), excerpt: 'Public summary.', seo: ['description' => 'Public description.']);
        $post = $posts->publish($post->id, $post->version);
        $draft = $posts->save($post->id, $post->version, 'PRIVATE working title', $post->slug, $this->document('PRIVATE unsaved publication.'), excerpt: 'PRIVATE summary.');
        $comment = (self::getContainer()->get(SubmitComment::class))($post->id, str_repeat('1', 32), 'Public reader', 'Approved response.');
        (self::getContainer()->get(ModerateComment::class))($comment->id, $comment->version, 'approve');
        foreach (['evergreen', 'after-hours', 'evergreen'] as $theme) {
            $manager = self::getContainer()->get(ThemeManager::class);
            $manager->activate($theme, $manager->state()->version);
            $crawler = $this->browser->request('GET', '/our-page');
            self::assertResponseIsSuccessful();
            self::assertSelectorExists('body[data-theme="'.$theme.'"]');
            self::assertSelectorTextContains('main', 'A published page.');
            self::assertSelectorTextContains('title', 'Public search title');
            self::assertSelectorNotExists('link[href*="cms.css"]');
            self::assertStringNotContainsString('&quot;', $crawler->filter('head style')->text());
            self::assertStringContainsString('evergreen' === $theme ? 'Georgia,"Times New Roman",serif' : '"Segoe UI",system-ui', $crawler->filter('head style')->text());
            $this->browser->request('GET', '/blog/a-story');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('.page-content', 'Public story body.');
            self::assertSelectorTextContains('.post-comments', 'Approved response.');
            self::assertSelectorExists('meta[name="description"][content="Public description."]');
            self::assertSelectorTextNotContains('main', 'PRIVATE');
            self::assertSame($page->version, self::getContainer()->get(PageEditor::class)->get($page->id)->version);
            self::assertEquals($draft, self::getContainer()->get(PostEditor::class)->get($post->id));
        }
    }

    public function testUploadedPagePostArchiveAndCardSlotsRenderWithCoreMetadataAndCommentForms(): void
    {
        $theme = $this->installTheme();
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Visible <title>', 'visible', $this->document('Page body.'));
        $pages->publish($page->id, $page->version);
        $landing = new Page('Stories', 'blog', '', document: Document::fromArray([
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => []]]],
        ]), routeKey: 'blog.index');
        $landing->publish();
        self::getContainer()->get(PageRepository::class)->save($landing);
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A public story', 'public-story', $this->document('A story body.'));
        $posts->publish($post->id, $post->version);
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate($theme, $manager->state()->version);
        $this->browser->request('GET', '/visible');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.custom-page', 'Visible <title>');
        self::assertSelectorNotExists('.custom-page title');
        self::assertSelectorTextContains('.custom-page', 'Page body.');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/visible"]');
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.custom-archive');
        self::assertSelectorTextContains('.custom-card', 'A public story');
        $this->browser->request('GET', '/blog/public-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.custom-post', 'A story body.');
        self::assertSelectorExists('.post-comments');
        self::assertSelectorExists('meta[property="og:type"][content="article"]');
    }

    public function testPostEditorPreviewUsesTheActivePostTemplateAndSignInUsesTheThemeLayout(): void
    {
        $theme = $this->installTheme();
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate($theme, $manager->state()->version);
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->browser->request('GET', '/login');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme="'.$theme.'"] .account-panel form.account-form');
        self::assertSelectorNotExists('link[href*="/cms.css"]');
        $this->browser->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
        $crawler = $this->browser->request('GET', '/admin/editor/posts/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->browser->jsonRequest('POST', '/admin/editor/posts/preview', ['title' => 'Draft preview', 'document' => $this->document('Unsaved body.'), 'showTitle' => true, 'showDate' => false], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.custom-post', 'Unsaved body.');
        self::assertSelectorNotExists('script[src*="account-menu.js"], .site-account-menu form');
        self::assertSelectorExists('body[data-theme="'.$theme.'"]');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
    }

    private function installTheme(): string
    {
        $id = 'test-render-'.bin2hex(random_bytes(6));
        $archive = tempnam(sys_get_temp_dir(), 'cms89-render-theme-');
        if (false === $archive) {
            throw new \RuntimeException('Cannot create theme archive.');
        }
        $this->archives[] = $archive;
        $zip = new \ZipArchive();
        $zip->open($archive, \ZipArchive::CREATE | \ZipArchive::OVERWRITE);
        $templates = [
            'page' => '<section class="custom-page"><h1>{{ page.title }}</h1>{{ slots.content }}</section>',
            'post' => '<section class="custom-post"><h1>{{ post.title }}</h1>{{ slots.content }}{{ slots.comments }}</section>',
            'archive' => '<section class="custom-archive">{{ slots.header }}{{ slots.content }}</section>',
            'post-card' => '<article class="custom-card">{{ slots.image }}{{ slots.title }}{{ slots.excerpt }}{{ slots.readMore }}</article>',
        ];
        $slots = [];
        foreach ($templates as $slot => $source) {
            $slots[$slot] = 'templates/'.$slot.'.html.twig';
            $zip->addFromString($slots[$slot], $source);
        }
        $zip->addFromString('theme.json', json_encode(['apiVersion' => 1, 'id' => $id, 'name' => 'Rendering fixture', 'version' => '1.0.0', 'description' => 'Public rendering fixture', 'author' => 'CMS89', 'styles' => ['assets/theme.css'], 'templates' => $slots], JSON_THROW_ON_ERROR));
        $zip->addFromString('assets/theme.css', 'body{--render-theme:1}');
        $zip->close();
        self::getContainer()->get(ThemeManager::class)->install($archive);
        $this->themes[] = $id;

        return $id;
    }

    private function document(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }
}
