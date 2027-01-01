<?php

declare(strict_types=1);

namespace App\Tests\History\Application;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\EditPosts;
use Cms89\Cms\Blog\Application\ManageSeries;
use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Contracts\Event\PostDeleted;
use Cms89\Cms\Blog\Domain\Series;
use Cms89\Cms\Blog\Domain\TaxonomyTerm;
use Cms89\Cms\Blog\Infrastructure\History\PostRevisionSource;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaReferences;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrinePostRepository;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrineSeries;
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
use Cms89\Cms\History\Application\TextChanges;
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
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\EventDispatcher\EventDispatcher;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\String\Slugger\AsciiSlugger;

final class RevisionHistoryTest extends KernelTestCase
{
    use CreatesDocuments;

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
        $this->em = new EntityManager(
            TestDatabase::isolatedSqlite(':memory:'),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $connection = $this->em->getConnection();
        $this->documents = self::getContainer()->get(DocumentFormat::class);
        $this->recorder = new DoctrineRevisionRecorder($connection);
        $this->records = new DoctrineRevisionRepository($connection);
        $identity = new class implements CurrentIdentity {
            public function id(): string
            {
                return str_repeat('a', 32);
            }

            public function displayName(): string
            {
                return 'A writer';
            }

            public function username(): string
            {
                return 'a-writer';
            }

            public function email(): string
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
        $taxonomy = new TaxonomyDirectory(new DoctrineTaxonomyRepository($this->em, new RetiredVersions($this->em->getConnection())));
        $series = new ManageSeries(new DoctrineSeries($this->em, new RetiredVersions($connection)), new AsciiSlugger());
        $this->postEditor = new EditPosts($this->posts, $this->documents, $taxonomy, $series);
        $urls = self::getContainer()->get(UrlGeneratorInterface::class);
        $sources = new RegisteredRevisionSources([
            new PageRevisionSource($this->pageEditor, $urls),
            new PostRevisionSource($this->postEditor, $this->em, $urls, $taxonomy, $series),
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
        parent::tearDown();
    }

    public function testSummaryIgnoresEquivalentLegacySettingsAndIdentifiesRealChanges(): void
    {
        $comparison = new RevisionComparison($this->documents);
        $choice = ['mode' => 'none', 'area' => 'mainSidebar', 'theme' => 'editorial'];
        $legacy = ['document' => $this->document('Story'), 'sidebar' => $choice];
        $current = [...$legacy, 'sidebar' => ['areas' => ['mainSidebar' => $choice]]];
        self::assertSame('No content edits', $comparison->summary($legacy, $current));
        self::assertSame('Sidebar', $comparison->summary($legacy, [...$current, 'sidebar' => []]));

        $before = ['document' => $this->document('Story'), 'reading' => []];
        $after = [...$before, 'reading' => ['seriesId' => null, 'showToc' => false], 'showTitle' => true, 'showDate' => true];
        self::assertSame('No content edits', $comparison->summary($before, $after));
        self::assertSame('Reading options', $comparison->summary($before, [...$after, 'reading' => ['showToc' => true]]));
        self::assertSame('Title visibility', $comparison->summary($before, [...$after, 'showTitle' => false]));
        self::assertSame('No content edits', $comparison->summary([], ['sidebar' => []]));
    }

    public function testMovingALineBetweenCodeBlocksShowsTheChangedBoundary(): void
    {
        $block = static fn (string $text): array => ['type' => 'codeBlock', 'content' => [['type' => 'text', 'text' => $text]]];
        $before = ['document' => $this->documents->normalize(['version' => 1, 'type' => 'doc', 'content' => [$block("first\nsecond"), $block('third')]])];
        $after = ['document' => $this->documents->normalize(['version' => 1, 'type' => 'doc', 'content' => [$block('first'), $block("second\nthird")]])];
        $comparison = new RevisionComparison($this->documents);
        self::assertSame('Content', $comparison->summary($before, $after));
        $content = array_column($comparison->highlighted($before, $after, []), null, 'label')['Content'];
        self::assertTrue($content['changed']);
        self::assertMatchesRegularExpression('/first.*second.*── Block ──.*third/s', $content['before']);
        self::assertMatchesRegularExpression('/first.*── Block ──.*second.*third/s', $content['after']);
        self::assertContains('added', array_column($content['parts'], 'kind'));

        $before['document']['content'][] = $this->document('Old')['content'][0];
        $after['document']['content'][] = $this->document('New')['content'][0];
        $content = array_column($comparison->highlighted($before, $after, []), null, 'label')['Content'];
        self::assertMatchesRegularExpression('/first.*second.*── Block ──.*third.*Old/s', $content['before']);
        self::assertMatchesRegularExpression('/first.*── Block ──.*second.*third.*New/s', $content['after']);

        $after['document']['content'][0]['attrs']['language'] = 'php';
        $fields = array_column($comparison->compare($before, $after), null, 'label');
        self::assertTrue($fields['Content']['changed']);
        self::assertTrue($fields['Block layout and formatting']['changed']);
    }

    public function testInsertingAParagraphBeforeMultilineContentLeavesTheRestAligned(): void
    {
        $nodes = [['type' => 'codeBlock', 'content' => [['type' => 'text', 'text' => "one\ntwo"]]]];
        foreach (range(1, 800) as $index) {
            $nodes[] = $this->document("Paragraph $index: Unchanged words.")['content'][0];
        }
        $before = ['document' => $this->documents->normalize(['version' => 1, 'type' => 'doc', 'content' => $nodes])];
        $after = $before;
        array_unshift($after['document']['content'], $this->document('Introduction')['content'][0]);
        $fields = (new RevisionComparison($this->documents))->highlighted($before, $after, []);
        $parts = array_column($fields, null, 'label')['Content']['parts'];
        self::assertSame(['added', 'same'], array_column($parts, 'kind'));
        self::assertSame(800, substr_count($parts[1]['text'], 'Unchanged words.'));

        $after = $before;
        $after['document']['content'][799] = $this->document('Late edit')['content'][0];
        array_splice($after['document']['content'], 5, 0, [
            $this->document('First insertion')['content'][0],
            $this->document('Second insertion')['content'][0],
        ]);
        foreach ([[$before, $after], [$after, $before]] as [$from, $to]) {
            $fields = (new RevisionComparison($this->documents))->highlighted($from, $to, []);
            $content = array_column($fields, null, 'label')['Content'];
            $runs = ['same' => '', 'before' => '', 'after' => ''];
            foreach ($content['parts'] as $part) {
                if ('same' === $part['kind']) {
                    $runs['same'] .= $part['text'];
                }
                if ('added' !== $part['kind']) {
                    $runs['before'] .= $part['text'];
                }
                if ('removed' !== $part['kind']) {
                    $runs['after'] .= $part['text'];
                }
            }
            self::assertSame(799, substr_count($runs['same'], 'Unchanged words.'));
            self::assertSame($content['before'], $runs['before']);
            self::assertSame($content['after'], $runs['after']);
        }
    }

    public function testBlankBlocksDoNotAnchorUnrelatedParagraphs(): void
    {
        $separator = "\n── Block ──\n";
        $before = ["one\ntwo"];
        foreach (range(1, 600) as $index) {
            $before[] = "Paragraph $index words.";
            $before[] = '';
        }
        $after = $before;
        $after[1197] = 'Changed';
        array_splice($after, 5, 0, ['First', '', 'Second', '']);
        $parts = TextChanges::between(implode($separator, $before), implode($separator, $after), $separator);
        $same = array_filter($parts, static fn (array $part): bool => 'same' === $part['kind']);
        self::assertSame(599, substr_count(implode('', array_column($same, 'text')), ' words.'));
    }

    public function testWhitespaceInCodeDoesNotIncludeDisplayIndentation(): void
    {
        $comparison = new RevisionComparison($this->documents);
        $source = static fn (string $text): array => ['document' => ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'codeBlock', 'content' => [['type' => 'text', 'text' => $text]]],
        ]]];
        foreach (["\n", '  '] as $insert) {
            $fields = $comparison->highlighted($source("one\ntwo"), $source("one\n".$insert.'two'), []);
            $parts = array_column($fields, null, 'label')['Content']['parts'];
            self::assertSame(['same', 'added', 'same'], array_column($parts, 'kind'));
            self::assertSame($insert, $parts[1]['text']);
        }
    }

