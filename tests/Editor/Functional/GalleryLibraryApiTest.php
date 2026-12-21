<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Media\Contracts\GalleryLibrary;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class GalleryLibraryApiTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $image;
    private string $source;
    private string $csrf;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('gallery-editor@example.test', 'test-password-123', 'editor');
        $users->create('gallery-reader@example.test', 'test-password-123', 'user');
        $this->image = tempnam(sys_get_temp_dir(), 'gallery-api-');
        file_put_contents($this->image, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
        $asset = self::getContainer()->get(MediaLibrary::class)->upload($this->image, 'Reusable image.png');
        $this->source = '/media/images/'.$asset->id;
    }

    protected function tearDown(): void
    {
        if (isset($this->image) && is_file($this->image)) {
            unlink($this->image);
        }
        parent::tearDown();
    }

    public function testEditorsCanCreateUpdateArchiveAndRestoreVersionedReusableGalleries(): void
    {
        $this->loginForEditor();
        $this->write('POST', '/admin/editor/galleries', $this->payload());
        self::assertResponseStatusCodeSame(201);
        $cache = $this->browser->getResponse()->headers;
        self::assertTrue($cache->hasCacheControlDirective('private'), 'Gallery administration data must remain private.');
        self::assertTrue($cache->hasCacheControlDirective('no-store'), 'Gallery administration responses must not be stored.');
        self::assertFalse($cache->hasCacheControlDirective('public'));
        $gallery = $this->json()['gallery'];
        self::assertSame('A reusable gallery', $gallery['name']);
        self::assertSame(1, $gallery['version']);
        self::assertSame(0, $gallery['usageCount']);
        self::assertSame(0, $gallery['publishedUsageCount']);
        self::assertSame($this->source, $gallery['images'][0]['src']);
        self::assertFalse($gallery['archived']);
        $url = '/admin/editor/galleries/'.$gallery['id'];
        $this->browser->request('GET', '/admin/editor/galleries');
        self::assertResponseIsSuccessful();
        self::assertSame(1, $this->json()['total']);
        self::assertSame($gallery['id'], $this->json()['items'][0]['id']);

        $this->write('PUT', $url, [...$this->payload(), 'name' => 'Updated gallery', 'version' => 1, 'layout' => 'slideshow']);
        self::assertResponseIsSuccessful();
        self::assertSame(2, $this->json()['gallery']['version']);
        self::assertSame('slideshow', $this->json()['gallery']['layout']);
        $this->write('PUT', $url, [...$this->payload(), 'version' => 1, 'name' => 'A stale title']);
        self::assertResponseStatusCodeSame(409);
        self::assertStringContainsString('changed', $this->json()['message']);

        $this->write('POST', $url.'/archive', ['version' => 2]);
        self::assertResponseIsSuccessful();
        self::assertTrue($this->json()['gallery']['archived']);
        self::assertSame(3, $this->json()['gallery']['version']);
        $this->browser->request('GET', '/admin/editor/galleries');
        self::assertSame(0, $this->json()['total']);
        $this->browser->request('GET', '/admin/editor/galleries?status=archived');
        self::assertSame(1, $this->json()['total']);
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSame('Updated gallery', $this->json()['gallery']['name']);
        self::assertNotNull(self::getContainer()->get(GalleryLibrary::class)->resolve($gallery['id']));
        $this->write('POST', $url.'/restore', ['version' => 3]);
        self::assertResponseIsSuccessful();
        self::assertFalse($this->json()['gallery']['archived']);
        self::assertSame(4, $this->json()['gallery']['version']);
    }

    public function testWritesRequireCsrfAndRejectMissingAssetsInvalidShapesAndStaleActions(): void
    {
        $this->loginForEditor();
        $this->browser->jsonRequest('POST', '/admin/editor/galleries', $this->payload(), ['HTTP_X_CSRF_TOKEN' => 'invalid']);
        self::assertResponseStatusCodeSame(403);
        foreach ([
            [...$this->payload(), 'images' => []],
            [...$this->payload(), 'images' => [['src' => 'https://example.test/not-library.png']]],
            [...$this->payload(), 'images' => [['src' => '/media/images/'.str_repeat('f', 64).'.png']]],
            [...$this->payload(), 'images' => [['src' => $this->source, 'caption' => str_repeat('x', 1001)]]],
            [...$this->payload(), 'name' => ''],
            [...$this->payload(), 'columns' => 8],
        ] as $payload) {
            $this->write('POST', '/admin/editor/galleries', $payload);
            self::assertResponseStatusCodeSame(422);
        }
        self::assertSame(0, self::getContainer()->get(GalleryLibrary::class)->list()->total);
        $this->browser->request('GET', '/admin/editor/galleries?status=unknown');
        self::assertResponseStatusCodeSame(422);
        $this->browser->request('GET', '/admin/editor/galleries?limit=101');
        self::assertResponseStatusCodeSame(422);
        $this->browser->request('GET', '/admin/editor/galleries/'.str_repeat('f', 32));
        self::assertResponseStatusCodeSame(404);
    }

    public function testAnonymousAndRegularAccountsCannotReadOrWritePrivateGalleryAdministration(): void
    {
        $this->browser->request('GET', '/admin/editor/galleries');
        self::assertResponseRedirects('http://localhost/login');
        $this->loginForEditor('gallery-reader@example.test');
        $this->browser->request('GET', '/admin/editor/galleries');
        self::assertResponseStatusCodeSame(403);
        $this->browser->jsonRequest('POST', '/admin/editor/galleries', $this->payload(), ['HTTP_X_CSRF_TOKEN' => 'invalid']);
        self::assertResponseStatusCodeSame(403);
        self::assertSame(0, self::getContainer()->get(GalleryLibrary::class)->list()->total);
    }

    private function loginForEditor(string $email = 'gallery-editor@example.test'): void
    {
        $this->login($email);
        if ('gallery-editor@example.test' === $email) {
            $crawler = $this->browser->request('GET', '/admin/media');
            $config = json_decode($crawler->filter('[data-media-config]')->attr('data-media-config'), true, flags: JSON_THROW_ON_ERROR);
            $this->csrf = $config['csrf'];
        }
    }

    private function payload(): array
    {
        return ['name' => 'A reusable gallery', 'images' => [['src' => $this->source, 'alt' => 'A landscape', 'caption' => 'A useful caption.']], 'layout' => 'grid', 'columns' => 3, 'lightbox' => true];
    }

    private function write(string $method, string $url, array $payload): void
    {
        $this->browser->jsonRequest($method, $url, $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
    }

    private function json(): array
    {
        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }
}
