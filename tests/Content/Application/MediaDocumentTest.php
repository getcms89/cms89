<?php

declare(strict_types=1);

namespace App\Tests\Content\Application;

use App\Tests\Support\PublicTemplates;
use Cms89\Cms\Content\Application\DynamicBlocks;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageMediaReference;
use Cms89\Cms\Content\Infrastructure\Documents\ValidatedDocumentFormat;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\Content\Infrastructure\Sidebar\CustomContentBlockRenderer;
use Cms89\Cms\Content\UI\Twig\DocumentBlocks;
use Cms89\Cms\Media\Contracts\ExternalVideo;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\String\Slugger\AsciiSlugger;
use Twig\Environment;
use Twig\Loader\FilesystemLoader;
use Twig\TwigFunction;

final class MediaDocumentTest extends KernelTestCase
{
    public function testMediaNodesRoundTripThroughTheSharedFormatAndExposeTheirLibraryIds(): void
    {
        $format = new ValidatedDocumentFormat($this->createStub(DynamicBlocks::class));
        $input = $this->document();
        $input['content'][] = $input['content'][0];
        $normalized = $format->normalize($input);
        self::assertSame($normalized, $format->normalize($normalized));
        self::assertSame('https://www.youtube.com/watch?v=dQw4w9WgXcQ', $normalized['content'][1]['attrs']['src']);
        self::assertSame([str_repeat('a', 64).'.pdf', ExternalVideo::fromUrl('https://youtu.be/dQw4w9WgXcQ')->id()], $format->imageIds($normalized));
        self::assertSame("A useful guide\nA film caption\nA useful guide", $format->plainText($normalized));
    }

    #[DataProvider('invalidMedia')]
    public function testUnsafeOrMalformedMediaCannotEnterTheStoredDocument(string $kind, array $patch): void
    {
        $document = $this->document();
        $index = 'file' === $kind ? 0 : 1;
        $document['content'][$index]['attrs'] = [...$document['content'][$index]['attrs'], ...$patch];
        $this->expectException(UserFacingError::class);
        Document::fromArray($document);
    }

    public static function invalidMedia(): iterable
    {
        yield 'external file' => ['file', ['src' => 'https://elsewhere.test/guide.pdf']];
        yield 'script file' => ['file', ['src' => 'javascript:alert(1)']];
        yield 'non PDF file' => ['file', ['src' => '/media/files/'.str_repeat('a', 64).'.html']];
        yield 'CSS in size' => ['file', ['size' => '1px']];
        yield 'negative size' => ['file', ['size' => -1]];
        yield 'excessive size' => ['file', ['size' => 100000001]];
        yield 'invalid title' => ['file', ['title' => []]];
        yield 'mismatched video identity' => ['video', ['mediaId' => str_repeat('b', 64).'.vid']];
        yield 'missing video identity' => ['video', ['mediaId' => '']];
        yield 'foreign provider' => ['video', ['src' => 'https://elsewhere.test/embed/123']];
        yield 'HTML embed' => ['video', ['src' => '<iframe src="https://vimeo.com/123456">']];
        yield 'provider host spoof' => ['video', ['src' => 'https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ']];
        yield 'oversized caption' => ['video', ['caption' => str_repeat('x', 1001)]];
    }

