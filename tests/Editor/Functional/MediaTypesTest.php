<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Application\ReadImage;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\File\UploadedFile;

final class MediaTypesTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $csrf;
    private string $pageId;
    private array $temporary = [];

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
        $crawler = $this->browser->request('GET', '/admin/editor/new');
        self::assertResponseIsSuccessful();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
        $this->pageId = $config['page']['id'];
        self::assertSame('/admin/editor/media/upload', $config['mediaUploadUrl']);
        self::assertSame('/admin/editor/media/videos', $config['mediaVideoUrl']);
    }

    protected function tearDown(): void
    {
        foreach ($this->temporary as $path) {
            if (is_file($path)) {
                unlink($path);
            }
        }
        parent::tearDown();
    }

    public function testPdfUploadNeedsNoCollectionAndFollowsPublishedPageAndPostReferences(): void
    {
        $pdf = $this->upload($this->pdf(), 'Practical guide.pdf', 'application/pdf');
        self::assertSame('document', $pdf['kind']);
        self::assertNull($pdf['folderId']);
        self::assertSame(0, $pdf['width']);
        self::assertMatchesRegularExpression('~^/media/files/[a-f0-9]{64}\.pdf$~D', $pdf['src']);
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'application/pdf');
        self::assertResponseHeaderSame('X-Content-Type-Options', 'nosniff');
        self::assertStringContainsString('attachment;', $this->browser->getResponse()->headers->get('Content-Disposition'));
        self::assertStringContainsString('Practical guide.pdf', $this->browser->getResponse()->headers->get('Content-Disposition'));
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertNull(self::getContainer()->get(ReadImage::class)($pdf['id'], true));
        $this->browser->request('GET', '/media/images/'.$pdf['id']);
        self::assertResponseStatusCodeSame(404);

        $document = $this->document([$this->fileNode($pdf, 'Download the guide <script>')]);
        $page = $this->json('PUT', '/admin/editor/api/pages/'.$this->pageId, [
            'version' => 0, 'title' => 'Resources', 'slug' => 'resources', 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        $used = $this->listing(['contentType' => 'page', 'contentId' => $this->pageId, 'kind' => 'document']);
        self::assertSame([$pdf['id']], array_column($used['items'], 'id'));
        self::assertTrue($used['items'][0]['usages'][0]['draft']);
        self::assertFalse($used['items'][0]['usages'][0]['published']);
        $cookies = $this->browser->getCookieJar()->all();
        $this->browser->restart();
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseStatusCodeSame(404);
        $this->restoreCookies($cookies);
        $page = $this->json('POST', '/admin/editor/api/pages/'.$this->pageId.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', '/resources');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.content-file a[href="'.$pdf['src'].'"]');
        self::assertSelectorTextContains('.content-file', 'Download the guide <script>');
        self::assertSelectorNotExists('.content-file script');
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseIsSuccessful();

        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A shared resource', 'shared-resource', $document);
        $post = $posts->publish($post->id, $post->version);
        $this->restoreCookies($cookies);
        $this->json('POST', '/admin/editor/api/pages/'.$this->pageId.'/unpublish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseIsSuccessful();
        self::getContainer()->get(PostEditor::class)->unpublish($post->id, $post->version);
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseStatusCodeSame(404);
    }

    public function testVideoLinksAreReusableTypedAndRenderedWithSafeProviderUrls(): void
    {
        $folder = $this->json('POST', '/admin/editor/media/folders', ['name' => 'Tutorials']);
        self::assertResponseStatusCodeSame(201);
        $youtube = $this->json('POST', '/admin/editor/media/videos', [
            'url' => 'https://youtu.be/M7lc1UVf-VE?si=tracking', 'name' => 'A tutorial <script>', 'folderId' => $folder['id'],
        ]);
        self::assertResponseStatusCodeSame(201);
        self::assertSame('video', $youtube['kind']);
        self::assertSame('youtube', $youtube['provider']);
        self::assertSame('https://www.youtube.com/watch?v=M7lc1UVf-VE', $youtube['src']);
        self::assertSame('https://www.youtube-nocookie.com/embed/M7lc1UVf-VE', $youtube['embedUrl']);
        self::assertMatchesRegularExpression('/^[a-f0-9]{64}\.vid$/D', $youtube['id']);
        $same = $this->json('POST', '/admin/editor/media/videos', ['url' => $youtube['src'], 'name' => 'Another insertion']);
        self::assertResponseStatusCodeSame(201);
        self::assertSame($youtube['id'], $same['id']);
        self::assertSame($folder['id'], $same['folderId']);
        self::assertSame($youtube['name'], $same['name']);
        $vimeo = $this->json('POST', '/admin/editor/media/videos', ['url' => 'https://player.vimeo.com/video/76979871?h=abc123def0', 'name' => 'Private link example']);
        self::assertResponseStatusCodeSame(201);
        self::assertSame('https://vimeo.com/76979871/abc123def0', $vimeo['src']);
        self::assertStringContainsString('h=abc123def0', $vimeo['embedUrl']);
        self::assertSame(2, $this->listing(['kind' => 'video'])['total']);
        self::assertSame(0, $this->listing(['kind' => 'image'])['total']);
        $this->browser->request('GET', '/admin/editor/media/items/'.$youtube['id']);
        self::assertResponseIsSuccessful();

        $document = $this->document(array_map(static fn (array $item): array => [
            'type' => 'video', 'attrs' => ['mediaId' => $item['id'], 'src' => $item['src'], 'title' => $item['name'], 'caption' => 'A video caption'],
        ], [$youtube, $vimeo]));
        $page = $this->json('PUT', '/admin/editor/api/pages/'.$this->pageId, [
            'version' => 0, 'title' => 'Watch', 'slug' => 'watch', 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        self::assertSame(2, $this->listing(['contentType' => 'page', 'contentId' => $this->pageId, 'kind' => 'video'])['total']);
        $this->browser->jsonRequest('POST', '/admin/editor/preview', [
            'pageId' => $this->pageId, 'title' => 'Watch', 'document' => $document,
        ], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.video-preview-placeholder');
        self::assertSelectorNotExists('.content-video iframe');
        self::assertSelectorTextContains('.video-preview-placeholder', 'Preview video from the media library');
        $cookies = $this->browser->getCookieJar()->all();
        $this->json('POST', '/admin/editor/api/pages/'.$this->pageId.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', '/watch');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.content-video iframe[loading="lazy"][referrerpolicy="strict-origin-when-cross-origin"]');
        self::assertSelectorExists('iframe[src="'.$youtube['embedUrl'].'"]');
        self::assertSelectorExists('iframe[src="'.$vimeo['embedUrl'].'"]');
        self::assertSelectorNotExists('.content-video script, iframe[src*="autoplay=1"]');
        self::assertSelectorTextContains('.content-video figcaption', 'A video caption');

        $this->restoreCookies($cookies);
        foreach (['after-hours', 'evergreen', 'mosaic'] as $theme) {
            $themes = self::getContainer()->get(ThemeManager::class);
            $themes->activate($theme, $themes->state()->version);
            $this->browser->request('GET', '/watch');
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(2, '.content-video iframe');
            $this->browser->request('GET', '/watch?theme_preview='.$theme);
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(2, '.video-preview-placeholder');
            self::assertSelectorNotExists('.content-video iframe');
        }
    }

    public function testGeneralUploadsFilterByKindAndPreserveImageOnlyUploadCompatibility(): void
    {
        $pdf = $this->upload($this->pdf(), 'Notes.html', 'application/pdf');
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseIsSuccessful();
        self::assertStringContainsString('Notes.html.pdf', $this->browser->getResponse()->headers->get('Content-Disposition'));
        $image = $this->upload(base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='), 'Picture.png', 'image/png');
        self::assertSame('image', $image['kind']);
        self::assertSame(2, $this->listing()['total']);
        self::assertSame([$image['id']], array_column($this->listing(['kind' => 'image'])['items'], 'id'));
        self::assertSame([$pdf['id']], array_column($this->listing(['kind' => 'document'])['items'], 'id'));
        $this->browser->request('GET', '/admin/editor/media?kind=audio');
        self::assertResponseStatusCodeSame(422);

        $file = $this->temporary($this->pdf());
        $this->browser->request('POST', '/admin/editor/images', [], ['image' => new UploadedFile($file, 'Notes.pdf', 'application/pdf', test: true)], [
            'HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json',
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSame(2, $this->listing()['total']);
    }

    public function testMediaWritesRejectUnsafeFilesProviderUrlsAndMissingAuthorization(): void
    {
        foreach ([
            'https://youtube.com.evil.test/watch?v=M7lc1UVf-VE', 'https://www.youtube.com@evil.test/watch?v=M7lc1UVf-VE',
            'https://127.0.0.1/internal', 'javascript:alert(1)', '<iframe src="https://youtube.com"></iframe>',
        ] as $url) {
            $this->json('POST', '/admin/editor/media/videos', ['url' => $url]);
            self::assertResponseStatusCodeSame(422);
        }
        foreach ([['<script>alert(1)</script>', 'fake.pdf', 'application/pdf'], ['MZ executable', 'file.exe', 'application/octet-stream']] as [$body, $name, $mime]) {
            $this->upload($body, $name, $mime, 422);
        }
        $this->json('POST', '/admin/editor/media/videos', ['url' => 'https://youtu.be/M7lc1UVf-VE'], 'invalid');
        self::assertResponseStatusCodeSame(403);
        $this->upload($this->pdf(), 'Notes.pdf', 'application/pdf', 403, 'invalid');
        self::assertSame(0, $this->listing()['total']);
        self::getContainer()->get(ManageUsers::class)->create('visitor@example.test', 'test-password-123', 'user');
        $this->browser->restart();
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'visitor@example.test', '_password' => 'test-password-123']);
        foreach (['/admin/editor/media', '/admin/media'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseStatusCodeSame(403);
        }
        $this->json('POST', '/admin/editor/media/videos', ['url' => 'https://youtu.be/M7lc1UVf-VE']);
        self::assertResponseStatusCodeSame(403);
    }

    public function testPdfVisibilityAlsoFollowsThemeSidebarPublication(): void
    {
        $pdf = $this->upload($this->pdf(), 'Shared sidebar.pdf', 'application/pdf');
        $themes = self::getContainer()->get(ThemeManager::class);
        $draft = $themes->saveAreas('evergreen', ['mainSidebar' => [[
            'id' => str_repeat('a', 32), 'type' => 'content.custom',
            'settings' => ['title' => 'Downloads', 'document' => $this->document([$this->fileNode($pdf)])],
        ]]], $themes->state()->version);
        $cookies = $this->browser->getCookieJar()->all();
        $this->browser->restart();
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseStatusCodeSame(404);
        self::getContainer()->get(ThemeManager::class)->publishSidebars('evergreen', $draft->version);
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseIsSuccessful();
        $this->restoreCookies($cookies);
        $themes = self::getContainer()->get(ThemeManager::class);
        $draft = $themes->saveAreas('evergreen', ['mainSidebar' => []], $themes->state()->version);
        $themes->publishSidebars('evergreen', $draft->version);
        $this->browser->restart();
        $this->browser->request('GET', $pdf['src']);
        self::assertResponseStatusCodeSame(404);
    }

    private function upload(string $body, string $name, string $mime, int $expected = 201, ?string $token = null): array
    {
        $path = $this->temporary($body);
        $this->browser->request('POST', '/admin/editor/media/upload', [], ['file' => new UploadedFile($path, $name, $mime, test: true)], [
            'HTTP_X_CSRF_TOKEN' => $token ?? $this->csrf, 'HTTP_ACCEPT' => 'application/json',
        ]);
        self::assertResponseStatusCodeSame($expected);

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function listing(array $query = []): array
    {
        $this->browser->request('GET', '/admin/editor/media', $query);
        self::assertResponseIsSuccessful();

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function json(string $method, string $url, array $payload, ?string $token = null): array
    {
        $this->browser->jsonRequest($method, $url, $payload, ['HTTP_X_CSRF_TOKEN' => $token ?? $this->csrf]);

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function temporary(string $body): string
    {
        $path = tempnam(sys_get_temp_dir(), 'cms89-media-http-');
        if (false === $path) {
            throw new \RuntimeException('Cannot create media fixture.');
        }
        file_put_contents($path, $body);
        $this->temporary[] = $path;

        return $path;
    }

    private function pdf(): string
    {
        return "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n";
    }

    private function document(array $nodes): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => $nodes];
    }

    private function fileNode(array $file, string $title = 'Download PDF'): array
    {
        return ['type' => 'file', 'attrs' => ['src' => $file['src'], 'name' => $file['name'], 'title' => $title, 'size' => $file['bytes']]];
    }

    private function restoreCookies(array $cookies): void
    {
        foreach ($cookies as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
    }
}