    public function testCategoryNameMatchingADisambiguatedLabelAndPostSlug(): void
    {
        $base = ['document' => $this->document('Article'), 'excerpt' => ''];
        $fields = (new RevisionComparison($this->documents))->highlighted(
            $base + ['taxonomyIds' => ['a', 'b'], 'slug' => 'spring'],
            $base + ['taxonomyIds' => ['a', 'c'], 'slug' => 'summer'],
            ['taxonomyIds' => ['a' => 'Category: Garden', 'b' => 'Category: Garden', 'c' => 'Category: Garden (local)'],
                'taxonomySlugs' => ['a' => 'overseas', 'b' => 'local', 'c' => 'third']],
        );
        $rows = array_column($fields, null, 'label');
        self::assertSame('spring', $rows['Slug']['before']);
        self::assertSame('summer', $rows['Slug']['after']);
        self::assertContains('added', array_column($rows['Categories and tags']['parts'], 'kind'));
        self::assertStringContainsString('third', $rows['Categories and tags']['after']);
    }

    public function testSidebarChangesIdentifyThemesAndVariationsWithMatchingPrefixes(): void
    {
        $comparison = new RevisionComparison($this->documents);
        $choice = ['mode' => 'none', 'area' => 'mainSidebar', 'theme' => 'editorial'];
        $before = ['document' => $this->document('Story'), 'sidebar' => $choice];
        $after = [...$before, 'sidebar' => [...$choice, 'theme' => 'evergreen']];
        $sidebar = array_column($comparison->highlighted($before, $after, []), null, 'label')['Page sidebar'];
        self::assertTrue($sidebar['changed']);
        self::assertStringContainsString('editorial', $sidebar['before']);
        self::assertStringContainsString('evergreen', $sidebar['after']);

        $before['sidebar'] = [...$choice, 'mode' => 'variation', 'variationId' => str_repeat('a', 32)];
        $after['sidebar'] = [...$before['sidebar'], 'variationId' => str_repeat('a', 31).'b'];
        $sidebar = array_column($comparison->highlighted($before, $after, []), null, 'label')['Page sidebar'];
        self::assertTrue($sidebar['changed']);
        self::assertStringContainsString($after['sidebar']['variationId'], $sidebar['after']);
    }

