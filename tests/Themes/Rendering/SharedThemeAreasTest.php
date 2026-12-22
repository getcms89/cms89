<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class SharedThemeAreasTest extends WebTestCase
{
    use CreatesDocuments;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
    }

    public function testOneSharedArrangementAppearsOnPagesPostsAndArchivesIncludingEitherHomepage(): void
    {
        $fixture = $this->content();
        $theme = 'evergreen';
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->saveAreas($theme, ['mainSidebar' => $this->blocks('Shared '.$theme.' content.')], $manager->state()->version);
        $this->apply($theme, ['pageLayout' => 'sidebar', 'archiveLayout' => 'sidebar', 'postLayout' => 'sidebar']);
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->saveAreas($theme, ['mainSidebar' => $this->blocks('Private sidebar draft.')], $manager->state()->version);
        foreach (['/about', '/blog/shared-story', '/blog', '/blog/category/guides', '/blog/tag/notes', '/blog/search/results?q=Shared'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(1, '[data-theme-area="mainSidebar"]');
            self::assertSelectorTextContains('[data-theme-area="mainSidebar"]', 'Shared '.$theme.' content.');
            self::assertSelectorTextContains('[data-theme-area="mainSidebar"] .sidebar-widget-title', 'Useful <things>');
            self::assertSelectorNotExists('.sidebar-widget-title things');
            self::assertSelectorTextNotContains('[data-theme-area="mainSidebar"]', 'Private sidebar draft.');
        }

        $this->homepage($fixture['page']->id);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.theme-page[data-page-layout="sidebar"]');
        self::assertSelectorTextContains('[data-theme-area="mainSidebar"]', 'Shared '.$theme.' content.');
        self::assertSelectorTextContains('.theme-content-main', 'About our site.');

        $this->homepage($fixture['blog']);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.theme-archive[data-archive-layout="sidebar"]');
        self::assertSelectorTextContains('[data-theme-area="mainSidebar"]', 'Shared '.$theme.' content.');
        self::assertSelectorTextContains('.theme-content-main', 'Shared story');
        $this->browser->request('GET', '/blog');
        self::assertResponseRedirects('/', 302);
        $this->homepage(null);
    }

    public function testLayoutVisibilityIsIndependentAndDoesNotDiscardSharedContent(): void
    {
        $this->content();
        $manager = self::getContainer()->get(ThemeManager::class);
        $blocks = $this->blocks('One reusable arrangement.');
        $manager->saveAreas('evergreen', ['mainSidebar' => $blocks], $manager->state()->version);
        $this->apply('evergreen', ['pageLayout' => 'reading', 'archiveLayout' => 'sidebar', 'postLayout' => 'sidebar']);
        $this->browser->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.theme-page[data-page-layout="reading"]');
        self::assertSelectorNotExists('[data-theme-area="mainSidebar"]');
        $this->browser->request('GET', '/blog');
        self::assertSelectorTextContains('[data-theme-area="mainSidebar"]', 'One reusable arrangement.');
        $this->browser->request('GET', '/blog/shared-story');
        self::assertSelectorTextContains('[data-theme-area="mainSidebar"]', 'One reusable arrangement.');

        $this->apply('evergreen', ['pageLayout' => 'sidebar', 'archiveLayout' => 'reading', 'postLayout' => 'reading']);
        $this->browser->request('GET', '/about');
        self::assertSelectorTextContains('[data-theme-area="mainSidebar"]', 'One reusable arrangement.');
        foreach (['/blog', '/blog/shared-story'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorNotExists('[data-theme-area="mainSidebar"]');
        }
        $manager = self::getContainer()->get(ThemeManager::class);
        self::assertEquals($blocks, $manager->state()->activeAreas['mainSidebar']);
        self::assertEquals($blocks, $manager->state()->areasById['evergreen']['mainSidebar']);
        $manager->saveAreas('evergreen', ['mainSidebar' => []], $manager->state()->version);
        $manager->activate('evergreen', $manager->state()->version);
        $this->browser->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-theme-area="mainSidebar"], .theme-content-sidebar');
        self::assertSelectorTextContains('.theme-content-main', 'About our site.');
    }

    public function testNewPageAndArchiveLayoutsKeepTheirReadingDefaultsUntilChanged(): void
    {
        $fixture = $this->content();
        $this->homepage($fixture['page']->id);
        $theme = 'evergreen';
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate($theme, $manager->state()->version);
        foreach (['/', '/about', '/blog', '/blog/category/guides', '/blog/search/results?q=Shared'] as $url) {
            $this->browser->request('GET', $url);
            if ('/about' === $url) {
                self::assertResponseRedirects('/', 302);
                continue;
            }
            self::assertResponseIsSuccessful();
            self::assertSelectorNotExists('[data-theme-area="mainSidebar"], .theme-content-sidebar');
        }
    }

    private function content(): array
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'About', 'about', $this->document('About our site.'));
        $page = $pages->publish($page->id, $page->version);
        $landing = new Page('Stories', 'blog', '', document: Document::fromArray([
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => []]]],
        ]), routeKey: 'blog.index');
        $landing->publish();
        self::getContainer()->get(PageRepository::class)->save($landing);
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $category = $terms->save(null, 'category', 'Guides', 'guides');
        $tag = $terms->save(null, 'tag', 'Notes', 'notes');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Shared story', 'shared-story', $this->document('A shared public article.'), taxonomyIds: [$category->id, $tag->id]);
        $posts->publish($post->id, $post->version);

        return ['page' => $page, 'blog' => $landing->getId()];
    }

    private function blocks(string $text): array
    {
        return [['id' => str_repeat('a', 32), 'type' => 'content.custom', 'settings' => ['title' => 'Useful <things>', 'document' => $this->document($text)]]];
    }

    private function homepage(?string $id): void
    {
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $id, []);
    }

    private function apply(string $theme, array $settings): void
    {
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->saveSettings($theme, $settings, $manager->state()->version);
        $manager->activate($theme, $manager->state()->version);
    }
}
