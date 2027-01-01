<?php

declare(strict_types=1);

namespace App\Tests\Content\Application;

use App\Tests\Support\PublicTemplates;
use Cms89\Cms\Content\Application\DynamicBlocks;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\UI\Twig\DocumentBlocks;
use Cms89\Cms\Media\Contracts\ExternalEmbed;
use Cms89\Cms\Shared\Error\UserFacingError;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\String\Slugger\AsciiSlugger;
use Twig\Environment;
use Twig\Loader\FilesystemLoader;
use Twig\TwigFunction;

final class ComposerDocumentTest extends KernelTestCase
{
    public function testHistoryPreviewDoesNotValidateOldPaginationSettings(): void
    {
        $dynamic = $this->createMock(DynamicBlocks::class);
        $dynamic->expects(self::never())->method('hasPagination');
        $blocks = new DocumentBlocks($dynamic, new AsciiSlugger());
        $document = $this->document([['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['retired' => true]]]]);
        $context = $blocks->context($document, ['historyPreview' => true]);
        self::assertFalse($context['hasPagination']);
        self::assertStringContainsString('Live block', $this->render($document, $context));
    }

    public function testContentsLinksTargetTheCorrectDocument(): void
    {
        $heading = ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Overview']]];
        $document = Document::fromArray($this->document([['type' => 'tableOfContents'], $heading, $heading]))->toArray();
        foreach (['', 'sidebar-left-0-'] as $prefix) {
            $html = $this->render($document, ['outlinePrefix' => $prefix]);
            foreach (['section-overview', 'section-overview-2'] as $anchor) {
                self::assertStringContainsString('href="#'.$prefix.$anchor.'"', $html);
                self::assertStringContainsString('id="'.$prefix.$anchor.'"', $html);
            }
        }
    }

    public function testSectionsAndColumnsRoundTripWithoutLosingTextOrMediaReferences(): void
    {
        $imageId = str_repeat('a', 64).'.png';
        $document = Document::fromArray($this->document([
            ['type' => 'section', 'attrs' => ['tone' => 'subtle', 'width' => 'wide', 'spacing' => 'spacious', 'style' => 'color:red'], 'content' => [
                $this->paragraph('Welcome'),
                ['type' => 'columns', 'attrs' => ['layout' => 'left-wide'], 'content' => [
                    ['type' => 'column', 'content' => [
                        ['type' => 'button', 'attrs' => ['label' => 'Join us', 'href' => '/join', 'variant' => 'secondary', 'align' => 'center']],
                        ['type' => 'linkCard', 'attrs' => ['title' => 'Practical information', 'description' => 'Useful local links', 'href' => 'https://example.com/practical']],
                    ]],
                    ['type' => 'column', 'content' => [
                        ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$imageId, 'alt' => 'Our neighbourhood']],
                    ]],
                ]],
            ]],
        ]));
        $data = $document->toArray();
        self::assertSame(['tone' => 'subtle', 'width' => 'wide', 'spacing' => 'spacious'], $data['content'][0]['attrs']);
        self::assertSame($data, Document::fromArray($data)->toArray());
        self::assertSame([$imageId], $document->mediaIds());
        self::assertSame("Welcome\nJoin us\nPractical information\nUseful local links\nOur neighbourhood", $document->toPlainText());
        self::assertFalse($document->hasDynamicBlocks());
    }

    public function testDisplayHeadingsRoundTripAndRenderAsTheMainPageHeading(): void
    {
        $document = Document::fromArray($this->document([
            ['type' => 'section', 'content' => [
                ['type' => 'heading', 'attrs' => ['level' => 1, 'textAlign' => 'center'], 'content' => [
                    ['type' => 'text', 'text' => 'Room for your next idea.'],
                ]],
            ]],
        ]));
        $data = $document->toArray();
        self::assertSame(1, $data['content'][0]['content'][0]['attrs']['level']);
        self::assertSame($data, Document::fromArray($data)->toArray());
        self::assertSame('Room for your next idea.', $document->toPlainText());
        self::assertStringContainsString('<h1 data-text-align="center">Room for your next idea.</h1>', $this->render($data));
    }

    public function testNestedDynamicBlocksAreDetectedAndBoundedAcrossAllSections(): void
    {
        $feed = ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts']];
        $document = Document::fromArray($this->document([
            ['type' => 'section', 'content' => [
                ['type' => 'columns', 'content' => [
                    ['type' => 'column', 'content' => [$feed]],
                    ['type' => 'column', 'content' => [$this->paragraph('Sidebar')]],
                ]],
            ]],
        ]));
        self::assertTrue($document->hasDynamicBlocks());
        self::assertSame(['name' => 'blog.posts', 'settings' => []], $document->toArray()['content'][0]['content'][0]['content'][0]['content'][0]['attrs']);

        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('Use at most 10 dynamic content blocks in one document.');
        Document::fromArray($this->document([
            ['type' => 'section', 'content' => array_fill(0, 6, $feed)],
            ['type' => 'section', 'content' => array_fill(0, 5, $feed)],
        ]));
    }

    public function testAnEmptyEmbedIsASafeDraftPlaceholder(): void
    {
        $document = Document::fromArray($this->document([['type' => 'embed']]))->toArray();
        self::assertSame(['url' => '', 'title' => 'Embedded content'], $document['content'][0]['attrs']);
        self::assertSame('', Document::fromArray($document)->toPlainText());
        self::assertSame('', trim($this->render($document)));
        $preview = $this->render($document, ['mediaPreview' => true]);
        self::assertStringContainsString('Add an embed URL in the editor.', $preview);
        self::assertStringNotContainsString('<iframe', $preview);
    }

    public function testPublicCompositionUsesSemanticHooksEscapesLabelsAndPreservesFeedContext(): void
    {
        $document = Document::fromArray($this->document([
            ['type' => 'section', 'content' => [
                ['type' => 'columns', 'content' => [
                    ['type' => 'column', 'content' => [
                        ['type' => 'button', 'attrs' => ['label' => '<Join>', 'href' => '/join?from=home&kind=member']],
                        ['type' => 'linkCard', 'attrs' => ['title' => '<Useful>', 'description' => '<script>Text only</script>', 'href' => '/practical']],
                    ]],
                    ['type' => 'column', 'content' => [
                        ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts']],
                    ]],
                ]],
            ]],
        ]))->toArray();
        $html = $this->render($document, ['pageNumber' => 2, 'paginationUrl' => '/news', 'mediaPreview' => true]);
        self::assertStringContainsString('class="composer-section" data-tone="default" data-width="content" data-spacing="normal"', $html);
        self::assertStringContainsString('class="composer-columns" data-layout="two"', $html);
        self::assertSame(2, substr_count($html, 'class="composer-column"'));
        self::assertStringContainsString('class="composer-button-link" data-variant="primary">&lt;Join&gt;', $html);
        self::assertStringContainsString('href="/join?from=home&amp;kind=member"', $html);
        self::assertStringContainsString('class="composer-link-card-title">&lt;Useful&gt;', $html);
        self::assertStringContainsString('&lt;script&gt;Text only&lt;/script&gt;', $html);
        self::assertStringContainsString('<aside data-feed-page="2" data-feed-url="/news">Live feed</aside>', $html);
        self::assertStringNotContainsString('<script>', $html);
        self::assertStringNotContainsString('style=', $html);
    }

    public function testConfiguredEmbedsHaveAccessibleLazyFramesAndSafePreviewPlaceholders(): void
    {
        $document = Document::fromArray($this->document([
            ['type' => 'embed', 'attrs' => [
                'url' => 'https://calendar.google.com/calendar/embed?src=calendar%40example.com',
                'title' => 'Upcoming events',
            ]],
        ]))->toArray();
        $html = $this->render($document);
        self::assertStringContainsString('<iframe src="https://calendar.google.com/calendar/embed?', $html);
        self::assertStringContainsString('title="Upcoming events" loading="lazy"', $html);
        self::assertStringContainsString('referrerpolicy="strict-origin-when-cross-origin"', $html);
        $preview = $this->render($document, ['mediaPreview' => true]);
        self::assertStringContainsString('Upcoming events', $preview);
        self::assertStringContainsString('target="_blank" rel="noopener noreferrer"', $preview);
        self::assertStringNotContainsString('<iframe', $preview);
    }

    public function testHostedSignupUsesAnExternalCardInsteadOfAnUnusableIframe(): void
    {
        $document = Document::fromArray($this->document([
            ['type' => 'embed', 'attrs' => [
                'url' => 'https://example.us1.list-manage.com/subscribe?u=abc123&id=def456',
                'title' => 'Our newsletter',
            ]],
        ]))->toArray();
        $html = $this->render($document);
        self::assertStringContainsString('data-provider="mailchimp"', $html);
        self::assertStringContainsString('Our newsletter', $html);
        self::assertStringContainsString('Open signup form', $html);
        self::assertStringNotContainsString('<iframe', $html);
    }

    /** @param array<string, mixed> $node */
    #[DataProvider('invalidComposition')]
    public function testMalformedCompositionAndUnsafeAttributesAreRejected(array $node): void
    {
        $this->expectException(UserFacingError::class);
        Document::fromArray($this->document([$node]));
    }

    /** @return iterable<string, array{array<string, mixed>}> */
    public static function invalidComposition(): iterable
    {
        $paragraph = ['type' => 'paragraph'];
        $column = ['type' => 'column', 'content' => [$paragraph]];
        yield 'column at root' => [$column];
        yield 'empty section' => [['type' => 'section']];
        yield 'empty column' => [['type' => 'columns', 'content' => [['type' => 'column'], $column]]];
        yield 'missing column' => [['type' => 'columns', 'content' => [$column]]];
        yield 'third column in two layout' => [['type' => 'columns', 'content' => [$column, $column, $column]]];
        yield 'two columns in three layout' => [['type' => 'columns', 'attrs' => ['layout' => 'three'], 'content' => [$column, $column]]];
        yield 'nested sections' => [['type' => 'section', 'content' => [['type' => 'section', 'content' => [$paragraph]]]]];
        yield 'nested columns' => [['type' => 'columns', 'content' => [
            ['type' => 'column', 'content' => [['type' => 'columns', 'content' => [$column, $column]]]], $column,
        ]]];
        yield 'section inside column' => [['type' => 'columns', 'content' => [
            ['type' => 'column', 'content' => [['type' => 'section', 'content' => [$paragraph]]]], $column,
        ]]];
        yield 'section inside quote' => [['type' => 'blockquote', 'content' => [['type' => 'section', 'content' => [$paragraph]]]]];
        yield 'arbitrary width' => [['type' => 'section', 'attrs' => ['width' => '100vw'], 'content' => [$paragraph]]];
        yield 'arbitrary section color' => [['type' => 'section', 'attrs' => ['tone' => 'red'], 'content' => [$paragraph]]];
        yield 'null spacing' => [['type' => 'section', 'attrs' => ['spacing' => null], 'content' => [$paragraph]]];
        yield 'unknown column layout' => [['type' => 'columns', 'attrs' => ['layout' => 'freeform'], 'content' => [$column, $column]]];
        yield 'unsafe button' => [['type' => 'button', 'attrs' => ['href' => 'javascript:alert(1)']]];
        yield 'oversized button label' => [['type' => 'button', 'attrs' => ['label' => str_repeat('a', 121)]]];
        yield 'empty button label' => [['type' => 'button', 'attrs' => ['label' => '   ']]];
        yield 'unknown button variant' => [['type' => 'button', 'attrs' => ['variant' => 'custom-css']]];
        yield 'invalid button align' => [['type' => 'button', 'attrs' => ['align' => 'justify']]];
        yield 'unsafe card' => [['type' => 'linkCard', 'attrs' => ['href' => '//evil.example']]];
        yield 'oversized card title' => [['type' => 'linkCard', 'attrs' => ['title' => str_repeat('a', 161)]]];
        yield 'oversized card description' => [['type' => 'linkCard', 'attrs' => ['description' => str_repeat('a', 501)]]];
        yield 'children in leaf node' => [['type' => 'button', 'content' => [$paragraph]]];
        yield 'arbitrary iframe provider' => [['type' => 'embed', 'attrs' => ['url' => 'https://evil.example/frame']]];
        yield 'html embed code' => [['type' => 'embed', 'attrs' => ['url' => '<iframe src="https://calendar.google.com/calendar/embed"></iframe>']]];
        yield 'oversized embed title' => [['type' => 'embed', 'attrs' => ['title' => str_repeat('a', 161)]]];
        yield 'invalid embed URL type' => [['type' => 'embed', 'attrs' => ['url' => null]]];
    }

    /**
     * @param list<array<string, mixed>> $content
     *
     * @return array<string, mixed>
     */
    private function document(array $content): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => $content];
    }

    /** @return array<string, mixed> */
    private function paragraph(string $text): array
    {
        return ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]];
    }

    /**
     * @param array<string, mixed> $document
     * @param array<string, mixed> $context
     */
    private function render(array $document, array $context = []): string
    {
        $loader = new FilesystemLoader(dirname(__DIR__, 3).'/packages/cms/templates');
        $loader->addPath(dirname(__DIR__, 3).'/packages/cms/templates', 'cms');
        $twig = new Environment($loader, ['autoescape' => 'html', 'strict_variables' => true]);
        PublicTemplates::register($twig);
        $blocks = new DocumentBlocks($this->createStub(DynamicBlocks::class), new AsciiSlugger());
        $twig->addFunction(new TwigFunction('document_outline', $blocks->outline(...)));
        $twig->addFunction(new TwigFunction('document_context', static fn (array $document, array $context): array => $context));
        $twig->addFunction(new TwigFunction('document_gallery', static fn (array $attributes): array => $attributes));
        $twig->addFunction(new TwigFunction('composer_embed', static function (string $url): array {
            $embed = ExternalEmbed::fromUrl($url);

            return ['sourceUrl' => $embed->sourceUrl, 'embedUrl' => $embed->embedUrl, 'provider' => $embed->provider];
        }));
        $twig->addFunction(new TwigFunction('document_block', static fn (string $name, array $settings, array $context): string => '<aside data-feed-page="'.$context['pageNumber'].'" data-feed-url="'.$context['paginationUrl'].'">Live feed</aside>', ['is_safe' => ['html']]));
        $twig->addFunction(new TwigFunction('path', static fn (): string => '/media/image'));
        $twig->addFunction(new TwigFunction('video_embed_url', static fn (): ?string => null));

        return $twig->createTemplate('{% import "@cms/document.html.twig" as rich %}{{ rich.node(document, context) }}')->render(['document' => $document, 'context' => $context]);
    }
}
