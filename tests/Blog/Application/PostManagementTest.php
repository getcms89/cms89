<?php

declare(strict_types=1);

namespace App\Tests\Blog\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\DeletePost;
use Cms89\Cms\Blog\Application\EditPosts;
use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Contracts\BlogRoutes;
use Cms89\Cms\Blog\Contracts\EditConflict;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostMissing;
use Cms89\Cms\Blog\Domain\DuplicateSlug;
use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Domain\PostRepository;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaReferences;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaUsageProvider;
use Cms89\Cms\Blog\Infrastructure\Navigation\BlogNavigationTargetProvider;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrinePostRepository;
use Cms89\Cms\Content\Application\Editing\ContentPageEditor;
use Cms89\Cms\Content\Application\PageQueries;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Infrastructure\Documents\PublishedPageSource;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\Content\Infrastructure\Persistence\DoctrinePageRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class PostManagementTest extends KernelTestCase
{
    private string $database;
    private EntityManager $em;
    private PostRepository $repository;
    private EditPosts $editor;
    private PostQueries $queries;
    private PostMediaUsageProvider $media;
    private DocumentFormat $documents;

    protected function setUp(): void
    {
        self::bootKernel();
        $database = tempnam(sys_get_temp_dir(), 'cms89-posts-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated blog test database.');
        }
        $this->database = $database;
        $this->em = $this->entityManager();
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $this->documents = self::getContainer()->get(DocumentFormat::class);
        $this->repository = $this->repository($this->em);
        $this->editor = new EditPosts($this->repository, $this->documents);
        $this->queries = new PostQueries($this->repository);
        $this->media = new PostMediaUsageProvider($this->em->getConnection());
    }

    protected function tearDown(): void
    {
        if (isset($this->em)) {
            $this->em->close();
            $this->em->getConnection()->close();
        }
        if (isset($this->database)) {
            unlink($this->database);
        }
        parent::tearDown();
    }

    private function entityManager(): EntityManager
    {
        return new EntityManager(
            TestDatabase::isolatedSqlite($this->database),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
    }

    private function repository(EntityManager $em): DoctrinePostRepository
    {
        return new DoctrinePostRepository($em, new PostMediaReferences($em->getConnection(), self::getContainer()->get(DocumentFormat::class)));
    }

    private function document(string $text, ?string $image = null): array
    {
        $content = [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]];
        if (null !== $image) {
            $content[] = ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$image, 'alt' => 'Shared image']];
        }

        return ['version' => 1, 'type' => 'doc', 'content' => $content];
    }

    private function draft(string $title = 'A post', string $slug = 'a-post', string $body = 'A published story.', string $excerpt = ''): EditorPost
    {
        return $this->editor->save(bin2hex(random_bytes(16)), 0, $title, $slug, $this->document($body), excerpt: $excerpt);
    }

    public function testDraftsNormalizeAndReloadWithoutEnteringThePublicArchive(): void
    {
        $post = $this->draft();
        self::assertSame(1, $post->version);
        self::assertSame('draft', $post->status);
        self::assertFalse($post->hasUnpublishedChanges);
        self::assertSame(0, $this->queries->published()->total);
        $this->em->clear();
        self::assertEquals($post, $this->editor->get($post->id));
        $empty = $this->editor->save(bin2hex(random_bytes(16)), 0, '', '', ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph']]]);
        self::assertSame('Untitled post', $empty->title);
        self::assertStringStartsWith('post-', $empty->slug);
        $this->expectException(UserFacingError::class);
        $this->editor->publish($empty->id, $empty->version);
    }

    public function testPublicationKeepsIndependentTitleBodyExcerptUrlAndDisplaySnapshots(): void
    {
        $post = $this->draft(excerpt: 'The public summary.');
        $post = $this->editor->publish($post->id, $post->version);
        self::assertFalse($post->hasUnpublishedChanges);
        $originalDate = $this->queries->publishedBySlug('a-post')->publishedAt;
        $post = $this->editor->save($post->id, $post->version, 'Private title', 'private-url', $this->document('Private body.'), false, false, 'Private excerpt.');
        self::assertTrue($post->hasUnpublishedChanges);
        $this->em->clear();
        $published = $this->queries->publishedBySlug('a-post');
        self::assertSame('A post', $published->title);
        self::assertSame('The public summary.', $published->excerpt);
        self::assertStringContainsString('A published story.', json_encode($published->document));
        self::assertTrue($published->showTitle);
        self::assertTrue($published->showDate);
        self::assertSame('A post', $this->queries->published()->items[0]->title);
        try {
            $this->queries->publishedBySlug('private-url');
            self::fail('Draft URLs are not public.');
        } catch (PostMissing) {
        }
        $post = $this->editor->publish($post->id, $post->version);
        $published = $this->queries->publishedBySlug('private-url');
        self::assertSame('Private title', $published->title);
        self::assertSame('Private excerpt.', $published->excerpt);
        self::assertFalse($published->showTitle);
        self::assertFalse($published->showDate);
        self::assertSame($originalDate->format(DATE_ATOM), $published->publishedAt->format(DATE_ATOM));
        self::assertFalse($post->hasUnpublishedChanges);
        $this->editor->unpublish($post->id, $post->version);
        self::assertSame(0, $this->queries->published()->total);
        $this->expectException(PostMissing::class);
        $this->queries->publishedBySlug('private-url');
    }

    public function testRepositoryRejectsAStalePublishThatWouldClaimAnotherDraftAddress(): void
    {
        $second = $this->entityManager();
        try {
            $posts = $this->repository($second);
            self::assertNull($posts->findBySlug('claimed'));
            $post = new Post(bin2hex(random_bytes(16)), 'Second', 'claimed', $this->document('Body'), 'Body');
            $post->publish();
            $post->revise('Second', 'different', $this->document('Body'), 'Body', true, true, '', null);
            $this->draft(slug: 'claimed');

            $this->expectException(DuplicateSlug::class);
            $posts->save($post);
        } finally {
            $second->close();
            $second->getConnection()->close();
        }
    }

    public function testPublishedUrlsStayReservedWhileTheDraftUrlChanges(): void
    {
        $post = $this->draft();
        $post = $this->editor->publish($post->id, $post->version);
        $this->editor->save($post->id, $post->version, 'Changed draft', 'changed-draft', $this->document('Changed draft'));
        $this->expectException(DuplicateSlug::class);
        $this->draft('Another post', 'a-post');
    }

    public function testAutomaticPublicExcerptsComeFromTheLiveTextWhileDraftInputStaysBlank(): void
    {
        $post = $this->draft(body: str_repeat('A rich story ', 40));
        self::assertSame('', $post->excerpt);
        $post = $this->editor->publish($post->id, $post->version);
        $published = $this->queries->publishedBySlug('a-post');
        self::assertSame(220, mb_strlen($published->excerpt));
        self::assertStringEndsWith('…', $published->excerpt);
        $this->editor->save($post->id, $post->version, $post->title, $post->slug, $this->document('Private replacement.'));
        self::assertSame($published->excerpt, $this->queries->publishedBySlug('a-post')->excerpt);
    }

    public function testServerSidePaginationExcludesDraftsAndHasStableNonOverlappingPages(): void
    {
        $this->draft('Private', 'private');
        for ($number = 0; $number < 12; ++$number) {
            $post = $this->draft('Post '.$number, 'post-'.$number);
            $this->editor->publish($post->id, $post->version);
        }
        $first = $this->queries->published(1, 5);
        $second = $this->queries->published(2, 5);
        $third = $this->queries->published(3, 5);
        self::assertSame(12, $first->total);
        self::assertSame(1, $first->page);
        self::assertSame(5, $first->perPage);
        self::assertCount(5, $first->items);
        self::assertCount(5, $second->items);
        self::assertCount(2, $third->items);
        self::assertCount(12, array_unique(array_column([...$first->items, ...$second->items, ...$third->items], 'id')));
        self::assertSame([], $this->queries->published(4, 5)->items);
        self::assertSame(array_column($first->items, 'id'), array_column($this->queries->published(1, 5)->items, 'id'));
    }

    #[DataProvider('invalidPages')]
    public function testPaginationRejectsUnboundedAndInvalidArguments(int $page, int $perPage): void
    {
        $this->expectException(UserFacingError::class);
        $this->queries->published($page, $perPage);
    }

    public static function invalidPages(): iterable
    {
        yield [0, 10];
        yield [1000001, 10];
        yield [1, 0];
        yield [1, 101];
    }

    public function testStaleSavePublishUnpublishAndDeleteCannotReplaceTheCurrentDraft(): void
    {
        $original = $this->draft();
        $current = $this->editor->save($original->id, $original->version, 'Latest', 'latest', $this->document('Latest body.'));
        foreach ([
            fn () => $this->editor->save($original->id, $original->version, 'Stale', 'stale', $this->document('Stale body.')),
            fn () => $this->editor->publish($original->id, $original->version),
            fn () => $this->editor->unpublish($original->id, $original->version),
            fn () => (new DeletePost($this->repository))($original->id, $original->version),
        ] as $action) {
            try {
                $action();
                self::fail('Stale actions must be rejected.');
            } catch (EditConflict) {
            }
        }
        self::assertEquals($current, $this->editor->get($original->id));
    }

    public function testImageReferencesTrackDraftAndLiveUsesUntilUnpublishAndDeletion(): void
    {
        $first = str_repeat('a', 64).'.png';
        $second = str_repeat('b', 64).'.png';
        $post = $this->editor->save(bin2hex(random_bytes(16)), 0, 'Image post', 'image-post', $this->document('A picture.', $first));
        self::assertFalse($this->media->isPublished($first));
        self::assertCount(1, $this->media->forContent('post', $post->id));
        self::assertSame([], $this->media->forContent('page', $post->id));
        $post = $this->editor->publish($post->id, $post->version);
        self::assertTrue($this->media->isPublished($first));
        $post = $this->editor->save($post->id, $post->version, 'Changed', 'changed', $this->document('A different picture.', $second));
        $uses = $this->media->forAssets([$first, $second]);
        self::assertCount(2, $uses);
        self::assertFalse($uses[0]->draft);
        self::assertTrue($uses[0]->published);
        self::assertTrue($uses[1]->draft);
        self::assertFalse($uses[1]->published);
        self::assertSame('post', $uses[0]->type);
        self::assertTrue($this->media->isPublished($first));
        self::assertFalse($this->media->isPublished($second));
        $post = $this->editor->unpublish($post->id, $post->version);
        self::assertFalse($this->media->isPublished($first));
        self::assertCount(1, $this->media->all());
        (new DeletePost($this->repository))($post->id, $post->version);
        self::assertSame([], $this->media->all());
        $this->expectException(PostMissing::class);
        $this->editor->get($post->id);
    }

    public function testFeaturedImagesHaveIndependentDraftAndPublishedSnapshotsAndMediaReferences(): void
    {
        $first = str_repeat('e', 64).'.png';
        $second = str_repeat('f', 64).'.png';
        $featured = ['src' => '/media/images/'.$first, 'alt' => 'The live header', 'naturalWidth' => 1200, 'naturalHeight' => 800];
        $post = $this->editor->save(bin2hex(random_bytes(16)), 0, 'A photo story', 'photo-story', $this->document('A real story.'), featuredImage: $featured);
        self::assertSame($first, basename($post->featuredImage['src']));
        self::assertFalse($this->media->isPublished($first));
        $post = $this->editor->publish($post->id, $post->version);
        self::assertTrue($this->media->isPublished($first));
        self::assertSame('The live header', $this->queries->publishedBySlug('photo-story')->featuredImage['alt']);

        $replacement = ['src' => '/media/images/'.$second, 'alt' => 'A private replacement'];
        $post = $this->editor->save($post->id, $post->version, $post->title, $post->slug, $post->document, featuredImage: $replacement);
        self::assertTrue($post->hasUnpublishedChanges);
        self::assertTrue($this->media->isPublished($first));
        self::assertFalse($this->media->isPublished($second));
        self::assertSame($first, basename($this->queries->publishedBySlug('photo-story')->featuredImage['src']));
        $this->em->clear();
        self::assertSame($second, basename($this->editor->get($post->id)->featuredImage['src']));

        $post = $this->editor->publish($post->id, $post->version);
        self::assertFalse($this->media->isPublished($first));
        self::assertTrue($this->media->isPublished($second));
        self::assertSame($second, basename($this->queries->publishedBySlug('photo-story')->featuredImage['src']));
        $post = $this->editor->save($post->id, $post->version, $post->title, $post->slug, $this->document('Still in the body.', $second), featuredImage: null);
        $post = $this->editor->publish($post->id, $post->version);
        self::assertNull($this->queries->publishedBySlug('photo-story')->featuredImage);
        self::assertTrue($this->media->isPublished($second));
        $this->editor->unpublish($post->id, $post->version);
        self::assertFalse($this->media->isPublished($second));
    }

    public function testFeaturedImagesRejectExternalSourcesAndKeepOnlyNormalizedAttributes(): void
    {
        $attrs = $this->editor->validateFeaturedImage([
            'src' => '/media/images/'.str_repeat('a', 64).'.png', 'alt' => '<script>Literal description</script>',
            'onclick' => 'alert(1)', 'naturalWidth' => 1200, 'naturalHeight' => 800,
        ]);
        self::assertArrayNotHasKey('onclick', $attrs);
        self::assertSame('<script>Literal description</script>', $attrs['alt']);
        self::assertSame(1200, $attrs['naturalWidth']);
        self::assertNull($this->editor->validateFeaturedImage(null));
        $this->expectException(UserFacingError::class);
        $this->editor->validateFeaturedImage(['src' => 'https://external.example/image.png']);
    }

    public function testNavigationProviderExposesBlogAndPublishedSnapshotsWithoutDraftLeaks(): void
    {
        $pages = new DoctrinePageRepository($this->em, new PageMediaReferences($this->em->getConnection()));
        $provider = $this->navigationProvider($pages);
        $index = $provider->all()[0];
        self::assertSame('/admin/posts', $index->editUrl);
        self::assertNull($index->url);
        self::assertFalse($index->selectable);

        $landing = new Page('Blog', 'blog', 'The blog introduction.', routeKey: 'blog.index');
        $landing->publish();
        $pages->save($landing);
        self::assertSame('blog', $provider->type());
        self::assertSame('/blog', $provider->find('index')->url);
        self::assertSame('published', $provider->find('index')->status);
        self::assertFalse($provider->find('index')->selectable);
        $post = $this->draft();
        self::assertCount(2, $provider->all());
        self::assertSame('draft', $provider->find($post->id)->status);
        self::assertNull($provider->find($post->id)->url);
        $post = $this->editor->publish($post->id, $post->version);
        $this->editor->save($post->id, $post->version, 'Private navigation label', 'private-url', $this->document('Private body.'));
        self::assertSame('A post', $provider->find($post->id)->label);
        self::assertSame('/blog/a-post', $provider->find($post->id)->url);
        self::assertStringContainsString('/admin/editor/posts/'.$post->id, $provider->find($post->id)->editUrl);
        self::assertEquals($provider->find($post->id), $provider->all()[1]);
        self::assertNull($provider->find(str_repeat('f', 32)));
        $landing->revise('Private blog title', 'blog', 'Private introduction.');
        $pages->save($landing);
        self::assertSame('Blog', $provider->find('index')->label);
        $landing->unpublish();
        $pages->save($landing);
        self::assertNull($provider->find('index')->url);
        self::assertSame('draft', $provider->find('index')->status);
    }

    public function testNavigationPickerOrdersPostMetadataWithoutHydratingPosts(): void
    {
        $db = $this->em->getConnection();
        $pages = new DoctrinePageRepository($this->em, new PageMediaReferences($db));
        $provider = $this->navigationProvider($pages);
        $newer = str_repeat('b', 32);
        $tied = str_repeat('a', 32);
        $older = str_repeat('f', 32);
        foreach ([$newer, $tied, $older] as $id) {
            $this->editor->save($id, 0, 'Draft '.$id[0], 'post-'.$id[0], $this->document('Draft body.'));
            $db->update('blog_posts', ['updated_at' => $id === $older ? '2026-01-01 09:30:00' : '2026-01-02 09:30:00'], ['id' => $id]);
        }
        $db->update('blog_posts', ['status' => 'published'], ['id' => $older]);
        $this->em->clear();

        $targets = $provider->all();
        self::assertSame(['index', $newer, $tied, $older], array_column($targets, 'id'));
        self::assertSame(['Blog', 'Draft b', 'Draft a', 'Untitled post'], array_column($targets, 'label'));
        self::assertNull($targets[3]->url);
        self::assertSame([], $this->em->getUnitOfWork()->getIdentityMap()[Post::class] ?? []);

        self::assertEquals($targets[1], $provider->find($newer));
        self::assertArrayHasKey($newer, $this->em->getUnitOfWork()->getIdentityMap()[Post::class]);
    }

    private function navigationProvider(DoctrinePageRepository $pages): BlogNavigationTargetProvider
    {
        // The isolated repository uses /blog regardless of the shared test database's landing page.
        $urls = self::getContainer()->get(UrlGeneratorInterface::class);
        $urls->getContext()->setParameter(BlogRoutes::PARAMETER, 'blog');

        return new BlogNavigationTargetProvider(
            $this->em, $urls,
            new PublishedPageSource(new PageQueries($pages), $pages), new ContentPageEditor($pages, $this->documents),
        );
    }

    public function testUnsafeDocumentsAndOversizedExcerptsFailBeforePersistence(): void
    {
        $id = bin2hex(random_bytes(16));
        $unsafe = ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [
            ['type' => 'text', 'text' => 'Bad link', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'javascript:bad']]]],
        ]]]];
        foreach ([
            fn () => $this->editor->save($id, 0, 'Bad post', 'bad-post', $unsafe),
            fn () => $this->editor->save($id, 0, 'Bad post', 'bad-post', $this->document('Body'), excerpt: str_repeat('x', 501)),
        ] as $action) {
            try {
                $action();
                self::fail('Invalid post must not be saved.');
            } catch (UserFacingError) {
            }
        }
        self::assertNull($this->repository->find($id));
    }

    public function testOverlappingWritersAreRejectedByPersistenceEvenAfterBothReadTheSameVersion(): void
    {
        $saved = $this->draft();
        $other = $this->entityManager();
        try {
            $otherRepository = $this->repository($other);
            $first = $this->repository->find($saved->id);
            $second = $otherRepository->find($saved->id);
            $document = $this->documents->normalize($this->document('Winning text.'));
            $first->revise('Winner', 'winner', $document, 'Winning text.', true, true, '');
            $second->revise('Loser', 'loser', $document, 'Winning text.', true, true, '');
            $this->repository->save($first);
            try {
                $otherRepository->save($second);
                self::fail('Overlapping stale writes must fail at the ORM boundary.');
            } catch (EditConflict) {
            }
            $this->em->clear();
            self::assertSame('Winner', $this->editor->get($saved->id)->title);
        } finally {
            $other->close();
            $other->getConnection()->close();
        }
    }
}
