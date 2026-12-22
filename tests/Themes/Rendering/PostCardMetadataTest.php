<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Filesystem\Filesystem;

final class PostCardMetadataTest extends WebTestCase
{
    use CreatesDocuments;

    public function testThemeCardsReceivePublishedTopicsAndRealReadingTimeOnPagesAndFilteredArchives(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $taxonomy = self::getContainer()->get(ManageTaxonomy::class);
        $category = $taxonomy->save(null, 'category', 'Design & detail', 'design-detail');
        $tag = $taxonomy->save(null, 'tag', 'Symfony', 'symfony');
        $privateCategory = $taxonomy->save(null, 'category', 'Private draft category', 'private-draft');
        $posts = self::getContainer()->get(PostEditor::class);
        $story = $posts->save(bin2hex(random_bytes(16)), 0, 'Published story', 'published-story', $this->document(str_repeat('word ', 201)), taxonomyIds: [$category->id, $tag->id]);
        $story = $posts->publish($story->id, $story->version);
        $posts->save($story->id, $story->version, 'Private working title', $story->slug, $this->document(str_repeat('private ', 1000)), taxonomyIds: [$privateCategory->id]);
        $short = $posts->save(bin2hex(random_bytes(16)), 0, 'Short note', 'short-note', $this->document('Bonjour, café!'));
        $posts->publish($short->id, $short->version);
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Writing', 'writing', [
            'version' => 1, 'type' => 'doc', 'content' => [[
                'type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list']],
            ]],
        ]);
        $pages->publish($page->id, $page->version);

        $id = 'test-metadata-'.bin2hex(random_bytes(6));
        $archive = tempnam(sys_get_temp_dir(), 'cms89-metadata-');
        if (false === $archive) {
            throw new \RuntimeException('Cannot create a theme archive.');
        }
        try {
            $zip = new \ZipArchive();
            $zip->open($archive, \ZipArchive::CREATE | \ZipArchive::OVERWRITE);
            $zip->addFromString('theme.json', json_encode([
                'apiVersion' => 1, 'id' => $id, 'name' => 'Metadata fixture', 'version' => '1.0.0',
                'description' => 'Post metadata fixture', 'author' => 'CMS89', 'styles' => ['assets/theme.css'],
                'templates' => ['post-card' => 'templates/post-card.html.twig'],
            ], JSON_THROW_ON_ERROR));
            $zip->addFromString('assets/theme.css', '.metadata-card{display:block}');
            $zip->addFromString('templates/post-card.html.twig', <<<'TWIG'
<article class="metadata-card" data-title="{{ post.title }}">
    {{ slots.title }}
    <span class="reading-minutes">{{ post.readingMinutes }}</span>
    <nav class="categories">{% for term in post.categories %}<a href="{{ term.url }}">{{ term.name }}</a>{% endfor %}</nav>
    <nav class="tags">{% for term in post.tags %}<a href="{{ term.url }}">{{ term.name }}</a>{% endfor %}</nav>
</article>
TWIG);
            $zip->close();
            $manager = self::getContainer()->get(ThemeManager::class);
            $manager->install($archive);
            $manager->activate($id, $manager->state()->version);

            $browser->request('GET', '/writing');
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(2, '.metadata-card');
            self::assertSelectorTextSame('.metadata-card[data-title="Published story"] .reading-minutes', '2');
            self::assertSelectorTextSame('.metadata-card[data-title="Published story"] .categories a[href="/blog/category/design-detail"]', 'Design & detail');
            self::assertSelectorTextSame('.metadata-card[data-title="Published story"] .tags a[href="/blog/tag/symfony"]', 'Symfony');
            self::assertSelectorTextSame('.metadata-card[data-title="Short note"] .reading-minutes', '1');
            self::assertSelectorCount(0, '.metadata-card[data-title="Short note"] .categories a, .metadata-card[data-title="Short note"] .tags a');
            self::assertSelectorTextNotContains('.blog-feed', 'Private');
            self::assertSelectorNotExists('.theme-preview-error');

            $browser->request('GET', '/blog/category/design-detail');
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(1, '.metadata-card');
            self::assertSelectorTextSame('.reading-minutes', '2');
            self::assertSelectorTextSame('.categories a', 'Design & detail');
            self::assertSelectorTextNotContains('.blog-feed', 'Private');
            self::assertSelectorNotExists('.theme-preview-error');
        } finally {
            unlink($archive);
            (new Filesystem())->remove(self::getContainer()->getParameter('kernel.project_dir').'/var/themes_test/'.$id);
        }
    }
}
