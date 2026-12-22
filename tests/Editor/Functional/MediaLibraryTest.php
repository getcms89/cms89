<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\File\UploadedFile;

#[Group('database')]
final class MediaLibraryTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $csrf;
    private string $pageId;
    private string $file;

    protected function setUp(): void
    {
        $this->browser = static::createClient();
        $em = static::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $createAdmin = static::getContainer()->get(CreateAdministrator::class);
        $createAdmin('admin@example.test', 'test-password-123');
        $createAdmin('editor@example.test', 'test-password-123');
        $this->loginForEditor('admin@example.test');
        $this->file = tempnam(sys_get_temp_dir(), 'cms-media-http-');
        file_put_contents($this->file, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
    }

    protected function tearDown(): void
    {
        if (isset($this->file) && is_file($this->file)) {
            unlink($this->file);
        }
        parent::tearDown();
    }

    private function loginForEditor(string $email): void
    {
        $this->login($email);
        $crawler = $this->browser->request('GET', '/admin/editor/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
        $this->pageId = $config['page']['id'];
    }

    private function json(string $method, string $url, array $data, ?string $csrf = null): array
    {
        $this->browser->jsonRequest($method, $url, $data, ['HTTP_X_CSRF_TOKEN' => $csrf ?? $this->csrf]);

        return $this->response();
    }

    private function response(): array
    {
        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function upload(string $name = 'Landscape.png', ?string $folderId = null): array
    {
        $this->browser->request('POST', '/admin/editor/images', null === $folderId ? [] : ['folderId' => $folderId], [
            'image' => new UploadedFile($this->file, $name, 'image/png', test: true),
        ], ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json', 'CONTENT_TYPE' => 'multipart/form-data']);
        self::assertResponseStatusCodeSame(201);

        return $this->response();
    }

    public function testUploadsBecomeReusableSiteMediaAndFoldersDoNotChangeImageUrls(): void
    {
        $folder = $this->json('POST', '/admin/editor/media/folders', ['name' => 'Brand']);
        self::assertResponseStatusCodeSame(201);
        $asset = $this->upload('Landscape 100%_done.png', $folder['id']);
        self::assertSame($folder['id'], $asset['folderId']);
        self::assertSame([], $asset['usages']);
        self::assertSame('site', $asset['scope']);
        self::assertStringNotContainsString('path', json_encode($asset));
        $this->browser->request('GET', '/admin/editor/media', ['folderId' => $folder['id'], 'search' => '100%_']);
        self::assertResponseIsSuccessful();
        self::assertSame(1, $this->response()['total']);
        self::assertSame($asset['id'], $this->response()['items'][0]['id']);
        $this->browser->request('GET', '/admin/editor/media', ['contentType' => 'page', 'contentId' => $this->pageId]);
        self::assertSame(0, $this->response()['total']);

        $this->json('PUT', '/admin/editor/media/folders/'.$folder['id'], ['name' => 'Shared brand']);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/media/folders');
        self::assertSame([['id' => $folder['id'], 'name' => 'Shared brand', 'count' => 1, 'archivedCount' => 0, 'totalCount' => 1, 'scope' => 'site']], $this->response()['folders']);

        $moved = $this->json('PATCH', '/admin/editor/media/items/'.$asset['id'], ['folderId' => null]);
        self::assertResponseIsSuccessful();
        self::assertSame($asset['src'], $moved['src']);
        $this->browser->request('GET', '/admin/editor/media', ['folderId' => 'unfiled']);
        self::assertSame(1, $this->response()['total']);
        $this->browser->restart();
        $this->loginForEditor('editor@example.test');
        $this->browser->request('GET', '/admin/editor/media/items/'.$asset['id']);
        self::assertResponseIsSuccessful();
        self::assertSame($asset['id'], $this->response()['id']);
        $this->browser->request('GET', $asset['src']);
        self::assertResponseIsSuccessful();
    }

    private function savePage(string $id, int $version, string $slug, ?string $source): array
    {
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A page with reusable media']]],
        ]];
        if (null !== $source) {
            $document['content'][] = ['type' => 'image', 'attrs' => ['src' => $source, 'alt' => 'Landscape', 'caption' => $slug]];
        }

        return $this->json('PUT', '/admin/editor/api/pages/'.$id, [
            'title' => $slug, 'slug' => $slug, 'version' => $version, 'document' => $document,
        ]);
    }

    public function testAnAssetCanServeMultiplePagesAndPublishedUsageUsesTheLiveSnapshot(): void
    {
        $asset = $this->upload();
        $firstId = $this->pageId;
        $secondId = bin2hex(random_bytes(16));
        $first = $this->savePage($firstId, 0, 'first-page', $asset['src']);
        self::assertResponseIsSuccessful();
        $second = $this->savePage($secondId, 0, 'second-page', $asset['src']);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/media/items/'.$asset['id']);
        $uses = $this->response()['usages'];
        self::assertCount(2, $uses);
        self::assertTrue($uses[0]['draft']);
        self::assertFalse($uses[0]['published']);
        $this->browser->request('GET', '/admin/editor/media', ['contentType' => 'page', 'contentId' => $firstId]);
        self::assertSame($asset['id'], $this->response()['items'][0]['id']);
        $first = $this->json('POST', '/admin/editor/api/pages/'.$firstId.'/publish', ['version' => $first['version']]);
        $second = $this->json('POST', '/admin/editor/api/pages/'.$secondId.'/publish', ['version' => $second['version']]);
        $first = $this->savePage($firstId, $first['version'], 'first-page', null);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/media/items/'.$asset['id']);
        $uses = array_column($this->response()['usages'], null, 'id');
        self::assertFalse($uses[$firstId]['draft']);
        self::assertTrue($uses[$firstId]['published']);

        $cookies = $this->browser->getCookieJar()->all();
        $this->browser->restart();
        $this->browser->request('GET', $asset['src']);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/media');
        self::assertResponseRedirects('http://localhost/login');
        foreach ($cookies as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
        $this->json('POST', '/admin/editor/api/pages/'.$firstId.'/publish', ['version' => $first['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', $asset['src']);
        self::assertResponseIsSuccessful();
        foreach ($cookies as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
        $this->json('POST', '/admin/editor/api/pages/'.$secondId.'/unpublish', ['version' => $second['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', $asset['src']);
        self::assertResponseStatusCodeSame(404);
    }

    public function testLibraryAndFolderMutationsValidateInputsAndCsrf(): void
    {
        $asset = $this->upload();
        $folder = $this->json('POST', '/admin/editor/media/folders', ['name' => 'Photos']);
        foreach ([
            ['POST', '/admin/editor/media/folders', ['name' => 'New']],
            ['PUT', '/admin/editor/media/folders/'.$folder['id'], ['name' => 'Renamed']],
            ['PATCH', '/admin/editor/media/items/'.$asset['id'], ['folderId' => $folder['id']]],
        ] as [$method, $url, $payload]) {
            $this->json($method, $url, $payload, 'invalid');
            self::assertResponseStatusCodeSame(403);
        }
        $this->json('POST', '/admin/editor/media/folders', ['name' => '   ']);
        self::assertResponseStatusCodeSame(422);
        $this->json('PATCH', '/admin/editor/media/items/'.$asset['id'], ['folderId' => str_repeat('a', 32)]);
        self::assertResponseStatusCodeSame(422);
        foreach ([['limit' => 1000], ['offset' => -1], ['folderId' => '../private'], ['contentType' => 'page']] as $query) {
            $this->browser->request('GET', '/admin/editor/media', $query);
            self::assertResponseStatusCodeSame(422);
        }
        $this->browser->request('GET', '/admin/editor/media/items/'.$asset['id']);
        self::assertNull($this->response()['folderId']);
        $this->browser->restart();
        foreach (['/admin/editor/media', '/admin/editor/media/folders', '/admin/editor/media/items/'.$asset['id']] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseRedirects('http://localhost/login');
        }
    }
}
