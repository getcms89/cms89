<?php

declare(strict_types=1);

namespace App\Tests\History\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\EditPosts;
use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Contracts\Event\PostDeleted;
use Cms89\Cms\Blog\Domain\TaxonomyTerm;
use Cms89\Cms\Blog\Infrastructure\History\PostRevisionSource;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaReferences;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrinePostRepository;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrineTaxonomyRepository;
use Cms89\Cms\Blog\Infrastructure\Persistence\PostTaxonomyReferences;
use Cms89\Cms\Blog\Infrastructure\Persistence\TaxonomyDirectory;
use Cms89\Cms\Content\Application\Editing\ContentPageEditor;
use Cms89\Cms\Content\Application\PageQueries;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Contracts\Event\PageDeleted;
use Cms89\Cms\Content\Contracts\PageSidebarPolicy;
use Cms89\Cms\Content\Infrastructure\History\PageRevisionSource;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\Content\Infrastructure\Persistence\DoctrinePageRepository;
use Cms89\Cms\History\Application\RestoreRevision;
use Cms89\Cms\History\Application\RevisionComparison;
use Cms89\Cms\History\Application\RevisionQueries;
use Cms89\Cms\History\Contracts\RevisionConflict;
use Cms89\Cms\History\Contracts\RevisionContentMissing;
use Cms89\Cms\History\Contracts\RevisionMissing;
use Cms89\Cms\History\Contracts\RevisionRecorder;
use Cms89\Cms\History\Infrastructure\Persistence\DeleteContentRevisions;
use Cms89\Cms\History\Infrastructure\Persistence\DoctrineRevisionRecorder;
use Cms89\Cms\History\Infrastructure\Persistence\DoctrineRevisionRepository;
use Cms89\Cms\History\Infrastructure\Sources\RegisteredRevisionSources;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\EventDispatcher\EventDispatcher;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class RevisionHistoryTest extends KernelTestCase
{
    private string $database;
    private EntityManager $em;
    private DocumentFormat $documents;
    private DoctrineRevisionRecorder $recorder;
    private DoctrineRevisionRepository $records;
    private DoctrinePageRepository $pages;
    private ContentPageEditor $pageEditor;
    private DoctrinePostRepository $posts;
    private EditPosts $postEditor;
    private RestoreRevision $restore;
    private RevisionQueries $history;

    protected function setUp(): void
    {
        self::bootKernel();
        $database = tempnam(sys_get_temp_dir(), 'cms89-history-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated history test database.');
        }
        $this->database = $database;
        $this->em = new EntityManager(
            TestDatabase::isolatedSqlite($database),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $connection = $this->em->getConnection();
        $this->documents = self::getContainer()->get(DocumentFormat::class);
        $this->recorder = new DoctrineRevisionRecorder($connection);
        $this->records = new DoctrineRevisionRepository($connection);
        $identity = new class implements CurrentIdentity {
            public function id(): ?string
            {
                return str_repeat('a', 32);
            }

            public function displayName(): ?string
            {
                return 'A writer';
            }

            public function username(): ?string
            {
                return 'a-writer';
            }

            public function email(): ?string
            {
                return 'writer@example.test';
            }
        };
        $events = new EventDispatcher();
        $deleteRevisions = new DeleteContentRevisions($connection);
        $events->addListener(PageDeleted::class, $deleteRevisions->pageDeleted(...));
        $events->addListener(PostDeleted::class, $deleteRevisions->postDeleted(...));
        $this->pages = new DoctrinePageRepository($this->em, new PageMediaReferences($connection), history: $this->recorder, identity: $identity, events: $events);
        $this->pageEditor = new ContentPageEditor($this->pages, $this->documents);
        $this->posts = new DoctrinePostRepository(
            $this->em, new PostMediaReferences($connection, $this->documents),
            taxonomies: new PostTaxonomyReferences($connection), history: $this->recorder, identity: $identity, events: $events,
        );
        $taxonomy = new TaxonomyDirectory(new DoctrineTaxonomyRepository($this->em));
        $this->postEditor = new EditPosts($this->posts, $this->documents, $taxonomy);
        $urls = self::getContainer()->get(UrlGeneratorInterface::class);
        $sources = new RegisteredRevisionSources([
            new PageRevisionSource($this->pageEditor, $urls),
            new PostRevisionSource($this->postEditor, $urls, $taxonomy),
        ]);
        $this->restore = new RestoreRevision($this->records, $sources);
        $this->history = new RevisionQueries($this->records, $sources);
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

    public function testRestoringADeletedSidebarVariationRecoversContentUsingTheThemeDefault(): void
    {
        $choice = ['mode' => 'variation', 'theme' => 'editorial', 'area' => 'mainSidebar', 'variationId' => str_repeat('f', 32)];
        $page = $this->pageEditor->save(bin2hex(random_bytes(16)), 0, 'Original', 'original', $this->document('Original recovery body'), sidebar: $choice);
        $original = $this->history->list('page', $page->id)[0];
        $page = $this->pageEditor->publish($page->id, $page->version);
        $page = $this->pageEditor->save($page->id, $page->version, 'Current', 'current', $this->document('Current private body'), sidebar: []);
        $policy = new class implements PageSidebarPolicy {
            public function validate(array $choice, ?string $pageId = null, ?string $routeKey = null, array $previous = []): array
            {
                if ([] !== $choice) {
                    throw new UserFacingError('The variation is no longer available.');
                }

                return [];
            }
        };
        $editor = new ContentPageEditor($this->pages, $this->documents, $policy);
        $source = new PageRevisionSource($editor, self::getContainer()->get(UrlGeneratorInterface::class), $policy);
        $source->restore($page->id, $page->version, $original->snapshot);
        $draft = $editor->get($page->id);
        self::assertSame('Original', $draft->title);
        self::assertSame([], $draft->sidebar);
        self::assertStringContainsString('Original recovery body', $this->documents->plainText($draft->document));
        self::assertSame($choice, $original->snapshot['sidebar']);
        self::assertSame($choice, (new PageQueries($this->pages))->publishedById($page->id)->sidebar);
    }

    public function testRestoringSidebarMetadataForARemovedPageReportsMissingContent(): void
    {
        $policy = $this->createStub(PageSidebarPolicy::class);
        $source = new PageRevisionSource(
            new ContentPageEditor($this->pages, $this->documents, $policy),
            self::getContainer()->get(UrlGeneratorInterface::class), $policy,
        );
        $this->expectException(RevisionContentMissing::class);
        $source->restore(str_repeat('e', 32), 1, [
            'title' => 'Removed page', 'slug' => 'removed-page',
            'document' => $this->document('Former content.'), 'sidebar' => [],
        ]);
    }

    public function testPageRestoreCreatesANewDraftWithAllSettingsAndPreservesTheLivePage(): void
    {
        $page = $this->pageEditor->save(
            bin2hex(random_bytes(16)), 0, 'First title', 'first-url', $this->document('First body'),
            false, false, ['title' => 'First search title', 'noIndex' => true],
        );
        $original = $this->history->list('page', $page->id)[0];
        self::assertSame(str_repeat('a', 32), $original->actorId);
        self::assertSame('draft', $original->status);
        $page = $this->pageEditor->save($page->id, $page->version, 'Live title', 'live-url', $this->document('Live body'), seo: ['description' => 'Live search text']);
        $page = $this->pageEditor->publish($page->id, $page->version);
        $page = $this->pageEditor->save($page->id, $page->version, 'Private replacement', 'private-url', $this->document('Private body'));
        $restored = ($this->restore)('page', $page->id, $original->id, $page->version);
        self::assertGreaterThan($page->version, $restored->version);
        $this->em->clear();
        $draft = $this->pageEditor->get($page->id);
        self::assertSame('First title', $draft->title);
        self::assertSame('first-url', $draft->slug);
        self::assertFalse($draft->showTitle);
        self::assertFalse($draft->showDate);
        self::assertSame('First search title', $draft->seo['title']);
        self::assertTrue($draft->seo['noIndex']);
        self::assertStringContainsString('First body', json_encode($draft->document));
        self::assertTrue($draft->hasUnpublishedChanges);
        $live = (new PageQueries($this->pages))->publishedBySlug('live-url');
        self::assertSame('Live title', $live->title);
        self::assertStringContainsString('Live body', json_encode($live->document));
        self::assertCount(5, $this->history->list('page', $page->id));
        self::assertSame($restored->version, $this->history->list('page', $page->id)[0]->version);
    }

    public function testPostRestoreIncludesFeaturedImageExcerptTaxonomiesAndSharingSettings(): void
    {
        $term = new TaxonomyTerm('category', 'Craft', 'craft');
        (new DoctrineTaxonomyRepository($this->em))->save($term);
        $image = ['src' => '/media/images/'.str_repeat('b', 64).'.png', 'alt' => 'Original image'];
        $post = $this->postEditor->save(
            bin2hex(random_bytes(16)), 0, 'Original post', 'original-post', $this->document('Original story'),
            false, false, 'Original summary', $image, [$term->getId()],
            ['socialTitle' => 'Original share title'],
        );
        $revision = $this->history->list('post', $post->id)[0];
        $post = $this->postEditor->save($post->id, $post->version, 'Live post', 'live-post', $this->document('Live story'), excerpt: 'Live summary');
        $post = $this->postEditor->publish($post->id, $post->version);
        ($this->restore)('post', $post->id, $revision->id, $post->version);
        $this->em->clear();
        $draft = $this->postEditor->get($post->id);
        self::assertSame('Original post', $draft->title);
        self::assertSame('Original summary', $draft->excerpt);
        self::assertSame('Original image', $draft->featuredImage['alt']);
        self::assertSame([$term->getId()], $draft->taxonomyIds);
        self::assertSame('Original share title', $draft->seo['socialTitle']);
        self::assertFalse($draft->showTitle);
        self::assertFalse($draft->showDate);
        $live = (new PostQueries($this->posts))->publishedBySlug('live-post');
        self::assertSame('Live post', $live->title);
        self::assertSame('Live summary', $live->excerpt);
        self::assertNull($live->featuredImage);
        self::assertSame([], $live->taxonomyIds);
        self::assertSame('Category: Craft', $this->history->current('post', $post->id)->valueLabels['taxonomyIds'][$term->getId()]);
    }

    public function testStaleRestoreCannotOverwriteANewerDraft(): void
    {
        $page = $this->pageEditor->save(bin2hex(random_bytes(16)), 0, 'Original', 'original', $this->document('Original'));
        $revision = $this->history->list('page', $page->id)[0];
        $latest = $this->pageEditor->save($page->id, $page->version, 'Latest', 'latest', $this->document('Latest'));
        try {
            ($this->restore)('page', $page->id, $revision->id, $page->version);
            self::fail('Stale restores must be rejected.');
        } catch (RevisionConflict) {
        }
        self::assertEquals($latest, $this->pageEditor->get($page->id));
        self::assertCount(2, $this->history->list('page', $page->id));
    }

    public function testRevisionsAreScopedToTheirContentAndDeletedContentCannotBeRestored(): void
    {
        $page = $this->pageEditor->save(bin2hex(random_bytes(16)), 0, 'First', 'first', $this->document('First'));
        $revision = $this->history->list('page', $page->id)[0];
        $other = $this->pageEditor->save(bin2hex(random_bytes(16)), 0, 'Second', 'second', $this->document('Second'));
        foreach ([
            fn () => $this->history->get('page', $other->id, $revision->id),
            fn () => ($this->restore)('page', $other->id, $revision->id, $other->version),
        ] as $action) {
            try {
                $action();
                self::fail('A revision cannot belong to another document.');
            } catch (RevisionMissing) {
            }
        }
        $post = $this->postEditor->save($page->id, 0, 'Post sharing the ID', 'shared-id', $this->document('Post body'));
        $this->pages->remove($this->pages->find($page->id));
        self::assertSame([], $this->records->forContent('page', $page->id));
        self::assertCount(1, $this->records->forContent('post', $post->id));

        $this->posts->remove($this->posts->find($post->id));
        self::assertSame([], $this->records->forContent('post', $post->id));
        self::assertCount(1, $this->records->forContent('page', $other->id));
        $this->expectException(RevisionContentMissing::class);
        ($this->restore)('page', $page->id, $revision->id, $page->version);
    }

    public function testDeletionRollsBackWhenItsRevisionsCannotBeRemoved(): void
    {
        $page = $this->pageEditor->save(bin2hex(random_bytes(16)), 0, 'Private page', 'private-page', $this->document('Private draft'));
        $this->em->getConnection()->executeStatement("CREATE TRIGGER fail_history_removal BEFORE DELETE ON history_revisions BEGIN SELECT RAISE(ABORT, 'Revision storage unavailable'); END");

        try {
            $this->pages->remove($this->pages->find($page->id));
            self::fail('The page removal must fail if its revisions cannot be removed.');
        } catch (\Doctrine\DBAL\Exception\DriverException $error) {
            self::assertStringContainsString('Revision storage unavailable', $error->getMessage());
        }

        self::assertSame('Private page', $this->pageEditor->get($page->id)->title);
        self::assertCount(1, $this->records->forContent('page', $page->id));
    }

    public function testHistoryRetainsFiftyImmutableVersionsPerDocument(): void
    {
        $id = bin2hex(random_bytes(16));
        for ($version = 1; $version <= 53; ++$version) {
            $this->recorder->capture('page', $id, $version, ['title' => 'Version '.$version]);
        }
        $this->recorder->capture('page', $id, 53, ['title' => 'Must not replace the saved version']);
        $records = $this->records->forContent('page', $id);
        self::assertCount(50, $records);
        self::assertSame(53, $records[0]->contentVersion);
        self::assertSame(4, $records[49]->contentVersion);
        self::assertSame('Version 53', $records[0]->snapshot['title']);
        self::assertSame([], $this->records->forContent('post', $id));
        self::assertSame(50, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM history_revisions'));
    }

    public function testCaptureFailureRollsBackTheContentAndItsMediaReferencesTogether(): void
    {
        $failure = new class implements RevisionRecorder {
            public function capture(string $type, string $id, int $version, array $snapshot, ?string $actorId = null, string $status = 'draft'): void
            {
                throw new \RuntimeException('History storage unavailable');
            }
        };
        $editor = new ContentPageEditor(
            new DoctrinePageRepository($this->em, new PageMediaReferences($this->em->getConnection()), history: $failure),
            $this->documents,
        );
        $document = $this->document('Image story');
        $document['content'][] = ['type' => 'image', 'attrs' => ['src' => '/media/images/'.str_repeat('c', 64).'.png', 'alt' => 'A picture']];
        try {
            $editor->save(bin2hex(random_bytes(16)), 0, 'Atomic save', 'atomic-save', $document);
            self::fail('A failed capture must prevent the draft from committing.');
        } catch (\RuntimeException $e) {
            self::assertSame('History storage unavailable', $e->getMessage());
        }
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM content_pages'));
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM content_media_references'));
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM history_revisions'));
    }

    public function testComparisonDescribesTextFormattingAndLayoutChanges(): void
    {
        $before = ['title' => 'Before', 'slug' => 'before', 'document' => $this->document('Same words'), 'showTitle' => true, 'showDate' => true];
        $after = [...$before, 'title' => 'After', 'showTitle' => false];
        $after['document']['content'][0]['content'][0]['marks'] = [['type' => 'bold']];
        $rows = (new RevisionComparison($this->documents))->compare($before, $after);
        $fields = array_column($rows, null, 'label');
        self::assertFalse($fields['Content']['changed']);
        self::assertTrue($fields['Title']['changed']);
        self::assertTrue($fields['Block layout and formatting']['changed']);
        self::assertStringContainsString('Bold', $fields['Block layout and formatting']['after']);
        self::assertSame('No', $fields['Show title']['after']);
    }

    public function testMovingFormattingBetweenIdenticalWordsChangesTheLayout(): void
    {
        $word = ['type' => 'text', 'text' => 'same'];
        $bold = $word + ['marks' => [['type' => 'bold']]];
        $space = ['type' => 'text', 'text' => ' '];
        $before = $after = ['document' => $this->document('same same')];
        $before['document']['content'][0]['content'] = [$bold, $space, $word];
        $after['document']['content'][0]['content'] = [$word, $space, $bold];
        $fields = array_column((new RevisionComparison($this->documents))->compare($before, $after), null, 'label');
        self::assertFalse($fields['Content']['changed']);
        self::assertTrue($fields['Block layout and formatting']['changed']);
    }

    private function document(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }
}
