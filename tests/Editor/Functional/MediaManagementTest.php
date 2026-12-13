<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\File\UploadedFile;

#[Group('database')]
final class MediaManagementTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $csrf;
    private string $file;

    protected function setUp(): void
    {
        $this->browser = static::createClient();
        TestDatabase::reset(static::getContainer()->get(EntityManagerInterface::class));
        static::getContainer()->get(CreateAdministrator::class)('admin@example.test', 'test-password-123');
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
        $crawler = $this->browser->request('GET', '/admin/media');
        $config = json_decode($crawler->filter('[data-media-config]')->attr('data-media-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
        $this->file = tempnam(sys_get_temp_dir(), 'cms89-media-management-http-');
        file_put_contents($this->file, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
    }

    protected function tearDown(): void
    {
        if (isset($this->file) && is_file($this->file)) {
            unlink($this->file);
        }
        parent::tearDown();
    }

    public function testMetadataArchiveRestoreAndQueriesPreserveTheOriginalSource(): void
    {
        $image = $this->upload('Original.png');
        self::assertSame(1, $image['version']);
        self::assertSame('Original.png', $image['filename']);
        self::assertStringContainsString('/sizes/320', $image['thumbnailSrc']);
        self::assertStringContainsString('/sizes/1280', $image['previewSrc']);
        $itemUrl = '/admin/editor/media/items/'.$image['id'];
        $updated = $this->json('PUT', $itemUrl.'/metadata', [
            'version' => $image['version'], 'name' => 'Ocean_100%', 'alt' => 'A blue coast', 'caption' => 'Summer',
        ]);
        self::assertResponseIsSuccessful();
        self::assertSame('Original.png', $updated['filename']);
        self::assertSame($image['src'], $updated['src']);
        self::assertSame(2, $updated['version']);
        self::assertSame('A blue coast', $updated['alt']);
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/admin/editor/media', ['search' => '_100%', 'sort' => 'name']);
        self::assertResponseIsSuccessful();
        self::assertSame([$image['id']], array_column($this->response()['items'], 'id'));
        $this->json('PUT', $itemUrl.'/metadata', ['version' => 1, 'name' => 'Stale']);
        self::assertResponseStatusCodeSame(409);
        $archived = $this->json('POST', $itemUrl.'/archive', ['version' => 2]);
        self::assertResponseIsSuccessful();
        self::assertTrue($archived['archived']);
        $this->browser->request('GET', '/admin/editor/media');
        self::assertSame(0, $this->response()['total']);
        $this->browser->request('GET', '/admin/editor/media', ['status' => 'archived']);
        self::assertSame([$image['id']], array_column($this->response()['items'], 'id'));
        foreach ([$image['src'], $image['thumbnailSrc'], $image['previewSrc'], $itemUrl] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
        }
        $this->json('PUT', $itemUrl.'/metadata', ['version' => 3, 'name' => 'Archived edit']);
        self::assertResponseStatusCodeSame(422);
        $restored = $this->json('POST', $itemUrl.'/restore', ['version' => 3]);
        self::assertResponseIsSuccessful();
        self::assertFalse($restored['archived']);
        self::assertSame('Ocean_100%', $restored['name']);
        self::assertSame(4, $restored['version']);
        foreach (['sort' => 'invalid', 'usage' => 'invalid', 'status' => 'invalid'] as $key => $value) {
            $this->browser->request('GET', '/admin/editor/media', [$key => $value]);
            self::assertResponseStatusCodeSame(422);
        }
    }

    public function testBatchWritesRequireExpectedVersionsValidPayloadsAndCsrf(): void
    {
        $one = $this->upload('One.png');
        $two = $this->upload('Two.png');
        $items = [['id' => $one['id'], 'version' => 1], ['id' => $two['id'], 'version' => 1]];
        $this->json('PUT', '/admin/editor/media/items/'.$two['id'].'/metadata', ['version' => 1, 'name' => 'Updated']);
        self::assertResponseIsSuccessful();
        $this->json('POST', '/admin/editor/media/batch', ['items' => $items, 'action' => 'archive']);
        self::assertResponseStatusCodeSame(409);
        $this->browser->request('GET', '/admin/editor/media');
        self::assertSame(2, $this->response()['total']);
        $items[1]['version'] = 2;
        $this->json('POST', '/admin/editor/media/batch', ['items' => $items, 'action' => 'archive'], 'invalid');
        self::assertResponseStatusCodeSame(403);
        $result = $this->json('POST', '/admin/editor/media/batch', ['items' => $items, 'action' => 'archive']);
        self::assertResponseIsSuccessful();
        self::assertSame([true, true], array_column($result['items'], 'archived'));
        foreach ([
            ['items' => [], 'action' => 'archive'],
            ['items' => [['id' => 'invalid', 'version' => 1]], 'action' => 'archive'],
            ['items' => array_fill(0, 2, ['id' => $one['id'], 'version' => $result['items'][0]['version']]), 'action' => 'restore'],
            ['items' => [['id' => $one['id'], 'version' => null]], 'action' => 'restore'],
            ['items' => $items, 'action' => 'destroy'],
        ] as $payload) {
            $this->json('POST', '/admin/editor/media/batch', $payload);
            self::assertResponseStatusCodeSame(422);
        }
        $this->json('POST', '/admin/editor/media/items/'.str_repeat('0', 64).'.png/archive', ['version' => 1]);
        self::assertResponseStatusCodeSame(404);
        static::getContainer()->get(ManageUsers::class)->create('visitor@example.test', 'test-password-123', 'user');
        $this->browser->restart();
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'visitor@example.test', '_password' => 'test-password-123']);
        $this->json('POST', '/admin/editor/media/batch', ['items' => $items, 'action' => 'archive']);
        self::assertResponseStatusCodeSame(403);
        $this->json('PUT', '/admin/editor/media/items/'.$one['id'].'/metadata', ['version' => 2, 'name' => 'Forbidden']);
        self::assertResponseStatusCodeSame(403);
        $this->json('POST', '/admin/editor/media/items/'.$one['id'].'/delete', ['version' => 2]);
        self::assertResponseStatusCodeSame(403);
    }

    public function testFilesAndCollectionsCanBeDeletedWithCurrentVersionsAndCsrf(): void
    {
        $collection = $this->json('POST', '/admin/editor/media/folders', ['name' => 'Trip']);
        self::assertResponseIsSuccessful();
        $one = $this->upload('One.png');
        $two = $this->upload('Two.png');
        $three = $this->upload('Three.png');
        $moved = $this->json('PATCH', '/admin/editor/media/items/'.$three['id'], ['folderId' => $collection['id'], 'version' => 1]);
        self::assertResponseIsSuccessful();
        $deleteUrl = '/admin/editor/media/items/'.$one['id'].'/delete';

        $this->json('POST', $deleteUrl, ['version' => 1], 'invalid');
        self::assertResponseStatusCodeSame(403);
        $this->json('POST', $deleteUrl, ['version' => 2]);
        self::assertResponseStatusCodeSame(409);
        self::assertSame(['deleted' => true], $this->json('POST', $deleteUrl, ['version' => 1]));
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/admin/editor/media/items/'.$one['id']);
        self::assertResponseStatusCodeSame(404);
        $this->json('POST', $deleteUrl, ['version' => 1]);
        self::assertResponseStatusCodeSame(404);

        $this->json('POST', '/admin/editor/media/batch', ['items' => [['id' => $two['id'], 'version' => 1]], 'action' => 'delete', 'folderId' => $collection['id']]);
        self::assertResponseStatusCodeSame(422);
        $result = $this->json('POST', '/admin/editor/media/batch', ['items' => [['id' => $two['id'], 'version' => 1]], 'action' => 'delete']);
        self::assertResponseIsSuccessful();
        self::assertSame([], $result['items']);

        $folderUrl = '/admin/editor/media/folders/'.$collection['id'];
        $this->browser->request('DELETE', $folderUrl, server: ['HTTP_X_CSRF_TOKEN' => 'invalid', 'HTTP_ACCEPT' => 'application/json']);
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('DELETE', $folderUrl, server: ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json']);
        self::assertResponseIsSuccessful();
        self::assertSame(['deleted' => true], $this->response());
        $this->browser->request('GET', '/admin/editor/media/folders');
        self::assertSame([], $this->response()['folders']);
        $this->browser->request('GET', '/admin/editor/media/items/'.$three['id']);
        self::assertResponseIsSuccessful();
        self::assertNull($this->response()['folderId']);
        self::assertSame($moved['src'], $this->response()['src']);
        $this->browser->request('GET', '/admin/editor/media');
        self::assertSame([$three['id']], array_column($this->response()['items'], 'id'));
        $this->browser->request('DELETE', $folderUrl, server: ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json']);
        self::assertResponseStatusCodeSame(422);
    }

    public function testUploadRetryKeysRecoverCompletedFilesAndRejectInvalidKeys(): void
    {
        $key = str_repeat('a', 32);
        $first = $this->upload('First.png', $key);
        $retry = $this->upload('Retry.png', $key);
        self::assertSame($first['id'], $retry['id']);
        self::assertSame('First.png', $retry['filename']);
        $this->browser->request('GET', '/admin/editor/media');
        self::assertSame(1, $this->response()['total']);
        $this->upload('Invalid.png', 'bad key', 422);
        file_put_contents($this->file, file_get_contents($this->file).'different');
        $this->upload('Different.png', $key, 422);
        $this->browser->request('GET', '/admin/editor/media');
        self::assertSame(1, $this->response()['total']);
    }

    public function testDuplicateCheckOffersAnActiveItemWithoutChangingTheOriginalOrConsumingTheRetryKey(): void
    {
        $key = str_repeat('b', 32);
        $first = $this->upload('First.png', $key, checkDuplicate: true);
        $again = $this->upload('Retry.png', $key, checkDuplicate: true);
        self::assertSame($first['id'], $again['id']);
        $otherKey = str_repeat('c', 32);
        $choice = $this->upload('Duplicate.png', $otherKey, 200, true);
        self::assertSame($first['id'], $choice['duplicate']['id']);
        self::assertSame('First.png', $choice['duplicate']['name']);
        $this->browser->request('GET', '/admin/editor/media');
        self::assertSame(1, $this->response()['total']);
        self::assertNull($this->response()['summary']);

        $copy = $this->upload('Copy.png', $otherKey);
        self::assertNotSame($first['id'], $copy['id']);
        self::assertSame($copy['id'], $this->upload('Retry of copy.png', $otherKey, checkDuplicate: true)['id']);
        foreach ([$copy, $first] as $item) {
            $this->json('POST', '/admin/editor/media/items/'.$item['id'].'/archive', ['version' => 1]);
            self::assertResponseIsSuccessful();
        }
        $new = $this->upload('Active.png', checkDuplicate: true);
        self::assertNotSame($copy['id'], $new['id']);
        $this->browser->request('GET', '/admin/editor/media?usage=history&limit=1&search=unmatched&summary=1');
        self::assertResponseIsSuccessful();
        self::assertSame(0, $this->response()['total']);
        self::assertSame(['active' => 1, 'unfiled' => 1, 'unused' => 1, 'history' => 0, 'archived' => 2, 'bytes' => $first['bytes']], $this->response()['summary']);
    }

    private function upload(string $name, ?string $key = null, int $expected = 201, bool $checkDuplicate = false): array
    {
        $params = array_filter(['uploadKey' => $key, 'checkDuplicate' => $checkDuplicate ? '1' : null]);
        $this->browser->request('POST', '/admin/editor/media/upload', $params, [
            'file' => new UploadedFile($this->file, $name, 'image/png', test: true),
        ], ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json']);
        self::assertResponseStatusCodeSame($expected);

        return $this->response();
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
}