    public function testMultilineSeoAndImageDimensionsRemainDistinct(): void
    {
        $comparison = new RevisionComparison($this->documents);
        $image = ['src' => '/media/images/'.str_repeat('a', 64).'.jpg', 'naturalWidth' => 600, 'naturalHeight' => 600];
        $document = $this->documents->normalize(['version' => 1, 'type' => 'doc', 'content' => [['type' => 'image', 'attrs' => $image]]]);
        $before = ['document' => $document, 'seo' => ['description' => "A\nSocial Title: B", 'socialTitle' => 'C']];
        $after = ['document' => $document, 'seo' => ['description' => 'A', 'socialTitle' => "B\nSocial Title: C"]];
        $after['document']['content'][0]['attrs']['naturalWidth'] = 1200;
        $rows = array_column($comparison->highlighted($before, $after, []), null, 'label');
        foreach (['Block layout and formatting', 'SEO and sharing'] as $label) {
            self::assertTrue($rows[$label]['changed']);
            self::assertContains('added', array_column($rows[$label]['parts'], 'kind'));
        }
    }

    public function testLinkedGalleryPreviewBatchesDistinctImagesOnlyInPreview(): void
    {
        $media = $this->createMock(\Cms89\Cms\Media\Contracts\ImageAvailability::class);
        $galleries = new \Cms89\Cms\History\Application\RevisionGalleries($media);
        $ids = array_map(static fn (int $i): string => hash('sha256', (string) $i).'.jpg', range(1, 1800));
        $nodes = [];
        foreach (array_chunk($ids, 20) as $batch) {
            $nodes[] = ['type' => 'gallery', 'attrs' => ['galleryId' => str_repeat('b', 32),
                'images' => array_map(static fn (string $id): array => ['src' => '/media/images/'.$id], $batch),
            ]];
        }
        $nodes[] = $nodes[0];
        $document = $this->documents->normalize(['version' => 1, 'type' => 'doc', 'content' => $nodes]);
        $media->expects(self::once())->method('availableImages')->with($ids)->willReturn([$ids[0] => true]);
        self::assertCount(1800, $galleries->linkedImages($document, false));
        $available = $galleries->linkedImages($document, true);
        self::assertCount(1800, $available);
        self::assertSame(['/media/images/'.$ids[0]], array_keys(array_filter($available)));
    }

    public function testLongArticlesKeepLocalEditsAndUnchangedParagraphs(): void
    {
        $paragraph = str_repeat('word ', 26000);
        self::assertSame([
            ['kind' => 'same', 'text' => $paragraph],
            ['kind' => 'added', 'text' => '!'],
        ], TextChanges::between($paragraph, $paragraph.'!'));

        $parts = TextChanges::between("First old.\n".$paragraph."\nThird old.", "First new.\n".$paragraph."\nThird new.");
        self::assertSame(['same', 'removed', 'added', 'same', 'removed', 'added', 'same'], array_column($parts, 'kind'));
        self::assertSame(".\n".$paragraph."\nThird ", $parts[3]['text']);
        self::assertSame('new', $parts[5]['text']);

        $run = str_repeat('a', 65000);
        $parts = TextChanges::between($run.'x'.$run, $run.'y'.$run);
        self::assertSame([$run, 'x', 'y', $run], array_column($parts, 'text'));
    }

