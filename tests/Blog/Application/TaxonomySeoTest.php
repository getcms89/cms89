<?php

declare(strict_types=1);

namespace App\Tests\Blog\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\DeletePost;
use Cms89\Cms\Blog\Application\EditPosts;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Application\TaxonomyConflict;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaReferences;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaUsageProvider;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrinePostRepository;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrineTaxonomyRepository;
use Cms89\Cms\Blog\Infrastructure\Persistence\PostTaxonomyReferences;
use Cms89\Cms\Blog\Infrastructure\Persistence\TaxonomyDirectory;
use Cms89\Cms\Content\Application\Editing\ContentPageEditor;
use Cms89\Cms\Content\Application\PageQueries;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaUsageProvider;
use Cms89\Cms\Content\Infrastructure\Persistence\DoctrinePageRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class TaxonomySeoTest extends KernelTestCase
{
    private EntityManager $em;
    private DoctrineTaxonomyRepository $termRepository;
    private TaxonomyDirectory $terms;
    private ManageTaxonomy $manage;
    private DoctrinePostRepository $posts;
    private EditPosts $editor;
    private PostQueries $queries;
    private ContentPageEditor $pages;
    private DoctrinePageRepository $pageRepository;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->em = new EntityManager(
            TestDatabase::isolatedSqlite(':memory:'),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $documents = self::getContainer()->get(DocumentFormat::class);
        $this->termRepository = new DoctrineTaxonomyRepository($this->em, new RetiredVersions($this->em->getConnection()));
        $this->terms = new TaxonomyDirectory($this->termRepository);
        $this->manage = new ManageTaxonomy($this->termRepository, self::getContainer()->get(\Symfony\Component\Lock\LockFactory::class));
        $this->posts = new DoctrinePostRepository($this->em, new PostMediaReferences($this->em->getConnection(), $documents), new PostTaxonomyReferences($this->em->getConnection()));
        $this->editor = new EditPosts($this->posts, $documents, $this->terms);
        $this->queries = new PostQueries($this->posts);
        $this->pageRepository = new DoctrinePageRepository($this->em, new PageMediaReferences($this->em->getConnection()));
        $this->pages = new ContentPageEditor($this->pageRepository, $documents);
    }

    protected function tearDown(): void
    {
        if (isset($this->em)) {
            $this->em->close();
            $this->em->getConnection()->close();
        }
        parent::tearDown();
    }

    private function document(): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'An interesting story.']]]]];
    }

    private function draft(array $ids = [], array $seo = []): EditorPost
    {
        $id = bin2hex(random_bytes(16));

        return $this->editor->save($id, 0, 'A story', 'story-'.substr($id, 0, 8), $this->document(), taxonomyIds: $ids, seo: $seo);
    }

    public function testTaxonomyNamesAndSlugsStayIndependentByTypeAndIdsSurviveRenaming(): void
    {
        $category = $this->manage->save(null, 'category', ' News ', 'news');
        $tag = $this->manage->save(null, 'tag', 'News', 'news');
        self::assertSame('News', $category->name);
        self::assertNotSame($category->id, $tag->id);
        $renamed = $this->manage->save($category->id, 'category', 'Updates', 'updates', $category->version);
        self::assertSame($category->id, $renamed->id);
        self::assertGreaterThan($category->version, $renamed->version);
        $this->em->clear();
        self::assertNull($this->terms->bySlug('category', 'news'));
        self::assertSame('Updates', $this->terms->find($category->id)->name);
        self::assertSame($tag->id, $this->terms->bySlug('tag', 'news')->id);
        try {
            $this->manage->save(null, 'tag', 'Duplicate', 'news');
            self::fail('Duplicate slugs within a taxonomy are not permitted.');
        } catch (UserFacingError) {
        }
        $this->expectException(TaxonomyConflict::class);
        $this->manage->save($renamed->id, 'category', 'Stale', 'stale', $category->version);
    }

    public function testPublishedTaxonomyFiltersUseTheLiveAssignmentsAndCombineWithAnd(): void
    {
        $news = $this->manage->save(null, 'category', 'News', 'news');
        $guides = $this->manage->save(null, 'category', 'Guides', 'guides');
        $php = $this->manage->save(null, 'tag', 'PHP', 'php');
        $post = $this->draft([$news->id, $php->id, $news->id]);
        self::assertCount(2, $post->taxonomyIds);
        self::assertSame(0, $this->queries->published(categoryId: $news->id)->total);
        $post = $this->editor->publish($post->id, $post->version);
        self::assertSame(1, $this->queries->published(categoryId: $news->id, tagId: $php->id)->total);
        self::assertSame(0, $this->queries->published(categoryId: $php->id)->total);
        self::assertSame(0, $this->queries->published(categoryId: $guides->id, tagId: $php->id)->total);
        $post = $this->editor->save($post->id, $post->version, $post->title, $post->slug, $post->document, taxonomyIds: [$guides->id]);
        $this->em->clear();
        self::assertSame(1, $this->queries->published(categoryId: $news->id, tagId: $php->id)->total);
        self::assertSame(0, $this->queries->published(categoryId: $guides->id)->total);
        self::assertEqualsCanonicalizing([$news->id, $php->id], $this->queries->publishedBySlug($post->slug)->taxonomyIds);
        $post = $this->editor->publish($post->id, $post->version);
        self::assertSame(0, $this->queries->published(categoryId: $news->id)->total);
        self::assertSame(1, $this->queries->published(categoryId: $guides->id)->total);
        $this->editor->unpublish($post->id, $post->version);
        self::assertSame(0, $this->queries->published(categoryId: $guides->id)->total);
    }

    public function testDeletingUsedTermsProtectsDraftAndLiveAssignmentsUntilTheyAreReleased(): void
    {
        $category = $this->manage->save(null, 'category', 'News', 'news');
        $post = $this->draft([$category->id]);
        foreach ([false, true] as $publish) {
            if ($publish) {
                $post = $this->editor->publish($post->id, $post->version);
                $post = $this->editor->save($post->id, $post->version, $post->title, $post->slug, $post->document);
            }
            try {
                $this->manage->delete($category->id, $category->version);
                self::fail('Draft and live assignments protect a term from deletion.');
            } catch (UserFacingError $e) {
                self::assertStringContainsString('used by a draft or published post', $e->getMessage());
            }
        }
        (new DeletePost($this->posts))($post->id, $post->version);
        $this->manage->delete($category->id, $category->version);
        self::assertSame($category->version, (new RetiredVersions($this->em->getConnection()))->highest('blog_taxonomy_terms'));
        self::assertNull($this->terms->find($category->id));
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM blog_post_taxonomies'));
    }

    public function testMissingTermsAndInvalidSeoCannotModifyAnExistingDraft(): void
    {
        $post = $this->draft();
        foreach ([
            ['taxonomyIds' => [str_repeat('f', 32)]],
            ['seo' => ['noIndex' => 'yes']],
            ['seo' => ['html' => '<script>bad</script>']],
            ['seo' => ['socialImage' => ['src' => 'https://outside.example/image.png']]],
        ] as $arguments) {
            try {
                $this->editor->save($post->id, $post->version, 'Unsaved replacement', 'replacement', $post->document, ...$arguments);
                self::fail('Invalid metadata must be rejected.');
            } catch (UserFacingError) {
            }
            self::assertSame($post->title, $this->editor->get($post->id)->title);
        }
    }

    public function testSeoSnapshotsAndSocialImageAccessFollowPublicationForPostsAndPages(): void
    {
        $first = str_repeat('a', 64).'.png';
        $second = str_repeat('b', 64).'.png';
        $seo = ['title' => ' Search title ', 'description' => 'Search description', 'socialTitle' => 'Sharing title', 'socialDescription' => 'Sharing description', 'socialImage' => ['src' => '/media/images/'.$first, 'alt' => 'A sharing image'], 'noIndex' => false];
        $post = $this->draft(seo: $seo);
        $page = $this->pages->save(bin2hex(random_bytes(16)), 0, 'A page', 'a-page', $this->document(), seo: $seo);
        $postMedia = new PostMediaUsageProvider($this->em->getConnection());
        $pageMedia = new PageMediaUsageProvider($this->em->getConnection());
        self::assertFalse($postMedia->isPublished($first));
        self::assertFalse($pageMedia->isPublished($first));
        $post = $this->editor->publish($post->id, $post->version);
        $page = $this->pages->publish($page->id, $page->version);
        self::assertTrue($postMedia->isPublished($first));
        self::assertTrue($pageMedia->isPublished($first));
        $publishedUpdatedAt = $this->posts->find($post->id)->getPublishedUpdatedAt();
        $seo['title'] = 'Private search replacement';
        $seo['noIndex'] = true;
        $seo['socialImage']['src'] = '/media/images/'.$second;
        $post = $this->editor->save($post->id, $post->version, $post->title, $post->slug, $post->document, seo: $seo);
        $page = $this->pages->save($page->id, $page->version, $page->title, $page->slug, $page->document, seo: $seo);
        self::assertTrue($post->hasUnpublishedChanges);
        self::assertTrue($page->hasUnpublishedChanges);
        $this->em->clear();
        self::assertSame('Search title', $this->queries->publishedBySlug($post->slug)->seo['title']);
        self::assertFalse($this->queries->publishedBySlug($post->slug)->seo['noIndex']);
        self::assertSame('Search title', (new PageQueries($this->pageRepository))->publishedBySlug($page->slug)->seo['title']);
        self::assertSame($publishedUpdatedAt->format(DATE_ATOM), $this->posts->find($post->id)->getPublishedUpdatedAt()->format(DATE_ATOM));
        self::assertFalse($postMedia->isPublished($second));
        self::assertFalse($pageMedia->isPublished($second));
        $post = $this->editor->publish($post->id, $post->version);
        $page = $this->pages->publish($page->id, $page->version);
        self::assertTrue($this->queries->publishedBySlug($post->slug)->seo['noIndex']);
        self::assertTrue($postMedia->isPublished($second));
        self::assertTrue($pageMedia->isPublished($second));
        $this->editor->unpublish($post->id, $post->version);
        $this->pages->unpublish($page->id, $page->version);
        self::assertFalse($postMedia->isPublished($second));
        self::assertFalse($pageMedia->isPublished($second));
    }

    #[DataProvider('reservedSlugs')]
    public function testAccountRoutesCannotBeShadowedByPages(string $slug): void
    {
        $this->expectException(UserFacingError::class);
        $this->pages->save(bin2hex(random_bytes(16)), 0, 'A page', $slug, $this->document());
    }

    public static function reservedSlugs(): iterable
    {
        foreach (['account', 'register', 'verify-email', 'forgot-password', 'reset-password'] as $slug) {
            yield [$slug];
        }
    }
}
