<?php

declare(strict_types=1);

namespace App\Tests\Search\UI;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Site\Application\NavigationTargets;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class SearchTest extends WebTestCase
{
    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
    }

    public function testSearchCombinesOnlyLiveSnapshotsAndUsesCanonicalHomepageAndTypeFilters(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Needle page <script>', 'needle-page', $this->document('A public page with 100% precision.'), showDate: false);
        $page = $pages->publish($page->id, $page->version);
        $pages->save($page->id, $page->version, 'PRIVATE revised page', 'private-url', $this->document('PRIVATE revised body'), showDate: false);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $page->id, []);
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Needle post', 'needle-post', $this->document('A public post.'), excerpt: 'A readable public summary.');
        $post = $posts->publish($post->id, $post->version);
        $posts->save($post->id, $post->version, 'PRIVATE revised post', 'private-post', $this->document('PRIVATE revised post body.'));
        $pages->save(bin2hex(random_bytes(16)), 0, 'Needle unpublished', 'unpublished', $this->document('Never published.'));

        $this->browser->request('GET', '/search/results?q=Needle');
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('X-Robots-Tag', 'noindex, follow');
        self::assertSelectorCount(2, '.site-search-result');
        self::assertSelectorTextContains('.site-search-summary', '2 results');
        self::assertSelectorExists('[data-search-type="page"] h2 a[href="/"]');
        self::assertSelectorExists('[data-search-type="post"] h2 a[href="/blog/needle-post"]');
        self::assertSelectorTextContains('[data-search-type="page"]', 'Needle page <script>');
        self::assertSelectorCount(2, '.site-search-result h2 mark');
        self::assertSelectorNotExists('.site-search-result script');
        self::assertSelectorTextNotContains('main', 'PRIVATE');
        self::assertSelectorCount(1, '.site-search-result time');
        self::assertSelectorExists('meta[name="robots"][content*="noindex"]');

        $this->browser->request('GET', '/search/results?q=Needle&type=post');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.site-search-result');
        self::assertSelectorExists('select[name="type"] option[value="post"][selected]');
        self::assertSelectorTextContains('.site-search-summary', 'Blog posts');
        $this->browser->request('GET', '/search/results?q=PRIVATE');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(0, '.site-search-result');
        self::assertSelectorTextContains('.site-search-empty', 'No results');
        $this->browser->request('GET', '/search/results?q=%25');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.site-search-result');
    }

    public function testHighlightsEscapeLiteralMatchesAndKeepOriginalSpelling(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Straße <em>', 'street', $this->document('Straße and STRASSE <em> more 100%_!'));
        $pages->publish($page->id, $page->version);
        $this->browser->request('GET', '/search/results', ['q' => 'strasse']);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('.site-search-result h2 mark', 'Straße');
        self::assertSelectorCount(2, '.site-search-result p mark');
        self::assertSelectorTextSame('.site-search-result p', 'Straße and STRASSE <em> more 100%_!');
        $this->browser->request('GET', '/search/results', ['q' => '<em>']);
        self::assertSelectorTextSame('.site-search-result h2 mark', '<em>');
        self::assertSelectorTextSame('.site-search-result p mark', '<em>');
        self::assertSelectorNotExists('.site-search-result em');
        $this->browser->request('GET', '/search/results', ['q' => '100%_!']);
        self::assertSelectorTextSame('.site-search-result p mark', '100%_!');
    }

    public function testPublicPaginationKeepsTheQueryAndScopeWithNoDuplicateResults(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $posts = self::getContainer()->get(PostEditor::class);
        for ($i = 1; $i <= 12; ++$i) {
            $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Needle page '.$i, 'needle-page-'.$i, $this->document('A public page.'));
            $pages->publish($page->id, $page->version);
        }
        for ($i = 1; $i <= 13; ++$i) {
            $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Needle post '.$i, 'needle-post-'.$i, $this->document('A public story.'));
            $posts->publish($post->id, $post->version);
        }
        $hrefs = [];
        foreach ([1, 2, 3] as $page) {
            $crawler = $this->browser->request('GET', '/search/results', ['q' => 'Needle', 'page' => $page]);
            self::assertResponseIsSuccessful();
            $hrefs = [...$hrefs, ...$crawler->filter('.site-search-result h2 a')->each(static fn ($node): string => $node->attr('href'))];
            self::assertSelectorTextContains('.site-search-summary', '25 results');
            self::assertSelectorTextContains('.site-search-pagination', 'Page '.$page.' of 3');
        }
        self::assertCount(25, $hrefs);
        self::assertCount(25, array_unique($hrefs));
        $this->browser->request('GET', '/search/results?q=Needle&type=post&page=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(3, '.site-search-result');
        self::assertSelectorExists('a[rel="prev"][href*="type=post"][href*="q=Needle"]');
        $this->browser->request('GET', '/search/results?q=Needle&page=4');
        self::assertResponseStatusCodeSame(404);
    }

    public function testSearchHasUsefulEmptyStatesAndCanBeAddedAsASharedNavigationTarget(): void
    {
        $this->browser->request('GET', '/search/results');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.site-search-empty', 'Enter a keyword to find a page or article');
        self::assertSelectorNotExists('.site-search-result');
        $this->browser->request('GET', '/search/results?q=absent&type=post');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.site-search-empty a[href*="q=absent"]');
        $target = self::getContainer()->get(NavigationTargets::class)->find('search', 'index');
        self::assertNotNull($target);
        self::assertSame('/search/results', $target->url);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, null, [['id' => str_repeat('a', 32), 'type' => 'search', 'target' => 'index', 'label' => 'Search', 'children' => []]]);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[data-site-navigation] a[href="/search/results"]');
    }

    public function testAllThemesShowSiteSearchResultsAndExistingPostSearchBlocksRemainAvailable(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Needle page', 'needle-page', $this->document('Published page body.'));
        $pages->publish($page->id, $page->version);
        $post = self::getContainer()->get(PostEditor::class)->save(bin2hex(random_bytes(16)), 0, 'Needle post', 'needle-post', $this->document('Published post body.'));
        self::getContainer()->get(PostEditor::class)->publish($post->id, $post->version);
        foreach (['after-hours', 'evergreen', 'mosaic'] as $id) {
            $themes = self::getContainer()->get(ThemeManager::class);
            $themes->activate($id, $themes->state()->version);
            $this->browser->request('GET', '/search/results?q=Needle');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('h1', 'Search the site');
            self::assertSelectorCount(2, '.site-search-result');
            self::assertSelectorNotExists('.theme-preview-error');
        }
        $themes = self::getContainer()->get(ThemeManager::class);
        $themes->saveAreas('evergreen', ['mainSidebar' => [[
            'id' => str_repeat('a', 32), 'type' => 'site.search', 'settings' => ['title' => 'Find anything', 'placeholder' => 'Search this site'],
        ]]], $themes->state()->version);
        $themes->saveSidebarAssignments('evergreen', ['archive' => 'area'], $themes->state()->version);
        $themes->activate('evergreen', $themes->state()->version);
        $this->browser->request('GET', '/search/results?q=Needle');
        self::assertSelectorExists('.site-search-widget form[action="/search/results"]');
        self::assertSelectorTextContains('.site-search-widget h3', 'Find anything');

        $themes = self::getContainer()->get(ThemeManager::class);
        $themes->saveAreas('evergreen', ['mainSidebar' => [[
            'id' => str_repeat('b', 32), 'type' => 'blog.search', 'settings' => ['title' => 'Stories only', 'placeholder' => 'Search posts'],
        ]]], $themes->state()->version);
        $themes->activate('evergreen', $themes->state()->version);
        $this->browser->request('GET', '/search/results?q=Needle');
        self::assertSelectorExists('.sidebar-search form[action="/blog/search/results"]');
        $this->browser->request('GET', '/blog/search/results?q=Needle');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Search posts');
        self::assertSelectorExists('.blog-card a[href="/blog/needle-post"]');
    }

    #[DataProvider('invalidQueries')]
    public function testMalformedPublicQueriesReturnBadRequest(array $query): void
    {
        $this->browser->request('GET', '/search/results', $query);
        self::assertResponseStatusCodeSame(400);
    }

    public static function invalidQueries(): iterable
    {
        yield 'unknown content kind' => [['q' => 'word', 'type' => 'unknown']];
        yield 'query too long' => [['q' => str_repeat('a', 101)]];
        yield 'query controls' => [['q' => "word\nother"]];
        yield 'array instead of query' => [['q' => ['word']]];
        yield 'zero page' => [['q' => 'word', 'page' => 0]];
        yield 'page beyond bounded window' => [['q' => 'word', 'page' => 1001]];
    }

    private function document(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }
}
