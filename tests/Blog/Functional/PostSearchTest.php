<?php

declare(strict_types=1);

namespace App\Tests\Blog\Functional;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class PostSearchTest extends WebTestCase
{
    use CreatesDocuments;

    private KernelBrowser $browser;
    private int $sequence = 0;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
    }

    private function post(string $title, string $text = 'A story body.', bool $publish = true, ?string $slug = null): EditorPost
    {
        ++$this->sequence;
        $editor = self::getContainer()->get(PostEditor::class);
        $post = $editor->save(bin2hex(random_bytes(16)), 0, $title, $slug ?? 'story-'.$this->sequence, $this->document($text));

        return $publish ? $editor->publish($post->id, $post->version) : $post;
    }

    public function testAnonymousSearchUsesLiveContentAndCoreMetadataAcrossBundledThemes(): void
    {
        $post = $this->post('Écriture in public', 'A live story about bicycles.');
        $this->post('Private Écriture', 'Secret draft words', false);
        $editor = self::getContainer()->get(PostEditor::class);
        $editor->save($post->id, $post->version, 'Private replacement title', 'private-replacement', $this->document('Private replacement body.'));
        foreach (['after-hours', 'evergreen', 'mosaic'] as $theme) {
            $manager = self::getContainer()->get(ThemeManager::class);
            $manager->activate($theme, $manager->state()->version);
            $this->browser->request('GET', '/blog/search/results', ['q' => 'écriture']);
            self::assertResponseIsSuccessful();
            self::assertSelectorExists('body[data-theme="'.$theme.'"]');
            self::assertSelectorTextContains('.blog-search-summary', '1 result');
            self::assertSelectorTextContains('.blog-feed', 'Écriture in public');
            self::assertSelectorTextNotContains('.blog-feed', 'Private');
            self::assertSelectorExists('a[href="/blog/'.$post->slug.'"]');
            self::assertSelectorExists('meta[name="robots"][content="noindex,follow"]');
            self::assertSelectorExists('link[rel="canonical"]');
            self::assertSelectorNotExists('script[src^="/editor/"], script[src^="/bundles/cms89cms/cms.js"]');
        }
        $this->browser->request('GET', '/blog/search/results', ['q' => 'Private']);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.blog-search-summary', 'No posts matched');
        self::assertSelectorNotExists('.blog-card');
    }

    public function testSearchFormAndPaginationPreserveTheQuery(): void
    {
        for ($i = 0; $i < 12; ++$i) {
            $this->post('Needle words '.$i);
        }
        $this->browser->request('GET', '/blog/search/results');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('form[role="search"][action="/blog/search/results"] input[name="q"][maxlength="100"]');
        self::assertSelectorTextContains('.blog-search-summary', 'Find a story');
        self::assertSelectorNotExists('.blog-card');
        $this->browser->submitForm('Search', ['q' => 'Needle words'], 'GET');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(10, '.blog-card');
        self::assertSelectorTextContains('.blog-search-summary', '12 results');
        self::assertSelectorExists('.blog-pagination a[rel="next"]');
        $this->browser->click($this->browser->getCrawler()->filter('.blog-pagination a[rel="next"]')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorExists('input[name="q"][value="Needle words"]');
        self::assertSelectorExists('.blog-pagination a[rel="prev"]');
        self::assertSelectorNotExists('.blog-pagination a[rel="next"]');
        $this->browser->request('GET', '/blog/search/results', ['q' => 'Needle words', 'page' => 3]);
        self::assertResponseStatusCodeSame(404);
    }

    public function testSearchEscapesQueriesValidatesBoundsAndKeepsAnExistingSearchPostReachable(): void
    {
        $this->post('An article named Search', 'An existing post keeps its address.', slug: 'search');
        $this->browser->request('GET', '/blog/search');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.page-content', 'An existing post keeps its address.');
        $this->browser->request('GET', '/blog/search/results', ['q' => '<img src=x onerror=alert(1)>']);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.blog-search-summary', '<img src=x onerror=alert(1)>');
        self::assertSelectorNotExists('.blog-search-summary img, .blog-search-form img');
        foreach ([
            ['q' => str_repeat('x', 101)],
            ['q' => "word\0"],
            ['q' => ['bad']],
            ['q' => 'story', 'page' => 0],
            ['q' => 'story', 'page' => 100001],
        ] as $query) {
            $this->browser->request('GET', '/blog/search/results', $query);
            self::assertResponseStatusCodeSame(400);
        }
    }
}
