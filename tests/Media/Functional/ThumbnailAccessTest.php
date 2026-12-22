<?php

declare(strict_types=1);

namespace App\Tests\Media\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Media\Contracts\ImageVariants;
use Cms89\Cms\Media\Contracts\MediaFile;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

final class ThumbnailAccessTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $assetId;
    private string $pageId;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('editor@example.test', 'test-password-123', 'editor');
        $users->create('visitor@example.test', 'test-password-123', 'user');
        $temporary = tempnam(sys_get_temp_dir(), 'cms89-variant-http-');
        try {
            $image = imagecreatetruecolor(900, 600);
            imagefill($image, 0, 0, imagecolorallocate($image, 40, 120, 180));
            imagepng($image, $temporary);
            imagedestroy($image);
            $asset = self::getContainer()->get(MediaLibrary::class)->upload($temporary, 'A reusable header.png');
            $this->assetId = $asset->id;
            $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'An image page', 'an-image-page', [
                'version' => 1, 'type' => 'doc', 'content' => [
                    ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$asset->id, 'alt' => 'A public header']],
                ],
            ]);
            $this->pageId = $page->id;
        } finally {
            unlink($temporary);
        }
    }

    public function testCachedVariantsStillRequireEditorAccessOrAnActivePublishedReference(): void
    {
        $url = '/media/images/'.$this->assetId.'/sizes/320';
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(404);
        $this->login('visitor@example.test');
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(404);
        $this->browser->restart();
        $this->login('editor@example.test');
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'image/webp');
        self::assertResponseHeaderSame('X-Content-Type-Options', 'nosniff');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $response = $this->browser->getResponse();
        self::assertInstanceOf(BinaryFileResponse::class, $response);
        $cachedPath = $response->getFile()->getPathname();
        self::assertSame([320, 213], array_slice(getimagesize($cachedPath), 0, 2));
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($this->pageId);
        $pages->publish($page->id, $page->version);

        $this->browser->restart();
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSame($cachedPath, $this->browser->getResponse()->getFile()->getPathname());
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($this->pageId);
        $pages->unpublish($page->id, $page->version);
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(404);
        self::assertFileExists($cachedPath);
    }

    public function testUnsupportedDecoderFallsBackToTheAuthorizedOriginalWithoutBypassingPrivacy(): void
    {
        $this->browser->disableReboot();
        $variants = new class implements ImageVariants {
            public int $calls = 0;

            public function get(MediaFile $source, int $width): MediaFile
            {
                ++$this->calls;
                throw new UserFacingError('The decoder cannot read this valid source format.');
            }

            public function forget(string $id): void
            {
            }
        };
        self::getContainer()->set(ImageVariants::class, $variants);
        $url = '/media/images/'.$this->assetId.'/sizes/640';
        $source = self::getContainer()->get(MediaLibrary::class)->binary($this->assetId);
        self::assertNotNull($source);
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(404);
        self::assertSame(0, $variants->calls);
        $this->login('editor@example.test');
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'image/png');
        self::assertResponseHeaderSame('X-Content-Type-Options', 'nosniff');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertSame($source->path, $this->browser->getResponse()->getFile()->getPathname());
        self::assertSame(1, $variants->calls);

        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($this->pageId);
        $pages->publish($page->id, $page->version);
        $this->browser->getCookieJar()->clear();
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'image/png');
        self::assertSame($source->path, $this->browser->getResponse()->getFile()->getPathname());
        self::assertSame(2, $variants->calls);
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($this->pageId);
        $pages->unpublish($page->id, $page->version);
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(404);
        self::assertSame(2, $variants->calls);
    }

    public function testOnlyFixedSizesAndKnownImageIdentitiesAreRouted(): void
    {
        $this->login('editor@example.test');
        foreach (['480', '0', '99999'] as $width) {
            $this->browser->request('GET', '/media/images/'.$this->assetId.'/sizes/'.$width);
            self::assertResponseStatusCodeSame(404);
        }
        $this->browser->request('GET', '/media/images/'.str_repeat('f', 64).'.png/sizes/640');
        self::assertResponseStatusCodeSame(404);
    }
}
