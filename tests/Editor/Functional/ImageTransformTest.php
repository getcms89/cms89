<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\File\UploadedFile;

final class ImageTransformTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $csrf;
    private string $id;

    protected function setUp(): void
    {
        $this->browser = static::createClient();
        $em = static::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        (static::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/editor/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
        $this->id = $config['page']['id'];
    }

    private function send(string $method, string $url, array $payload): array
    {
        $this->browser->jsonRequest($method, $url, $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    public function testIndependentPlacementsSavePreviewPublishAndKeepTheLibraryOriginalUntouched(): void
    {
        $file = tempnam(sys_get_temp_dir(), 'cms-transform-');
        file_put_contents($file, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAAEElEQVR4nGNwaDgAQQxwFgBXFAkBU3oiMwAAAABJRU5ErkJggg=='));
        try {
            $this->browser->request('POST', '/admin/editor/images', [], [
                'image' => new UploadedFile($file, 'Landscape.png', 'image/png', test: true),
            ], ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json']);
            self::assertResponseStatusCodeSame(201);
            $asset = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        } finally {
            unlink($file);
        }
        $original = static::getContainer()->get(MediaLibrary::class)->binary($asset['id']);
        $hash = hash_file('sha256', $original->path);
        $base = ['src' => $asset['src'], 'alt' => 'Landscape', 'size' => 'full', 'naturalWidth' => 3, 'naturalHeight' => 2];
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'image', 'attrs' => [...$base, 'caption' => 'First placement', 'width' => 55, 'rotation' => 90, 'flipX' => true, 'imageAlign' => 'right']],
            ['type' => 'image', 'attrs' => [...$base, 'caption' => 'Second placement', 'width' => 25, 'rotation' => 270, 'flipY' => true, 'imageAlign' => 'left']],
        ]];
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Adjusted images', 'slug' => 'adjusted-images', 'version' => 0, 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseIsSuccessful();
        $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($page['document'], $saved['document']);
        self::assertSame(55, $saved['document']['content'][0]['attrs']['width']);
        self::assertSame(25, $saved['document']['content'][1]['attrs']['width']);
        self::assertSame($asset['src'], $saved['document']['content'][0]['attrs']['src']);
        self::assertSame($asset['src'], $saved['document']['content'][1]['attrs']['src']);

        $this->browser->jsonRequest('POST', '/admin/editor/preview', ['title' => 'Adjusted images', 'document' => $document], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        $this->assertPlacementsRendered();

        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/adjusted-images');
        self::assertResponseIsSuccessful();
        $this->assertPlacementsRendered();

        $document['content'][0]['attrs']['rotation'] = 180;
        $document['content'][0]['attrs']['flipX'] = false;
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Adjusted images', 'slug' => 'adjusted-images', 'version' => $page['version'], 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/adjusted-images');
        self::assertSelectorExists('figure[data-rotation="90"][data-flip-x="true"]');
        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/adjusted-images');
        self::assertSelectorExists('figure[data-rotation="180"]');
        self::assertSelectorNotExists('figure[data-rotation="180"][data-flip-x]');
        self::assertSelectorExists('figure[data-rotation="270"][data-flip-y="true"]');

        $library = static::getContainer()->get(MediaLibrary::class);
        $unchanged = $library->find($asset['id']);
        self::assertSame(3, $unchanged->width);
        self::assertSame(2, $unchanged->height);
        self::assertSame(1, $library->list()->total);
        self::assertSame($hash, hash_file('sha256', $library->binary($asset['id'])->path));
    }

    private function assertPlacementsRendered(): void
    {
        self::assertSelectorCount(2, 'figure.content-image');
        self::assertSelectorExists('figure[data-width="55"][data-rotation="90"][data-flip-x="true"][data-image-align="right"][style="--image-width: 55%"]');
        self::assertSelectorExists('figure[data-width="25"][data-rotation="270"][data-flip-y="true"][data-image-align="left"]');
        self::assertSelectorCount(2, '.image-frame.has-dimensions[style="--image-aspect: 3 / 2; --image-ratio: 1.5"]');
        self::assertSelectorTextContains('figure[data-width="55"] > figcaption', 'First placement');
        self::assertSelectorTextContains('figure[data-width="25"] > figcaption', 'Second placement');
        self::assertSelectorNotExists('figcaption[style], figcaption[data-rotation]');
    }
}
