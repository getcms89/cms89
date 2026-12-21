<?php

declare(strict_types=1);

namespace App\Tests\Search\Infrastructure;

use Cms89\Cms\Blog\Infrastructure\Search\PostSearchProvider;
use Cms89\Cms\Content\Infrastructure\Search\PageSearchProvider;
use Cms89\Cms\Search\Application\RegisteredSiteSearch;
use Cms89\Cms\Site\Contracts\SiteNavigation;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Schema\Column;
use Doctrine\DBAL\Schema\PrimaryKeyConstraint;
use Doctrine\DBAL\Schema\Table;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class PublishedSearchProvidersTest extends KernelTestCase
{
    private Connection $connection;
    private RegisteredSiteSearch $search;

    protected function setUp(): void
    {
        $this->connection = DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]);
        $schema = $this->connection->createSchemaManager();
        foreach (['content_pages', 'blog_posts'] as $name) {
            $table = Table::editor()->setUnquotedName($name);
            foreach (['id', 'status', 'title', 'published_title', 'published_slug', 'published_at', 'published_content', 'published_text', 'published_excerpt'] as $column) {
                $table->addColumn(Column::editor()->setUnquotedName($column)->setTypeName('string')->setNotNull('id' === $column)->create());
            }
            $table->addColumn(Column::editor()->setUnquotedName('published_show_date')->setTypeName('boolean')->setDefaultValue(true)->create());
            $table->addColumn(Column::editor()->setUnquotedName('published_seo')->setTypeName('json')->setNotNull(false)->create());
            $table->setPrimaryKeyConstraint(PrimaryKeyConstraint::editor()->setUnquotedColumnNames('id')->create());
            $schema->createTable($table->create());
        }
        $site = $this->createStub(SiteNavigation::class);
        $site->method('homepageId')->willReturn('home');
        $urls = $this->createStub(UrlGeneratorInterface::class);
        $urls->method('generate')->willReturnCallback(static fn (string $route, array $params = []): string => match ($route) {
            'cms89_home' => '/', 'blog_post' => '/blog/'.$params['slug'], default => '/'.$params['slug'],
        });
        $this->search = new RegisteredSiteSearch([new PageSearchProvider($this->connection, $site, $urls), new PostSearchProvider($this->connection, $urls)]);
    }

    protected function tearDown(): void
    {
        $this->connection->close();
        parent::tearDown();
    }

    public function testOnlyPublishedSnapshotsAreSearchableAndHomepageUsesItsCanonicalUrl(): void
    {
        $this->row('content_pages', 'home', 'Published needle page', 'Current public body', ['title' => 'PRIVATE draft title']);
        $this->row('blog_posts', 'post', 'Published needle post', 'Current public body', ['published_excerpt' => 'An authored summary']);
        $this->row('content_pages', 'unpublished', 'Unpublished needle page', 'A former public snapshot', ['status' => 'draft']);
        self::assertSame(0, $this->search->search('PRIVATE')->total);
        $results = $this->search->search('needle');
        self::assertSame(2, $results->total);
        self::assertSame(['page', 'post'], array_column($results->items, 'type'));
        self::assertSame('/', $results->items[0]->url);
        self::assertSame('/blog/post', $results->items[1]->url);
        self::assertSame('An authored summary', $results->items[1]->excerpt);
        self::assertSame(1, $this->search->search('needle', 'post')->total);
        $this->connection->update('content_pages', ['status' => 'draft'], ['id' => 'home']);
        self::assertSame(1, $this->search->search('needle')->total);
    }

    public function testUnicodeWhitespaceAndWildcardQueriesHaveLiteralConsistentSemantics(): void
    {
        $this->row('content_pages', 'one', 'Straße and Crème   brûlée', 'Save 100%_! today');
        $this->row('blog_posts', 'two', 'A different story', 'Plain percentage and symbols');
        foreach (['STRASSE', "Cre\u{0300}me brûlée", '100%_!', '%', '_', '!'] as $query) {
            self::assertSame(1, $this->search->search($query)->total, $query);
        }
        self::assertSame('one', $this->search->search('%')->items[0]->id);
    }

    public function testLongBodyMatchesHaveShortReadableExcerptsAroundTheMatchAndRespectHiddenDates(): void
    {
        $text = str_repeat('Opening sentence. ', 100).'the special needle is here '.str_repeat('Closing sentence. ', 100);
        $this->row('content_pages', 'page', 'Reference', $text, ['published_show_date' => false]);
        $this->row('blog_posts', 'post', 'Reference', $text, ['published_show_date' => false]);
        $results = $this->search->search('special needle');
        self::assertSame(2, $results->total);
        foreach ($results->items as $item) {
            self::assertLessThanOrEqual(240, mb_strlen($item->excerpt));
            self::assertMatchesRegularExpression('/^… (?:Opening )?sentence\..*Closing(?: sentence\.)?…$/u', $item->excerpt);
            self::assertStringContainsString('special needle', $item->excerpt);
            self::assertFalse($item->showDate);
        }
    }

    public function testExcerptsUseRelevantAuthoredSummariesOrTheMatchingBlock(): void
    {
        $text = "A photo of glass and ivory panels.\nCURRENTLY BUILDING\nI use CMS89 to publish articles.\nAnother image.";
        $this->row('content_pages', 'home', 'My site', $text, ['published_seo' => '{"description":"About the author."}']);
        $this->row('content_pages', 'about', 'About', $text, ['published_seo' => '{"description":"Creator of CMS89."}']);
        $this->row('blog_posts', 'post', 'A story', $text, ['published_excerpt' => 'A generic summary.']);
        $results = $this->search->search('ms89');
        self::assertSame([
            'home' => 'I use CMS89 to publish articles.',
            'about' => 'Creator of CMS89.',
            'post' => 'I use CMS89 to publish articles.',
        ], array_column($results->items, 'excerpt', 'id'));
        self::assertSame('About the author.', $this->search->search('my site')->items[0]->excerpt);
        self::assertSame(0, $this->search->search('author')->total);
    }

    public function testTitleHitsPreferTheAuthoredSummaryEvenWithALateBodyHit(): void
    {
        $this->row('blog_posts', 'post', 'Batteries', str_repeat('Long paragraph. ', 2000).'Batteries.', ['published_excerpt' => 'A short introduction.']);
        $this->row('content_pages', 'page', 'Batteries', 'Another paragraph.', ['published_seo' => '{"description":"A page introduction."}']);
        $results = $this->search->search('batteries');
        self::assertSame(['A page introduction.', 'A short introduction.'], array_column($results->items, 'excerpt'));
    }

    public function testPhraseLongerThanTheRawWindowDoesNotQuoteAnUnrelatedImage(): void
    {
        $this->row('content_pages', 'page', 'Directions', "Photo of a charger\nStreet".str_repeat(' ', 400).'map');
        $results = $this->search->search('street map');
        self::assertSame(1, $results->total);
        self::assertSame('', $results->items[0]->excerpt);
    }

    public function testLateSummaryHitsAndPhrasesAcrossBlocksRemainVisible(): void
    {
        $this->row('blog_posts', 'post', 'A story', 'Body', ['published_excerpt' => str_repeat('Opening. ', 45).'New batteries.']);
        $this->row('content_pages', 'home', 'My site', "Photo of a charger\nCompare new\n  batteries here.\nPhoto of a cable");
        $results = $this->search->search('new batteries');
        self::assertSame(2, $results->total);
        self::assertSame('Compare new batteries here.', $results->items[0]->excerpt);
        self::assertStringEndsWith('New batteries.', $results->items[1]->excerpt);
        self::assertLessThanOrEqual(240, mb_strlen($results->items[1]->excerpt));
    }

    public function testTitleOnlyHitsDoNotQuoteAnUnrelatedImageAndTrimLongSummariesAtWordBoundaries(): void
    {
        $this->row('content_pages', 'home', 'My batteries', 'Photo of a cable');
        $this->row('blog_posts', 'post', 'More batteries', 'Photo of a charger', ['published_excerpt' => str_repeat('Reference. ', 40)]);
        $results = $this->search->search('batteries');
        self::assertSame('', $results->items[0]->excerpt);
        self::assertStringEndsWith('Reference.…', $results->items[1]->excerpt);
    }

    public function testExcerptsFindTheMatchAfterWhitespaceRunsAndLettersThatFoldLonger(): void
    {
        // Folding turns each "Straße\n\n\t   " into "strasse ", 5 characters shorter, so a
        // position measured on folded text points about 400 characters too early here.
        $text = str_repeat("Straße\n\n\t   ", 80).'the special needle is here '.str_repeat('Closing sentence. ', 100);
        $this->row('content_pages', 'page', 'Reference', $text);
        $this->row('blog_posts', 'post', 'Reference', $text);
        $results = $this->search->search('Special NEEDLE');
        self::assertSame(2, $results->total);
        foreach ($results->items as $item) {
            self::assertStringContainsString('special needle', $item->excerpt, $item->type);
        }
    }

    private function row(string $table, string $id, string $title, string $text, array $overrides = []): void
    {
        $this->connection->insert($table, [
            'id' => $id, 'status' => 'published', 'title' => 'Private draft',
            'published_title' => $title, 'published_slug' => $id, 'published_at' => '2026-01-01 12:00:00',
            'published_content' => $text, 'published_text' => $text, 'published_excerpt' => '',
            'published_show_date' => true, ...$overrides,
        ]);
    }
}
