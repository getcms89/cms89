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
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/**
 * Someone who writes a few posts and pages and then tries each included theme should see
 * the same pieces in each one, only styled differently.
 */
final class IncludedThemesShowContentAlikeTest extends WebTestCase
{
    use CreatesDocuments;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $path = tempnam(sys_get_temp_dir(), 'cms89-alike-');
        if (false === $path) {
            throw new \RuntimeException('Cannot create an image fixture.');
        }
        try {
            $image = imagecreatetruecolor(1200, 800);
            imagefill($image, 0, 0, imagecolorallocate($image, 70, 120, 170));
            imagepng($image, $path);
            imagedestroy($image);
            $asset = self::getContainer()->get(MediaLibrary::class)->upload($path, 'Harbour at dawn.png');
        } finally {
            unlink($path);
        }
        $taxonomy = self::getContainer()->get(ManageTaxonomy::class);
        $category = $taxonomy->save(null, 'category', 'Travel', 'travel');
        $tag = $taxonomy->save(null, 'tag', 'Trains', 'trains');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(
            bin2hex(random_bytes(16)), 0, 'A slow train north', 'a-slow-train-north', $this->document('Twelve hours along the coast.'),
            excerpt: 'Notes from the longest ride of the year.',
            featuredImage: ['src' => '/media/images/'.$asset->id, 'alt' => 'The harbour at dawn', 'naturalWidth' => 1200, 'naturalHeight' => 800],
            taxonomyIds: [$category->id, $tag->id],
        );
        $posts->publish($post->id, $post->version);
        $quiet = $posts->save(bin2hex(random_bytes(16)), 0, 'A quiet note', 'a-quiet-note', $this->document('No summary or image here.'));
        $posts->publish($quiet->id, $quiet->version);
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'About me', 'about', $this->document('I write about trains and coastlines.'));
        $pages->publish($page->id, $page->version);
        $blog = new Page('Writing', 'blog', '', document: Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'grid']]],
        ]]), routeKey: 'blog.index');
        $blog->publish();
        self::getContainer()->get(PageRepository::class)->save($blog);
    }

    /** @return iterable<string, array{string}> */
    public static function themes(): iterable
    {
        yield 'After Hours' => ['after-hours'];
        yield 'Evergreen' => ['evergreen'];
        yield 'Mosaic' => ['mosaic'];
    }

    #[DataProvider('themes')]
    public function testPostsPagesAndCardsShowTheSamePieces(string $theme): void
    {
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate($theme, $manager->state()->version);

        $this->browser->request('GET', '/blog/a-slow-train-north');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme="'.$theme.'"]');
        self::assertSelectorExists('header a[href="/search/results"]');
        self::assertSelectorExists('main article a.back-link[href="/blog"]');
        self::assertSelectorTextSame('main .post-heading h1', 'A slow train north');
        self::assertSelectorTextSame('main .post-heading .post-kicker .post-category[href="/blog/category/travel"]', 'Travel');
        self::assertSelectorExists('main .post-heading .post-kicker time[datetime]');
        self::assertSelectorTextSame('main .post-heading .post-deck', 'Notes from the longest ride of the year.');
        self::assertSelectorExists('main .blog-featured-image img[alt="The harbour at dawn"]');
        self::assertSelectorTextContains('main .post-main', 'Twelve hours along the coast.');
        self::assertSelectorExists('main .post-main a[href="/blog/category/travel"]');
        self::assertSelectorExists('main .post-main a[href="/blog/tag/trains"]');
        self::assertSelectorExists('main article .post-comments');
        self::assertSelectorNotExists('main .post-main .post-comments');

        $this->browser->request('GET', '/blog/a-quiet-note');
        self::assertSelectorTextSame('main .post-heading h1', 'A quiet note');
        self::assertSelectorNotExists('main .post-deck, main .post-category, main .blog-featured-image');
        self::assertSelectorExists('main .post-heading .post-kicker time');

        $this->browser->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('main h1', 'About me');
        self::assertSelectorExists('main .article-header time');
        self::assertSelectorTextContains('main .page-content', 'I write about trains and coastlines.');
        self::assertSelectorNotExists('main .post-comments');

        $crawler = $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, 'main .blog-card');
        $card = $crawler->filter('main .blog-card')->reduce(static fn ($card): bool => $card->filter('h2 a[href="/blog/a-slow-train-north"]')->count() > 0);
        self::assertCount(1, $card);
        self::assertCount(1, $card->filter('a[href="/blog/category/travel"]'));
        self::assertStringContainsString('Notes from the longest ride of the year.', $card->text());
        self::assertCount(1, $card->filter('time[datetime]'));
        self::assertCount(1, $card->filter('img'));
    }
}