    public function testLongInsertionAndFinalEditKeepTheMiddleAlignedInBothDirections(): void
    {
        $middle = implode(' ', array_map(static fn (int $i): string => 'word'.$i, range(1, 15000))).' ';
        $intro = str_repeat('added ', 30);
        $before = $middle.'old';
        $after = $intro.$middle.'new';
        $parts = TextChanges::between($before, $after);
        self::assertSame(['added', 'same', 'removed', 'added'], array_column($parts, 'kind'));
        self::assertSame([$intro, $middle, 'old', 'new'], array_column($parts, 'text'));
        self::assertSame(TextChanges::reversed($parts), TextChanges::between($after, $before));
    }

    public function testListPunctuationDoesNotOutrankUnchangedWords(): void
    {
        $middle = 'pears, oranges, peaches, cherries, plums, berries and ';
        $before = 'Apples, '.$middle.'figs.';
        $after = 'Apples, lemons, '.$middle.'grapes.';
        $parts = TextChanges::between($before, $after);
        self::assertSame(['same', 'added', 'same', 'removed', 'added', 'same'], array_column($parts, 'kind'));
        self::assertSame(['Apples, ', 'lemons, ', $middle, 'figs', 'grapes', '.'], array_column($parts, 'text'));
        self::assertSame(TextChanges::reversed($parts), TextChanges::between($after, $before));
    }

    public function testRepeatedSentencesKeepUnchangedDestinationsTogether(): void
    {
        $prefix = 'At this station take a picture of the ';
        $destinations = explode(' ', 'bridge town boats castle statue forest church square mayor cathedral lake school park canal river stadium palace gardens tower fort');
        $sentences = static fn (array $names): string => $prefix.implode('. '.$prefix, $names);
        $before = $sentences($destinations);
        array_splice($destinations, 1, 0, ['street', 'garden', 'market']);
        array_splice($destinations, -3);
        $after = $sentences($destinations);
        $parts = TextChanges::between($before, $after);
        self::assertSame(['same', 'added', 'same', 'removed'], array_column($parts, 'kind'));
        self::assertStringStartsWith('town', $parts[2]['text']);
        self::assertStringEndsWith('palace', $parts[2]['text']);
        self::assertSame(TextChanges::reversed($parts), TextChanges::between($after, $before));
    }

