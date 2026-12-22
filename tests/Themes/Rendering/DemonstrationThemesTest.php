<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class DemonstrationThemesTest extends WebTestCase
{
    use CreatesDocuments;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
    }

    public static function themes(): iterable
    {
        yield 'After Hours' => ['after-hours', '.after-shell', [], 'footerNote'];
        yield 'Mosaic' => ['mosaic', '.mosaic-site', ['discoveryRail', 'navigationRail', 'footerAbout', 'footerExplore', 'footerNote'], 'footerNote'];
    }

    #[DataProvider('themes')]
    public function testDifferentSiteShellsShowTheirAreasByDefaultAcrossPublishedContent(string $theme, string $shell, array $areas, string $customArea): void
    {
        $fixture = $this->content();
        $this->apply($theme);
        foreach (['/guide', '/blog/discovery', '/blog', '/blog/category/guides', '/blog/tag/notes', '/blog/search/results?q=public'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(1, $shell);
            self::assertSelectorCount(1, 'main#main');
            foreach ($areas as $area) {
                self::assertSelectorCount(1, '[data-theme-area="'.$area.'"]');
            }
            self::assertSelectorTextNotContains($shell, 'PRIVATE');
            self::assertSelectorNotExists('.theme-preview-error');
        }

        $this->browser->request('GET', '/guide');
        self::assertSelectorTextContains('main', 'A published guide.');
        self::assertSelectorNotExists('main h1, main .article-header time');
        self::assertSelectorTextContains('title', 'Public page search title');
        self::assertSelectorExists('meta[name="description"][content="Public guide description."]');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/guide"]');

        $this->browser->request('GET', '/blog/discovery');
        self::assertSelectorTextContains('main', 'A public article.');
        self::assertSelectorTextContains('.post-comments', 'An approved response.');
        self::assertSelectorNotExists('main h1, main .article-header time');
        self::assertSelectorExists('meta[name="description"][content="Public story description."]');
        self::assertSelectorExists('meta[property="og:type"][content="article"]');

        $this->browser->request('GET', '/blog');
        self::assertSelectorExists('.blog-feed[data-layout="grid"][data-columns="2"]');
        self::assertSelectorTextContains('.blog-card', 'Public discovery');
        self::assertSelectorExists('.blog-card a[href="/blog/discovery"]');

        $this->homepage($fixture['page']);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main', 'A published guide.');
        foreach ($areas as $area) {
            self::assertSelectorExists('[data-theme-area="'.$area.'"]');
        }

        $this->homepage($fixture['blog']);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.blog-card', 'Public discovery');
        foreach ($areas as $area) {
            self::assertSelectorExists('[data-theme-area="'.$area.'"]');
        }
    }

    public static function includedThemes(): iterable
    {
        yield 'After Hours' => ['after-hours'];
        yield 'Evergreen' => ['evergreen'];
        yield 'Mosaic' => ['mosaic'];
    }

    #[DataProvider('includedThemes')]
    public function testEveryIncludedThemeKeepsHiddenHeadingsHidden(string $theme): void
    {
        $fixture = $this->content();
        $this->apply($theme);
        $this->browser->request('GET', '/blog/discovery');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main', 'A public article.');
        self::assertSelectorNotExists('main h1');
        $crawler = $this->browser->getCrawler();
        self::assertCount($crawler->filter('.post-comments time')->count(), $crawler->filter('main time'), 'Only comments show a date.');

        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($fixture['blog']);
        $page = $pages->save($page->id, $page->version, $page->title, $page->slug, $page->document, showTitle: false, showDate: false);
        $pages->publish($page->id, $page->version);
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main h1');
        self::assertSelectorTextContains('.blog-card', 'Public discovery');
    }

    public static function configurations(): iterable
    {
        yield 'Mosaic discovery and footer layout' => ['mosaic', ['showRail' => false, 'footerLayout' => 'stacked'], '.mosaic-site[data-mosaic-layout="navigation"][data-mosaic-footer="stacked"]', 'discoveryRail', 'footerNote'];
    }

    #[DataProvider('configurations')]
    public function testThemeControlsHideTheirOwnRegionsAndKeepTheSavedBlocks(string $theme, array $settings, string $shell, string $hidden, string $visible): void
    {
        $this->content();
        $this->apply($theme);
        $before = self::getContainer()->get(ThemeManager::class)->state()->activeAreas[$hidden];
        $this->apply($theme, $settings);
        foreach (['/guide', '/blog/discovery', '/blog'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorExists($shell);
            self::assertSelectorNotExists('[data-theme-area="'.$hidden.'"]');
            self::assertSelectorExists('[data-theme-area="'.$visible.'"]');
        }
        self::assertEquals($before, self::getContainer()->get(ThemeManager::class)->state()->activeAreas[$hidden]);
        foreach ($settings as $name => $value) {
            self::assertSame($value, self::getContainer()->get(ThemeManager::class)->state()->activeSettings[$name]);
        }
    }

    #[DataProvider('themes')]
    public function testAreaPolicyAndLiveSnapshotsApplyToSharedFooterContent(string $theme, string $shell, array $areas, string $customArea): void
    {
        $this->content();
        $this->apply($theme);
        $manager = self::getContainer()->get(ThemeManager::class);
        $version = $manager->state()->version;
        try {
            $manager->saveAreas($theme, [$customArea => [[
                'id' => str_repeat('a', 32), 'type' => 'blog.search', 'settings' => [],
            ]]], $version);
            self::fail('A custom-content-only area must reject a search block.');
        } catch (UserFacingError) {
            self::assertSame($version, $manager->state()->version);
        }

        $manager->saveAreas($theme, [$customArea => $this->blocks('Applied site note.')], $manager->state()->version);
        $manager->activate($theme, $manager->state()->version);
        $manager->saveAreas($theme, [$customArea => $this->blocks('PRIVATE replacement note.')], $manager->state()->version);
        foreach (['/guide', '/blog/discovery', '/blog'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('[data-theme-area="'.$customArea.'"]', 'Applied site note.');
            self::assertSelectorTextNotContains($shell, 'PRIVATE');
            self::assertSelectorTextContains('[data-theme-area="'.$customArea.'"] .sidebar-widget-title', 'A useful <note>');
            self::assertSelectorNotExists('[data-theme-area="'.$customArea.'"] note');
        }
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate($theme, $manager->state()->version);
        $this->browser->request('GET', '/guide');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[data-theme-area="'.$customArea.'"]', 'PRIVATE replacement note.');
    }

    private function content(): array
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'A hidden guide title', 'guide', $this->document('A published guide.'), showTitle: false, showDate: false, seo: ['title' => 'Public page search title', 'description' => 'Public guide description.']);
        $page = $pages->publish($page->id, $page->version);
        $pages->save($page->id, $page->version, 'PRIVATE guide title', 'guide', $this->document('PRIVATE page revision.'), seo: ['title' => 'PRIVATE search title']);
        $landing = new Page('The journal', 'blog', '', document: Document::fromArray([
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'grid', 'columns' => 2]]]],
        ]), routeKey: 'blog.index');
        $landing->publish();
        self::getContainer()->get(PageRepository::class)->save($landing);
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $category = $terms->save(null, 'category', 'Guides', 'guides');
        $tag = $terms->save(null, 'tag', 'Notes', 'notes');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Public discovery', 'discovery', $this->document('A public article.'), showTitle: false, showDate: false, excerpt: 'A public summary.', taxonomyIds: [$category->id, $tag->id], seo: ['description' => 'Public story description.']);
        $post = $posts->publish($post->id, $post->version);
        $posts->save($post->id, $post->version, 'PRIVATE post title', 'discovery', $this->document('PRIVATE post revision.'), excerpt: 'PRIVATE summary.');
        $comment = (self::getContainer()->get(SubmitComment::class))($post->id, str_repeat('1', 32), 'A reader', 'An approved response.');
        (self::getContainer()->get(ModerateComment::class))($comment->id, $comment->version, 'approve');

        return ['page' => $page->id, 'blog' => $landing->getId()];
    }

    private function blocks(string $text): array
    {
        return [['id' => str_repeat('b', 32), 'type' => 'content.custom', 'settings' => ['title' => 'A useful <note>', 'document' => $this->document($text)]]];
    }

    private function homepage(?string $id): void
    {
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $id, []);
    }

    private function apply(string $theme, array $settings = []): void
    {
        $manager = self::getContainer()->get(ThemeManager::class);
        if ([] !== $settings) {
            $manager->saveSettings($theme, $settings, $manager->state()->version);
        }
        $manager->activate($theme, $manager->state()->version);
    }
}