    public function testFileAndVideoRenderingEscapesLabelsAndUsesOnlySafeLazyPlayers(): void
    {
        $document = $this->document();
        $document['content'][0]['attrs']['title'] = '<script>Guide</script>';
        $document['content'][1]['attrs']['title'] = '" onclick="alert(1)';
        $document['content'][1]['attrs']['caption'] = '<img src=x onerror=alert(1)>';
        $document['content'][] = ['type' => 'video', 'attrs' => [
            'mediaId' => ExternalVideo::fromUrl('https://vimeo.com/123456789/abcdef1234')->id(), 'src' => 'https://vimeo.com/123456789/abcdef1234',
            'title' => 'Private film', 'caption' => '',
        ]];
        $blocks = new DocumentBlocks($this->createStub(DynamicBlocks::class), new AsciiSlugger());
        $loader = new FilesystemLoader(dirname(__DIR__, 3).'/packages/cms/templates');
        $loader->addPath(dirname(__DIR__, 3).'/packages/cms/templates', 'cms');
        $loader->addPath(dirname(__DIR__, 3).'/packages/cms/src/Content/UI/Templates', 'content');
        $twig = new Environment($loader, ['autoescape' => 'html']);
        PublicTemplates::register($twig);
        $twig->addFunction(new TwigFunction('document_block', static fn (): string => ''));
        $twig->addFunction(new TwigFunction('video_embed_url', $blocks->videoEmbedUrl(...)));
        $twig->addFunction(new TwigFunction('composer_embed', $blocks->embed(...)));
        $twig->addFunction(new TwigFunction('document_outline', $blocks->outline(...)));
        $twig->addFunction(new TwigFunction('document_context', $blocks->context(...)));
        $twig->addFunction(new TwigFunction('document_gallery', static fn (array $attributes): array => $attributes));
        $twig->addFunction(new TwigFunction('path', static fn (string $route, array $parameters): string => '/media/files/'.$parameters['id']));
        $template = $twig->createTemplate('{% import "@cms/document.html.twig" as ui %}{{ ui.node(document, context|default({})) }}');
        $normalized = Document::fromArray($document)->toArray();
        $html = $template->render(['document' => $normalized]);
        self::assertStringContainsString('href="/media/files/'.str_repeat('a', 64).'.pdf"', $html);
        self::assertStringContainsString('&lt;script&gt;Guide&lt;/script&gt;', $html);
        self::assertStringNotContainsString('<script>', $html);
        self::assertStringNotContainsString('<img src=x', $html);
        self::assertStringContainsString('src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"', $html);
        self::assertStringContainsString('src="https://player.vimeo.com/video/123456789?h=abcdef1234"', $html);
        self::assertSame(2, substr_count($html, 'loading="lazy"'));
        self::assertSame(2, substr_count($html, 'referrerpolicy="strict-origin-when-cross-origin"'));
        self::assertStringNotContainsString('autoplay', $html);
        self::assertSame('', $blocks->videoEmbedUrl('https://evil.test/video'));
        $preview = $template->render(['document' => $normalized, 'context' => ['mediaPreview' => true]]);
        self::assertStringNotContainsString('<iframe', $preview);
        self::assertSame(2, substr_count($preview, 'video-frame video-preview-placeholder'));
        self::assertSame(2, substr_count($preview, 'Preview video from the media library or view the live page.'));
        self::assertStringContainsString('&lt;img src=x onerror=alert(1)&gt;', $preview);
        self::assertStringContainsString('Private film', $preview);
        self::assertStringContainsString('href="/media/files/', $preview);
        $custom = (new CustomContentBlockRenderer())->present(['title' => 'Sidebar film', 'document' => $normalized], ['mediaPreview' => true]);
        $sidebar = $twig->render($custom->template, $custom->parameters);
        self::assertStringNotContainsString('<iframe', $sidebar);
        self::assertStringContainsString('Sidebar film', $sidebar);
        self::assertStringContainsString('video-preview-placeholder', $sidebar);
    }

    public function testDraftAndPublishedFileVideoReferencesRemainIndependent(): void
    {
        $configuration = ORMSetup::createConfig(true);
        $configuration->setUseSchemaEditorApi(true);
        $configuration->enableNativeLazyObjects(true);
        $configuration->setMetadataDriverImpl(new SimplifiedXmlDriver([
            dirname(__DIR__, 3).'/packages/cms/src/Content/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Content\Domain',
        ]));
        $em = new EntityManager(DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]), $configuration);
        try {
            (new SchemaTool($em))->createSchema([$em->getClassMetadata(PageMediaReference::class)]);
            $references = new PageMediaReferences($em->getConnection());
            $page = new Page('Media', 'media-guide', '', document: Document::fromArray($this->document()));
            $page->publish();
            $references->replace($page);
            $rows = $em->getConnection()->fetchAllAssociative('SELECT asset_id, draft, published FROM content_media_references ORDER BY asset_id');
            self::assertCount(2, $rows);
            self::assertSame([1, 1], array_column($rows, 'published'));
            $page->reviseDocument('Media', 'media-guide', Document::fromPlainText('Draft without media'));
            $references->replace($page);
            $rows = $em->getConnection()->fetchAllAssociative('SELECT asset_id, draft, published FROM content_media_references ORDER BY asset_id');
            self::assertSame([0, 0], array_column($rows, 'draft'));
            self::assertSame([1, 1], array_column($rows, 'published'));
            $page->publish();
            $references->replace($page);
            self::assertSame([], $em->getConnection()->fetchAllAssociative('SELECT * FROM content_media_references'));
        } finally {
            $em->close();
            $em->getConnection()->close();
        }
    }

    private function document(): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'file', 'attrs' => ['src' => '/media/files/'.str_repeat('a', 64).'.pdf', 'name' => 'guide.pdf', 'title' => 'A useful guide', 'size' => 4200]],
            ['type' => 'video', 'attrs' => ['mediaId' => ExternalVideo::fromUrl('https://youtu.be/dQw4w9WgXcQ')->id(), 'src' => 'https://youtu.be/dQw4w9WgXcQ?si=tracking', 'title' => 'A film', 'caption' => 'A film caption']],
        ]];
    }
}