    public function testHardBreakAndLiteralNewlineAreDistinct(): void
    {
        $paragraph = static fn (string $first, string $last): array => ['document' => ['type' => 'doc', 'version' => 1, 'content' => [
            ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => $first], ['type' => 'hardBreak'], ['type' => 'text', 'text' => $last],
            ]],
        ]]];
        $fields = (new RevisionComparison($this->documents))->highlighted($paragraph("red\ngreen", 'blue'), $paragraph('red', "green\nblue"), []);
        $layout = array_column($fields, null, 'label')['Block layout and formatting'];
        self::assertTrue($layout['changed']);
        self::assertStringContainsString('Hard Break (line 2)', $layout['before']);
        self::assertStringContainsString('Hard Break (line 1)', $layout['after']);
    }

    public function testFormattingMovingToAnInsertedWordOfTheSameLengthIsVisible(): void
    {
        $comparison = new RevisionComparison($this->documents);
        foreach (['strike', 'bold', 'italic', 'underline', 'code', 'subscript', 'superscript', 'highlight', 'textColor'] as $kind) {
            $mark = ['type' => $kind, 'attrs' => ['tone' => 'blue']];
            $phrase = function (string $word, string $suffix) use ($mark): array {
                $document = $this->document('Please ');
                $document['content'][0]['content'][] = ['type' => 'text', 'text' => $word, 'marks' => [$mark]];
                $document['content'][0]['content'][] = ['type' => 'text', 'text' => $suffix];

                return ['document' => $document];
            };
            $fields = $comparison->highlighted($phrase('renew', ' today.'), $phrase('never', ' renew today.'), []);
            $layout = array_column($fields, null, 'label')['Block layout and formatting'];
            self::assertTrue($layout['changed'], $kind);
            self::assertStringContainsString('“renew”', $layout['before']);
            self::assertStringContainsString('“never”', $layout['after']);
        }
    }

    public function testLinkMovingToAnInsertedWordOfTheSameLengthIsVisible(): void
    {
        $linked = static fn (string $label, string $rest): array => ['document' => ['type' => 'doc', 'version' => 1, 'content' => [
            ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => $label, 'marks' => [['type' => 'link', 'attrs' => ['href' => '/terms']]]],
                ['type' => 'text', 'text' => $rest],
            ]],
        ]]];
        $fields = (new RevisionComparison($this->documents))->highlighted($linked('terms', ' apply.'), $linked('these', ' terms apply.'), []);
        $layout = array_column($fields, null, 'label')['Block layout and formatting'];
        self::assertTrue($layout['changed']);
        self::assertStringContainsString('“terms”', $layout['before']);
        self::assertStringContainsString('“these”', $layout['after']);
    }

    public function testBalancedInsertionsAndDeletionsKeepRepeatedPhrasesAligned(): void
    {
        foreach ([['flour', 'sugar', 'oats', 'cream'], array_map(static fn (int $i): string => "ingredient$i", range(1, 796))] as $ingredients) {
            $prefix = '1 cup milk, 1 cup ';
            $middle = implode(', 1 cup ', $ingredients);
            $removed = ', 1 cup rice, 1 cup water, 1 cup yogurt';
            $added = 'peaches, 1 cup cherries, 1 cup pears, 1 cup ';
            $before = $prefix.$middle.$removed;
            $after = $prefix.$added.$middle;
            $parts = TextChanges::between($before, $after);
            self::assertSame(['same', 'added', 'same', 'removed'], array_column($parts, 'kind'));
            self::assertSame([$prefix, $added, $middle, $removed], array_column($parts, 'text'));
            self::assertSame(TextChanges::reversed($parts), TextChanges::between($after, $before));
        }
    }

    public function testRepeatedPhrasesAlignOnTheUnchangedIngredients(): void
    {
        $middle = 'flour, 1 cup sugar, 1 cup cream and add ';
        $before = 'Mix 1 cup '.$middle.'vanilla.';
        $after = 'Mix 1 cup butter, 1 cup '.$middle.'cinnamon.';
        $parts = TextChanges::between($before, $after);
        self::assertSame(['same', 'added', 'same', 'removed', 'added', 'same'], array_column($parts, 'kind'));
        self::assertSame(['Mix 1 cup ', 'butter, 1 cup ', $middle, 'vanilla', 'cinnamon', '.'], array_column($parts, 'text'));
        self::assertSame(TextChanges::reversed($parts), TextChanges::between($after, $before));

        $ingredients = array_map(static fn (int $i): string => "1 cup ingredient$i", range(1, 800));
        $before = implode(', ', $ingredients);
        $ingredients[799] = '1 cup butter';
        foreach ([3, 10, 50] as $count) {
            $after = $ingredients;
            array_splice($after, 1, 0, array_fill(0, $count, '1 cup milk'));
            $parts = TextChanges::between($before, implode(', ', $after));
            self::assertCount(5, $parts);
            self::assertSame('ingredient800', $parts[3]['text']);
        }

        $parts = TextChanges::between('old apple and old pear in the long passage, old', 'new apple and new pear in the long passage, new');
        self::assertSame(' apple and ', $parts[2]['text']);
        self::assertSame('same', $parts[2]['kind']);
    }

    public function testDistantRepeatedSentenceDoesNotOverrideLocalEdits(): void
    {
        $sentence = 'The museum is open every day from May to October.';
        $stops = implode(' ', array_map(static fn (int $i): string => "Stop $i.", range(1, 1000)));
        $middle = substr($sentence, 3)." $stops $sentence Tickets are ";
        $before = 'The'.$middle.'free.';
        foreach (['Our', 'Our new'] as $opening) {
            $after = $opening.$middle.'paid.';
            $parts = TextChanges::between($before, $after);
            self::assertSame(['The', $opening, $middle, 'free', 'paid', '.'], array_column($parts, 'text'));
            self::assertSame(TextChanges::reversed($parts), TextChanges::between($after, $before));
        }

        $rest = substr($middle, strlen(' museum is open'));
        $after = 'Our museum is closed'.$rest.'paid.';
        $parts = TextChanges::between($before, $after);
        self::assertSame(['The', 'Our', ' museum is ', 'open', 'closed', $rest, 'free', 'paid', '.'], array_column($parts, 'text'));
        self::assertSame(TextChanges::reversed($parts), TextChanges::between($after, $before));
    }

    public function testChangesDoNotSeparateGraphemeClusters(): void
    {
        foreach ([['🇩🇪', '🇩🇰'], ['👍', '👍🏽'], ['➡', '➡️'], ['👨‍👩‍👧‍👦', '👨‍👩‍👧'], ['e', "e\u{301}"]] as [$from, $to]) {
            foreach (['', 'End '] as $prefix) {
                $parts = TextChanges::between($prefix.$from, $prefix.$to);
                self::assertSame($from, array_column($parts, 'text', 'kind')['removed']);
                self::assertSame($to, array_column($parts, 'text', 'kind')['added']);
                self::assertSame(TextChanges::reversed($parts), TextChanges::between($prefix.$to, $prefix.$from));
            }
        }
    }

    public function testRepetitiveChangesStayBoundedAndLosslessInBothDirections(): void
    {
        $from = str_repeat('a.', 61000);
        $to = str_repeat('b.', 61000);
        $parts = TextChanges::between($from, $to);
        self::assertLessThanOrEqual(1024, count($parts));
        foreach ([[$parts, $from, $to], [TextChanges::reversed($parts), $to, $from]] as [$runs, $before, $after]) {
            $left = $right = '';
            foreach ($runs as $part) {
                if ('added' !== $part['kind']) {
                    $left .= $part['text'];
                }
                if ('removed' !== $part['kind']) {
                    $right .= $part['text'];
                }
            }
            self::assertSame($before, $left);
            self::assertSame($after, $right);
        }
    }

    public function testRestoringADeletedSidebarVariationRecoversContentUsingTheThemeDefault(): void
    {
        $choice = ['mode' => 'variation', 'theme' => 'editorial', 'area' => 'mainSidebar', 'variationId' => str_repeat('f', 32)];
        $page = $this->pageEditor->save(bin2hex(random_bytes(16)), 0, 'Original', 'original', $this->document('Original recovery body'), sidebar: $choice);
        $original = $this->history->list('page', $page->id)[0];
        $page = $this->pageEditor->publish($page->id, $page->version);
        $page = $this->pageEditor->save($page->id, $page->version, 'Current', 'current', $this->document('Current private body'), sidebar: []);
        $policy = new class implements PageSidebarPolicy {
            /**
             * @param array<string, mixed> $choice
             * @param array<string, mixed> $previous
             *
             * @return array<string, mixed>
             */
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
        $queries = new RevisionQueries($this->records, new RegisteredRevisionSources([$source]));
        $preview = $queries->restoreSnapshot('page', $source->current($page->id), $original);
        self::assertSame([], $preview['sidebar']);
        $restore = new RestoreRevision($this->records, new RegisteredRevisionSources([$source]));
        try {
            $restore('page', $page->id, $original->id, $page->version, confirmation: RestoreRevision::fingerprint($original->snapshot, $source->current($page->id)));
            self::fail('Losing a sidebar after confirmation must invalidate the preview.');
        } catch (RevisionConflict) {
            self::assertSame('Current', $editor->get($page->id)->title);
        }
        $restore('page', $page->id, $original->id, $page->version, confirmation: RestoreRevision::fingerprint($preview, $source->current($page->id)));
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
        (new DoctrineTaxonomyRepository($this->em, new RetiredVersions($this->em->getConnection())))->save($term);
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

    public function testRestoreRejectsRenamesAfterTheCatalogWasLoaded(): void
    {
        $term = new TaxonomyTerm('category', 'Garden', 'garden');
        $series = new Series(bin2hex(random_bytes(16)), 'Journal', 'journal');
        $this->em->persist($term);
        $this->em->persist($series);
        $this->em->flush();
        $id = bin2hex(random_bytes(16));
        $this->postEditor->save($id, 0, 'First', 'first', $this->document('First'), taxonomyIds: [$term->getId()], reading: ['seriesId' => $series->getId()]);
        $revision = $this->history->list('post', $id)[0];
        $this->postEditor->save($id, 1, 'Second', 'second', $this->document('Second'));

        // A second identity map commits between form binding and the confirmed save.
        $other = new EntityManager($this->em->getConnection(), $this->em->getConfiguration());
        foreach (['category', 'series'] as $change) {
            $current = $this->history->current('post', $id);
            $confirmation = RestoreRevision::fingerprint($revision->snapshot, $current);
            if ('category' === $change) {
                $other->find(TaxonomyTerm::class, $term->getId())->revise('Finance', 'finance');
            } else {
                $other->find(Series::class, $series->getId())->revise('Journal', 'new-address', '', []);
            }
            $other->flush();
            try {
                ($this->restore)('post', $id, $revision->id, 2, confirmation: $confirmation);
                self::fail('A cached assignment must not authorize the restore.');
            } catch (RevisionConflict $e) {
                self::assertSame(RevisionConflict::PREVIEW_CHANGED, $e->getMessage());
            }
            self::assertSame(2, $this->postEditor->get($id)->version);
            self::assertCount(2, $this->history->list('post', $id));
        }
        $current = $this->history->current('post', $id);
        self::assertSame('Category: Finance', $current->valueLabels['taxonomyIds'][$term->getId()]);
        self::assertSame('new-address', $current->valueLabels['seriesSlugs'][$series->getId()]);
        $restored = ($this->restore)('post', $id, $revision->id, 2, confirmation: RestoreRevision::fingerprint($revision->snapshot, $current));
        self::assertSame(3, $restored->version);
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

    public function testTimelineKeepsOnlyTheRequestedDocumentsDecoded(): void
    {
        $page = $this->pageEditor->save(bin2hex(random_bytes(16)), 0, 'Page', 'page', $this->document('Current'));
        $nodes = [];
        foreach (range(1, 1300) as $index) {
            $nodes[] = ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => "Sample paragraph $index.", 'marks' => [['type' => 'bold']]],
            ]];
        }
        $document = $this->documents->normalize(['version' => 1, 'type' => 'doc', 'content' => $nodes]);
        foreach (range(2, 51) as $version) {
            $this->recorder->capture('page', $page->id, $version, ['title' => "Page $version", 'document' => $document]);
        }
        $before = memory_get_usage();
        $versions = $this->history->list('page', $page->id);
        self::assertCount(50, $versions);
        foreach ($versions as $revision) {
            self::assertCount(1300, $revision->snapshot['document']['content']);
        }
        self::assertLessThan(32 * 1024 * 1024, memory_get_usage() - $before);
    }

    public function testRestorePreviewAppliesCurrentDefaultsToSeededBlogBlocks(): void
    {
        $page = $this->pageEditor->save(bin2hex(random_bytes(16)), 0, 'Blog', 'blog', $this->document('Current'));
        $legacy = $this->document('Welcome');
        $legacy['content'][] = ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => [
            'layout' => 'list', 'columns' => 3, 'pageSize' => 10, 'showImage' => true, 'showExcerpt' => true, 'showDate' => true,
        ]]];
        $this->recorder->capture('page', $page->id, 2, ['title' => 'Blog', 'slug' => 'blog', 'document' => $legacy]);
        $page = $this->pageEditor->save($page->id, $page->version, 'Blog', 'blog', $this->document('Updated'));
        $page = $this->pageEditor->save($page->id, $page->version, 'Blog', 'blog', $this->document('Latest'));
        [$current, $versions] = $this->history->overview('page', $page->id);
        $preview = $this->history->restoreSnapshot('page', $current, $versions[1]);
        self::assertNotSame($legacy, $preview['document']);
        $restored = ($this->restore)('page', $page->id, $versions[1]->id, $page->version, confirmation: RestoreRevision::fingerprint($preview, $current));
        self::assertSame($preview['document'], $restored->snapshot['document']);
    }

    public function testPostConfirmationUsesEffectiveBlockSettings(): void
    {
        $id = bin2hex(random_bytes(16));
        $document = $this->document('Welcome');
        $document['content'][] = ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list']]];
        $this->postEditor->save($id, 0, 'Blog', 'blog', $document);
        $legacy = $this->history->current('post', $id)->snapshot;
        $legacy['document'] = $document;
        $this->recorder->capture('post', $id, 2, $legacy);
        $this->postEditor->save($id, 1, 'Updated', 'blog', $document);
        $this->postEditor->save($id, 2, 'Latest', 'blog', $document);
        [$current, $versions] = $this->history->overview('post', $id);
        $preview = $this->history->restoreSnapshot('post', $current, $versions[1]);
        self::assertSame($current->snapshot['document'], $preview['document']);
        $confirmation = RestoreRevision::fingerprint($preview, $current);
        self::assertNotSame(RestoreRevision::fingerprint($legacy, $current), $confirmation);
        $restored = ($this->restore)('post', $id, $versions[1]->id, $current->version, confirmation: $confirmation);
        self::assertSame($preview['document'], $restored->snapshot['document']);
    }

    public function testReorderedSettingsAreEquivalentButBlockOrderStillMatters(): void
    {
        $comparison = new RevisionComparison($this->documents);
        $doc = $this->document('Welcome');
        $doc['content'][] = ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list']]];
        $before = $after = ['document' => $this->documents->normalize($doc)];
        $attrs = $before['document']['content'][1]['attrs'];
        $after['document']['content'][1]['attrs'] = ['settings' => array_reverse($attrs['settings']), 'name' => $attrs['name']];
        self::assertSame('No content edits', $comparison->summary($before, $after));
        self::assertNotContains(true, array_column($comparison->compare($before, $after), 'changed'));
        $after['document']['content'] = array_reverse($after['document']['content']);
        self::assertSame('Content', $comparison->summary($before, $after));
        self::assertTrue(array_column($comparison->compare($before, $after), 'changed', 'label')['Block layout and formatting']);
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
            /** @param array<string, mixed> $snapshot */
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

    public function testEarlierTextEditsDoNotMoveFormattingInLaterBlocks(): void
    {
        $before = ['document' => $this->document('Start')];
        foreach (range(1, 800) as $index) {
            $before['document']['content'][] = ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => "Paragraph $index", 'marks' => [['type' => 'bold']]],
            ]];
        }
        $after = $before;
        $after['document']['content'][0]['content'][0]['text'] = 'Starter';
        $fields = (new RevisionComparison($this->documents))->highlighted($before, $after, []);
        self::assertSame(['Content'], array_column(array_filter($fields, static fn (array $field): bool => $field['changed']), 'label'));
    }

    public function testShiftingInlineMarksIsDistinctFromEditingThem(): void
    {
        $before = ['document' => $this->document('See ')];
        $before['document']['content'][0]['content'][] = ['type' => 'text', 'text' => 'bold', 'marks' => [['type' => 'bold']]];
        $before['document']['content'][0]['content'][] = ['type' => 'text', 'text' => ' and '];
        $before['document']['content'][0]['content'][] = ['type' => 'text', 'text' => 'italic', 'marks' => [['type' => 'italic']]];
        $after = $before;
        $after['document']['content'][0]['content'][0]['text'] = 'Also see ';
        $comparison = new RevisionComparison($this->documents);
        foreach ([[$before, $after], [$after, $before]] as [$left, $right]) {
            $fields = array_column($comparison->highlighted($left, $right, []), null, 'label');
            self::assertTrue($fields['Content']['changed']);
            self::assertFalse($fields['Block layout and formatting']['changed']);
        }
        $after['document']['content'][0]['content'][0]['text'] = '請看';
        self::assertFalse(array_column($comparison->compare($before, $after), 'changed', 'label')['Block layout and formatting']);
        $after['document']['content'][0]['content'][3]['marks'] = [['type' => 'underline']];
        $fields = array_column($comparison->highlighted($before, $after, []), null, 'label');
        self::assertTrue($fields['Block layout and formatting']['changed']);
        self::assertStringContainsString('Underline', $fields['Block layout and formatting']['after']);
    }

    public function testShiftedStyledParagraphsKeepOneSharedAlignment(): void
    {
        $nodes = [];
        foreach (range(1, 110) as $index) {
            $nodes[] = ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => "Section $index. ".str_repeat(0 === $index % 2 ? 'red apple ' : 'blue lemon ', 160), 'marks' => [['type' => 'bold']]],
            ]];
        }
        $before = $after = ['document' => $this->documents->normalize(['version' => 1, 'type' => 'doc', 'content' => $nodes])];
        array_unshift($after['document']['content'], $this->document('Introduction')['content'][0]);
        $fields = (new RevisionComparison($this->documents))->highlighted($before, $after, []);
        foreach (['Content', 'Block layout and formatting'] as $field) {
            $parts = array_column($fields, null, 'label')[$field]['parts'];
            self::assertSame(['added', 'same'], array_column($parts, 'kind'));
        }
    }

    public function testEqualByteLengthPrefixesCanShiftTheSameStyledWord(): void
    {
        $comparison = new RevisionComparison($this->documents);
        foreach ([['été ', 'salut '], ['hey ', '猫 '], ['👍🏽', '12345678']] as [$old, $new]) {
            $before = ['document' => $this->document($old)];
            $before['document']['content'][0]['content'][] = ['type' => 'text', 'text' => 'Paris', 'marks' => [['type' => 'bold']]];
            $after = $before;
            $after['document']['content'][0]['content'][0]['text'] = $new;
            foreach ([[$before, $after], [$after, $before]] as [$left, $right]) {
                $fields = array_column($comparison->highlighted($left, $right, []), 'changed', 'label');
                self::assertTrue($fields['Content']);
                self::assertFalse($fields['Block layout and formatting']);
            }
        }
    }

    public function testVisibleDiffLimitDoesNotHideMatchingInlineStyles(): void
    {
        $nodes = [];
        foreach (range(1, 800) as $index) {
            $nodes[] = ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => 'été '],
                ['type' => 'text', 'text' => "Term $index", 'marks' => [['type' => 'bold']]],
            ]];
        }
        $before = $after = ['document' => $this->documents->normalize(['version' => 1, 'type' => 'doc', 'content' => $nodes])];
        foreach (array_keys($nodes) as $index) {
            $after['document']['content'][$index]['content'][0]['text'] = 'salut ';
        }
        $fields = array_column((new RevisionComparison($this->documents))->highlighted($before, $after, []), null, 'label');
        self::assertLessThanOrEqual(1024, count($fields['Content']['parts']));
        self::assertFalse($fields['Block layout and formatting']['changed']);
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
}
