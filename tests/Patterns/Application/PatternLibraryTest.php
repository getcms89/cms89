<?php

declare(strict_types=1);

namespace App\Tests\Patterns\Application;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Content\Application\Editing\ContentPageEditor;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\Content\Infrastructure\Persistence\DoctrinePageRepository;
use Cms89\Cms\Patterns\Application\SavedPatterns;
use Cms89\Cms\Patterns\Contracts\PatternConflict;
use Cms89\Cms\Patterns\Contracts\PatternMissing;
use Cms89\Cms\Patterns\Infrastructure\Media\PatternMediaUsageProvider;
use Cms89\Cms\Patterns\Infrastructure\Persistence\DoctrinePatternRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class PatternLibraryTest extends KernelTestCase
{
    use CreatesDocuments;

    private string $database;
    private EntityManager $em;
    private DocumentFormat $documents;
    private DoctrinePatternRepository $repository;
    private SavedPatterns $patterns;

    protected function setUp(): void
    {
        self::bootKernel();
        $database = tempnam(sys_get_temp_dir(), 'cms89-patterns-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated pattern test database.');
        }
        $this->database = $database;
        $this->em = $this->entityManager();
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $this->documents = self::getContainer()->get(DocumentFormat::class);
        $this->repository = new DoctrinePatternRepository($this->em, $this->documents, new RetiredVersions($this->em->getConnection()));
        $this->patterns = new SavedPatterns($this->repository, $this->documents);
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

    public function testSavedPatternsReloadWithNormalizedRichContentAndLightweightSearchResults(): void
    {
        $document = $this->document('Call to action');
        $document['content'][0]['content'][0]['marks'] = [['type' => 'bold']];
        $document['content'][] = ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'A heading']]];
        $saved = $this->patterns->save(null, 0, '  Newsletter signup  ', $document);
        self::assertSame('Newsletter signup', $saved->name);
        self::assertSame(1, $saved->version);
        self::assertSame(2, $saved->blocks);
        self::assertSame($this->documents->normalize($document), $saved->document);
        $this->em->clear();
        self::assertEquals($saved, $this->patterns->get($saved->id));
        $page = $this->patterns->search('NEWSLETTER');
        self::assertSame(1, $page->total);
        self::assertSame($saved->id, $page->items[0]->id);
        self::assertNull($page->items[0]->document);
    }

    public function testSearchPaginationHasStableIndependentPagesAndBoundedResults(): void
    {
        foreach (['Welcome', 'Welcome hero', 'Welcome footer', 'Welcome card', 'Contact'] as $name) {
            $this->patterns->save(null, 0, $name, $this->document($name));
        }
        $first = $this->patterns->search(' welcome ', 0, 2);
        $second = $this->patterns->search('welcome', 2, 2);
        self::assertSame(4, $first->total);
        self::assertCount(2, $first->items);
        self::assertCount(2, $second->items);
        self::assertCount(4, array_unique(array_column([...$first->items, ...$second->items], 'id')));
        self::assertSame(array_column($first->items, 'id'), array_column($this->patterns->search('welcome', 0, 2)->items, 'id'));
        self::assertSame([], $this->patterns->search('welcome', 4, 2)->items);
    }

    public function testSearchTreatsSqlWildcardCharactersAsLiteralPatternNames(): void
    {
        $literal = $this->patterns->save(null, 0, 'Offer 100%_done!', $this->document('A special offer'));
        $this->patterns->save(null, 0, 'Offer 100percent done', $this->document('Another offer'));
        foreach (['100%_', '%', '_', '!'] as $search) {
            $page = $this->patterns->search($search);
            self::assertSame(1, $page->total, 'Search should match literal characters: '.$search);
            self::assertSame($literal->id, $page->items[0]->id);
        }
    }

    #[DataProvider('invalidSearches')]
    public function testInvalidSearchArgumentsAreRejected(string $search, int $offset, int $limit): void
    {
        $this->expectException(UserFacingError::class);
        $this->patterns->search($search, $offset, $limit);
    }

    public static function invalidSearches(): iterable
    {
        yield [str_repeat('a', 101), 0, 24];
        yield ['', -1, 24];
        yield ['', 100001, 24];
        yield ['', 0, 0];
        yield ['', 0, 51];
    }

    public function testRenamingUpdatingOrRemovingAPatternNeverChangesInsertedPageCopies(): void
    {
        $saved = $this->patterns->save(null, 0, 'Reusable intro', $this->document('Original introduction'));
        $pageEditor = new ContentPageEditor(
            new DoctrinePageRepository($this->em, new PageMediaReferences($this->em->getConnection())),
            $this->documents,
        );
        $page = $pageEditor->save(bin2hex(random_bytes(16)), 0, 'Page with copy', 'copy-page', $saved->document);
        $saved = $this->patterns->rename($saved->id, $saved->version, 'Renamed intro');
        self::assertSame('Renamed intro', $saved->name);
        $saved = $this->patterns->save($saved->id, $saved->version, $saved->name, $this->document('Changed library introduction'));
        $this->patterns->remove($saved->id, $saved->version);
        self::assertSame($saved->version, (new RetiredVersions($this->em->getConnection()))->highest('content_patterns'));
        $this->em->clear();
        self::assertSame('Original introduction', $pageEditor->get($page->id)->document['content'][0]['content'][0]['text']);
        self::assertSame(0, $this->patterns->search()->total);
        $this->expectException(PatternMissing::class);
        $this->patterns->get($saved->id);
    }

    public function testStaleUpdatesRenamesAndDeletesCannotOverwriteTheLatestPattern(): void
    {
        $first = $this->patterns->save(null, 0, 'Original', $this->document('Original'));
        $latest = $this->patterns->save($first->id, $first->version, 'Latest', $this->document('Latest'));
        foreach ([
            fn () => $this->patterns->rename($first->id, $first->version, 'Stale name'),
            fn () => $this->patterns->save($first->id, $first->version, 'Stale document', $this->document('Stale')),
            fn () => $this->patterns->remove($first->id, $first->version),
        ] as $action) {
            try {
                $action();
                self::fail('Stale writes must be rejected.');
            } catch (PatternConflict) {
            }
        }
        self::assertEquals($latest, $this->patterns->get($latest->id));
    }

    public function testPatternImagesAreProtectedAsDraftUsesAndReferencesFollowEditsAndRemoval(): void
    {
        $first = str_repeat('a', 64).'.png';
        $second = str_repeat('b', 64).'.png';
        $usage = new PatternMediaUsageProvider($this->em->getConnection());
        $document = $this->document('Picture pattern');
        $image = ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$first, 'alt' => 'First picture']];
        $document['content'][] = $image;
        $document['content'][] = $image;
        $saved = $this->patterns->save(null, 0, 'Pictures', $document);
        $uses = $usage->forAssets([$first]);
        self::assertCount(1, $uses);
        self::assertSame('pattern', $uses[0]->type);
        self::assertSame($saved->id, $uses[0]->id);
        self::assertTrue($uses[0]->draft);
        self::assertFalse($uses[0]->published);
        self::assertFalse($usage->isPublished($first));
        self::assertSame([], $usage->forContent('page', $saved->id));
        self::assertSame([], $usage->forAssets([]));
        $replacement = $this->document('Replacement');
        $replacement['content'][] = ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$second, 'alt' => 'Second picture']];
        $saved = $this->patterns->save($saved->id, $saved->version, 'Changed pictures', $replacement);
        self::assertSame([], $usage->forAssets([$first]));
        self::assertSame('Changed pictures', $usage->forContent('pattern', $saved->id)[0]->title);
        self::assertCount(1, $usage->forAssets([$second]));
        $this->patterns->remove($saved->id, $saved->version);
        self::assertSame([], $usage->all());
    }

    public function testUnsafeDocumentsEmptySelectionsAndInvalidNamesNeverPersist(): void
    {
        $unsafe = $this->document('Unsafe link');
        $unsafe['content'][0]['content'][0]['marks'] = [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]];
        foreach ([
            fn () => $this->patterns->save(null, 0, 'Unsafe', $unsafe),
            fn () => $this->patterns->save(null, 0, 'Empty', ['version' => 1, 'type' => 'doc', 'content' => []]),
            fn () => $this->patterns->save(null, 0, '  ', $this->document('A paragraph')),
            fn () => $this->patterns->save(null, 0, str_repeat('x', 121), $this->document('A paragraph')),
        ] as $action) {
            try {
                $action();
                self::fail('Invalid patterns must be rejected.');
            } catch (UserFacingError) {
            }
        }
        self::assertSame(0, $this->patterns->search()->total);
    }

    public function testConcurrentWritersAreRejectedAtThePersistenceBoundary(): void
    {
        $saved = $this->patterns->save(null, 0, 'Original', $this->document('Original'));
        $other = $this->entityManager();
        try {
            $otherRepository = new DoctrinePatternRepository($other, $this->documents, new RetiredVersions($other->getConnection()));
            $first = $this->repository->find($saved->id);
            $second = $otherRepository->find($saved->id);
            $first->revise('Winner', $this->document('Winning text'));
            $second->revise('Loser', $this->document('Stale text'));
            $this->repository->save($first);
            try {
                $otherRepository->save($second);
                self::fail('Optimistic locking must reject overlapping writers.');
            } catch (PatternConflict) {
            }
            $this->em->clear();
            self::assertSame('Winner', $this->patterns->get($saved->id)->name);
        } finally {
            $other->close();
            $other->getConnection()->close();
        }
    }

    private function entityManager(): EntityManager
    {
        return new EntityManager(
            TestDatabase::isolatedSqlite($this->database),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
    }
}
