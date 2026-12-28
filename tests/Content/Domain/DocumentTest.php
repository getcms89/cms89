<?php

declare(strict_types=1);

namespace App\Tests\Content\Domain;

use Cms89\Cms\Content\Contracts\DocumentOutline;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Shared\Error\UserFacingError;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\String\Slugger\AsciiSlugger;

final class DocumentTest extends TestCase
{
    public function testContentsLinksUseUniqueAnchorsIncludingNestedHeadings(): void
    {
        $heading = ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Example']]];
        $document = ['type' => 'doc', 'content' => [
            ['type' => 'tableOfContents'],
            $heading,
            ['type' => 'section', 'content' => [$heading]],
            ['type' => 'heading', 'attrs' => ['level' => 3]],
        ]];
        [$prepared, $outline, $inline] = (new DocumentOutline((new AsciiSlugger())->slug(...)))->prepare($document);
        self::assertTrue($inline);
        self::assertSame(['section-example', 'section-example-2'], array_column($outline, 'anchor'));
        self::assertSame('section-example-2', $prepared['content'][2]['content'][0]['attrs']['_anchor']);
        self::assertArrayNotHasKey('_anchor', $document['content'][1]['attrs']);
    }

    public function testContentsLimitIncludesNestedBlocksAndLegacyRendering(): void
    {
        $toc = ['type' => 'tableOfContents'];
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            $toc,
            ['type' => 'section', 'content' => [$toc]],
        ]];
        [$prepared] = (new DocumentOutline((new AsciiSlugger())->slug(...)))->prepare($document);
        self::assertTrue($prepared['content'][0]['_showOutline']);
        self::assertFalse($prepared['content'][1]['content'][0]['_showOutline']);

        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('only one table of contents');
        Document::fromArray($document);
    }

    public function testSidebarLinksAreScopedToTheirOwnWidget(): void
    {
        $document = ['type' => 'doc', 'content' => [
            ['type' => 'tableOfContents'],
            ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Example']]],
        ]];
        $outline = new DocumentOutline((new AsciiSlugger())->slug(...));
        foreach (['', 'sidebar-left-0-', 'sidebar-left-1-'] as $prefix) {
            [$prepared, $links] = $outline->prepare($document, $prefix);
            self::assertSame($prefix.'section-example', $links[0]['anchor']);
            self::assertSame($links[0]['anchor'], $prepared['content'][1]['attrs']['_anchor']);
        }
    }

    public function testTechnicalBlocksRoundTrip(): void
    {
        $blocks = [
            ['type' => 'tableOfContents'],
            ['type' => 'accordion', 'content' => [
                ['type' => 'accordionSummary', 'content' => [['type' => 'text', 'text' => 'Examples']]],
                ['type' => 'codeBlock', 'attrs' => ['language' => 'php', 'filename' => 'demo.php', 'lineNumbers' => true, 'highlight' => '1,3-5'], 'content' => [['type' => 'text', 'text' => '<?php']]],
                ['type' => 'mermaid', 'content' => [['type' => 'text', 'text' => 'graph LR; A-->B']]],
            ]],
        ];
        $saved = Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => $blocks])->toArray();
        self::assertSame($blocks, $saved['content']);
        self::assertSame($saved, Document::fromArray($saved)->toArray());
    }

    public function testAccordionRequiresASummary(): void
    {
        $this->expectException(UserFacingError::class);
        Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'accordion', 'content' => [['type' => 'paragraph']]],
        ]]);
    }

    public function testFirstColumnAndImagePreferencesSurviveSavingWithoutChangingLegacyDocuments(): void
    {
        $image = ['src' => '/media/images/'.str_repeat('a', 64).'.png'];
        $row = ['type' => 'tableRow', 'content' => [['type' => 'tableCell', 'content' => [['type' => 'paragraph']]]]];
        $data = ['type' => 'doc', 'version' => 1, 'content' => [
            ['type' => 'table', 'content' => [$row]],
            ['type' => 'table', 'attrs' => ['pinFirstColumn' => null], 'content' => [$row]],
            ['type' => 'table', 'attrs' => ['pinFirstColumn' => false], 'content' => [$row]],
            ['type' => 'table', 'attrs' => ['pinFirstColumn' => true], 'content' => [$row]],
            ['type' => 'image', 'attrs' => $image],
            ['type' => 'image', 'attrs' => $image + ['zoom' => true]],
            ['type' => 'image', 'attrs' => $image + ['zoom' => false]],
        ]];
        $saved = Document::fromArray($data)->toArray();
        $nodes = $saved['content'];
        self::assertArrayNotHasKey('attrs', $nodes[0]);
        self::assertSame($nodes[0], $nodes[1]);
        self::assertFalse($nodes[2]['attrs']['pinFirstColumn']);
        self::assertTrue($nodes[3]['attrs']['pinFirstColumn']);
        self::assertArrayNotHasKey('zoom', $nodes[4]['attrs']);
        self::assertSame($nodes[4], $nodes[5]);
        self::assertFalse($nodes[6]['attrs']['zoom']);
        self::assertSame($saved, Document::fromArray($saved)->toArray());
    }

    public function testSpanningTableCellsAreNormalizedAndPreserved(): void
    {
        $cell = static fn (string $text, array $attrs = []): array => [
            'type' => 'tableCell', 'attrs' => $attrs,
            'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]],
        ];
        $document = Document::fromArray(['type' => 'doc', 'version' => 1, 'content' => [
            ['type' => 'table', 'content' => [
                ['type' => 'tableRow', 'content' => [$cell('Tall', ['rowspan' => 2]), $cell('Wide', ['colspan' => 2, 'colwidth' => [100, 100], 'onclick' => 'bad()'])]],
                ['type' => 'tableRow', 'content' => [$cell('Left'), $cell('Right')]],
            ]],
        ]]);
        self::assertSame(['colspan' => 2, 'rowspan' => 1, 'colwidth' => [100, 100]], $document->toArray()['content'][0]['content'][0]['content'][1]['attrs']);
        self::assertSame("Tall\nWide\nLeft\nRight", $document->toPlainText());
        self::assertSame($document->toArray(), Document::fromArray($document->toArray())->toArray());
    }

    #[DataProvider('invalidTables')]
    public function testMalformedOrOversizedTableGridsAreRejected(array $rows): void
    {
        $this->expectException(UserFacingError::class);
        Document::fromArray(['type' => 'doc', 'version' => 1, 'content' => [['type' => 'table', 'content' => $rows]]]);
    }

    public static function invalidTables(): iterable
    {
        $cell = static fn (array $attrs = []): array => ['type' => 'tableCell', 'attrs' => $attrs, 'content' => [['type' => 'paragraph']]];
        $row = static fn (array $cells): array => ['type' => 'tableRow', 'content' => $cells];
        yield 'uneven rows' => [[$row([$cell(), $cell()]), $row([$cell()])]];
        yield 'span outside rows' => [[$row([$cell(['rowspan' => 2])])]];
        yield 'negative span' => [[$row([$cell(['colspan' => -1])])]];
        yield 'string span' => [[$row([$cell(['rowspan' => '2'])])]];
        yield 'width count differs from colspan' => [[$row([$cell(['colwidth' => [150, 200]])])]];
        yield 'unsafe width' => [[$row([$cell(['colwidth' => ['100px; color:red']])])]];
        yield 'negative width' => [[$row([$cell(['colwidth' => [-1]])])]];
        yield 'excessive width' => [[$row([$cell(['colwidth' => [10001]])])]];
        yield 'too many columns' => [[$row(array_fill(0, 21, $cell()))]];
        yield 'too many rows' => [array_fill(0, 101, $row([$cell()]))];
        yield 'too many grid cells' => [array_fill(0, 51, $row(array_fill(0, 20, $cell())))];
        yield 'empty grid' => [[$row([])]];
        yield 'overlapping span' => [[
            $row([$cell(), $cell(['rowspan' => 2])]),
            $row([$cell(['colspan' => 2])]),
        ]];
    }

    public function testRichDocumentPreservesAllowedStructureAndText(): void
    {
        $document = Document::fromArray([
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'A heading']]],
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A bold link', 'marks' => [
                    ['type' => 'bold'], ['type' => 'link', 'attrs' => ['href' => 'https://example.com', 'onclick' => 'bad()']],
                ]]]],
            ],
        ]);
        self::assertSame("A heading\nA bold link", $document->toPlainText());
        self::assertSame(['href' => 'https://example.com'], $document->toArray()['content'][1]['content'][0]['marks'][1]['attrs']);
        self::assertSame($document->toArray(), Document::fromArray($document->toArray())->toArray());
    }

    #[DataProvider('unsafeLinks')]
    public function testUnsafeLinksAreRejected(string $href): void
    {
        $this->expectException(UserFacingError::class);
        Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Click', 'marks' => [
                ['type' => 'link', 'attrs' => ['href' => $href]],
            ]]]],
        ]]);
    }

    public static function unsafeLinks(): iterable
    {
        foreach (['javascript:alert(1)', 'data:text/html,test', '//evil.example', "https://x\ny", 'https://x\\y', ' https://example.com'] as $url) {
            yield [$url];
        }
    }

    #[DataProvider('unsupportedDocuments')]
    #[DataProvider('documentsExceedingLimits')]
    public function testUnsupportedDocumentStructureOrSizeIsRejected(array $document, string $message): void
    {
        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage($message);
        Document::fromArray($document);
    }

    public static function unsupportedDocuments(): iterable
    {
        yield 'pin mode must be a boolean or null' => [
            ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'table', 'attrs' => ['pinFirstColumn' => 'false']]]],
            'Choose whether to pin the first table column.',
        ];
        yield 'image zoom must be a boolean' => [
            ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'image', 'attrs' => ['src' => '/media/images/'.str_repeat('b', 64).'.png', 'zoom' => 1]]]],
            'Choose whether readers can enlarge the image.',
        ];
        yield 'unsupported format version' => [['version' => 2, 'type' => 'doc'], 'Unsupported document format.'];
        yield 'unsafe block' => [
            ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'script']]],
            'Unsupported block or text type "script" inside "doc". Allowed here: paragraph, heading,',
        ];
        yield 'heading below the supported levels' => [
            ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'heading', 'attrs' => ['level' => 0]]]],
            'Use heading levels 1, 2, 3, or 4.',
        ];
        yield 'heading above the supported levels' => [
            ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'heading', 'attrs' => ['level' => 5]]]],
            'Use heading levels 1, 2, 3, or 4.',
        ];
        yield 'unsupported heading level' => [
            ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'heading', 'attrs' => ['level' => 99]]]],
            'Use heading levels 1, 2, 3, or 4.',
        ];
    }

    public function testImageTransformsRemainFlatAndSurviveNormalization(): void
    {
        $attrs = [
            'src' => '/media/images/'.str_repeat('b', 64).'.png',
            'alt' => 'Landscape', 'caption' => 'A caption', 'size' => 'full',
            'width' => 55, 'rotation' => 90, 'flipX' => true, 'flipY' => true,
            'imageAlign' => 'right', 'naturalWidth' => 800, 'naturalHeight' => 600,
        ];
        $document = Document::fromArray(['type' => 'doc', 'version' => 1, 'content' => [
            ['type' => 'image', 'attrs' => $attrs],
        ]]);

        self::assertSame($attrs, $document->toArray()['content'][0]['attrs']);
        self::assertSame($document->toArray(), Document::fromArray($document->toArray())->toArray());
    }

    public function testNormalizationKeepsBlockDefaultsAndDropsUnknownAttributes(): void
    {
        $document = Document::fromArray(['type' => 'doc', 'version' => 1, 'content' => [
            ['type' => 'callout', 'attrs' => ['onclick' => 'bad()'], 'content' => [
                ['type' => 'paragraph', 'attrs' => ['textAlign' => 'left', 'class' => 'unsafe']],
            ]],
            ['type' => 'orderedList', 'attrs' => ['onclick' => 'bad()'], 'content' => [
                ['type' => 'listItem', 'content' => [['type' => 'paragraph']]],
            ]],
            ['type' => 'taskList', 'content' => [
                ['type' => 'taskItem', 'attrs' => ['onclick' => 'bad()'], 'content' => [['type' => 'paragraph']]],
            ]],
            ['type' => 'codeBlock', 'attrs' => ['language' => 'javascript']],
        ]]);
        $expected = ['type' => 'doc', 'content' => [
            ['type' => 'callout', 'attrs' => ['tone' => 'info'], 'content' => [['type' => 'paragraph']]],
            ['type' => 'orderedList', 'attrs' => ['start' => 1], 'content' => [
                ['type' => 'listItem', 'content' => [['type' => 'paragraph']]],
            ]],
            ['type' => 'taskList', 'content' => [
                ['type' => 'taskItem', 'attrs' => ['checked' => false], 'content' => [['type' => 'paragraph']]],
            ]],
            ['type' => 'codeBlock', 'attrs' => ['language' => 'javascript']],
        ], 'version' => 1];

        self::assertSame($expected, $document->toArray());
        self::assertSame($expected, Document::fromArray($expected)->toArray());
    }

    public static function documentsExceedingLimits(): iterable
    {
        yield 'total encoded size' => [
            ['type' => 'doc', 'version' => 1, 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => str_repeat('a', 250000)]]],
            ]],
            'This document is too large.',
        ];
        yield 'node count across siblings' => [
            ['type' => 'doc', 'version' => 1, 'content' => array_fill(0, 1500, [
                'type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'x']],
            ])],
            'This document is too complex.',
        ];
        $node = ['type' => 'paragraph'];
        for ($depth = 0; $depth < 12; ++$depth) {
            $node = ['type' => 'blockquote', 'content' => [$node]];
        }
        yield 'nested block depth' => [
            ['type' => 'doc', 'version' => 1, 'content' => [$node]],
            'This document is too complex.',
        ];
    }
}
