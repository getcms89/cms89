<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class ReusableGalleryPublicationTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $csrf;
    private array $adminCookies;
    private array $images;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('shared-gallery@example.test', 'test-password-123');
        $media = self::getContainer()->get(MediaLibrary::class);
        $temporary = tempnam(sys_get_temp_dir(), 'shared-gallery-publication-');
        $this->images = [];
        try {
            foreach ([[160, 40, 20], [30, 150, 80]] as $index => [$red, $green, $blue]) {
                $image = imagecreatetruecolor(8, 6);
                imagefill($image, 0, 0, imagecolorallocate($image, $red, $green, $blue));
                imagepng($image, $temporary);
                imagedestroy($image);
                $asset = $media->upload($temporary, 'Gallery image '.($index + 1).'.png');
                $this->images[] = ['src' => '/media/images/'.$asset->id, 'alt' => 'Image '.($index + 1), 'caption' => 'Original caption'];
            }
        } finally {
            unlink($temporary);
        }
        $this->login('shared-gallery@example.test');
        $crawler = $this->browser->request('GET', '/admin/media');
        $config = json_decode($crawler->filter('[data-media-config]')->attr('data-media-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
        $this->adminCookies = $this->browser->getCookieJar()->all();
    }

    public function testSharedGalleryUpdatesPublicPageAndImageAuthorizationWithoutRepublishingThePage(): void
    {
        $gallery = $this->createGallery();
        $pageId = bin2hex(random_bytes(16));
        $page = $this->write('PUT', '/admin/editor/api/pages/'.$pageId, [
            'version' => 0, 'title' => 'Shared gallery page', 'slug' => 'shared-gallery-page',
            'document' => $this->document($gallery),
        ]);
        $published = $this->write('POST', '/admin/editor/api/pages/'.$pageId.'/publish', ['version' => $page['version']]);
        $publishedVersion = $published['version'];

        $this->anonymous();
        $this->browser->request('GET', '/shared-gallery-page');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.content-gallery .gallery-item');
        self::assertSelectorExists('.gallery-item[data-gallery-source="'.$this->images[0]['src'].'"]');
        self::assertSelectorTextContains('.content-gallery', 'Original caption');
        $this->imageStatus($this->images[0]['src'], 200);
        $this->imageStatus($this->images[0]['src'].'/sizes/320', 200);
        $this->imageStatus($this->images[1]['src'], 404);

        $replacement = [...$this->images[1], 'caption' => '<script>A new shared caption</script>'];
        $this->administrator();
        $updated = $this->write('PUT', '/admin/editor/galleries/'.$gallery['id'], [
            'version' => $gallery['version'], 'name' => $gallery['name'],
            'images' => [$replacement], 'layout' => 'slideshow', 'columns' => 4, 'lightbox' => false,
        ])['gallery'];
        self::assertSame(1, $updated['usageCount']);
        self::assertSame(1, $updated['publishedUsageCount']);
        self::assertSame($pageId, $updated['usages'][0]['id']);
        self::assertSame($publishedVersion, self::getContainer()->get(PageEditor::class)->get($pageId)->version);

        $this->anonymous();
        $this->browser->request('GET', '/shared-gallery-page');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.content-gallery[data-gallery-layout="slideshow"][data-columns="4"][data-gallery-lightbox="false"]');
        self::assertSelectorCount(1, '.content-gallery .gallery-item');
        self::assertSelectorExists('.gallery-item[data-gallery-source="'.$this->images[1]['src'].'"]');
        self::assertSelectorNotExists('.gallery-item[data-gallery-source="'.$this->images[0]['src'].'"]');
        self::assertSelectorTextContains('.content-gallery', '<script>A new shared caption</script>');
        self::assertSelectorNotExists('.content-gallery script');
        $this->imageStatus($this->images[1]['src'], 200);
        $this->imageStatus($this->images[1]['src'].'/sizes/640', 200);
        $this->imageStatus($this->images[0]['src'], 404);
        $this->imageStatus($this->images[0]['src'].'/sizes/320', 404);

        $this->administrator();
        $archived = $this->write('POST', '/admin/editor/galleries/'.$gallery['id'].'/archive', ['version' => $updated['version']])['gallery'];
        self::assertTrue($archived['archived']);
        self::assertSame($publishedVersion, self::getContainer()->get(PageEditor::class)->get($pageId)->version);
        $this->anonymous();
        $this->browser->request('GET', '/shared-gallery-page');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.gallery-item[data-gallery-source="'.$this->images[1]['src'].'"]');
        self::assertSelectorTextContains('.content-gallery', 'A new shared caption');
        $this->imageStatus($this->images[1]['src'], 200);

        $this->administrator();
        $this->write('POST', '/admin/editor/api/pages/'.$pageId.'/unpublish', ['version' => $publishedVersion]);
        $this->anonymous();
        $this->browser->request('GET', '/shared-gallery-page');
        self::assertResponseStatusCodeSame(404);
        $this->imageStatus($this->images[1]['src'], 404);
        $this->imageStatus($this->images[1]['src'].'/sizes/640', 404);
    }

    public function testAnIndependentGalleryCopyKeepsItsOwnImagesAndCaptionsAfterTheSharedGalleryChanges(): void
    {
        $gallery = $this->createGallery();
        $pages = self::getContainer()->get(PageEditor::class);
        $shared = $pages->save(bin2hex(random_bytes(16)), 0, 'Shared gallery', 'linked-gallery', $this->document($gallery));
        $shared = $pages->publish($shared->id, $shared->version);
        $local = $pages->save(bin2hex(random_bytes(16)), 0, 'Independent copy', 'independent-gallery', $this->document($gallery, false));
        $local = $pages->publish($local->id, $local->version);

        $this->write('PUT', '/admin/editor/galleries/'.$gallery['id'], [
            'version' => $gallery['version'], 'name' => $gallery['name'],
            'images' => [[...$this->images[1], 'caption' => 'Only the shared gallery changed.']],
            'layout' => 'grid', 'columns' => 2, 'lightbox' => true,
        ]);
        self::assertSame($shared->version, self::getContainer()->get(PageEditor::class)->get($shared->id)->version);
        self::assertSame($local->version, self::getContainer()->get(PageEditor::class)->get($local->id)->version);
        $this->anonymous();
        $this->browser->request('GET', '/linked-gallery');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.gallery-item[data-gallery-source="'.$this->images[1]['src'].'"]');
        self::assertSelectorTextContains('.content-gallery', 'Only the shared gallery changed.');
        $this->browser->request('GET', '/independent-gallery');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.gallery-item[data-gallery-source="'.$this->images[0]['src'].'"]');
        self::assertSelectorTextContains('.content-gallery', 'Original caption');
        self::assertSelectorTextNotContains('.content-gallery', 'Only the shared gallery changed.');
        $this->imageStatus($this->images[0]['src'], 200, 'An independent published copy is still a valid owner of the old image.');

        $this->administrator();
        $this->write('POST', '/admin/editor/api/pages/'.$local->id.'/unpublish', ['version' => $local->version]);
        $this->anonymous();
        $this->imageStatus($this->images[0]['src'], 404);
        $this->imageStatus($this->images[1]['src'], 200);
    }

    public function testPublishedBlogPostsAlsoResolveTheCurrentGalleryAndItsLiveImageReferences(): void
    {
        $gallery = $this->createGallery();
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A shared photo story', 'shared-photo-story', $this->document($gallery));
        $post = $posts->publish($post->id, $post->version);
        $this->write('PUT', '/admin/editor/galleries/'.$gallery['id'], [
            'version' => $gallery['version'], 'name' => $gallery['name'], 'images' => [$this->images[1]],
            'layout' => 'grid', 'columns' => 2, 'lightbox' => true,
        ]);
        self::assertSame($post->version, self::getContainer()->get(PostEditor::class)->get($post->id)->version);
        $this->anonymous();
        $this->browser->request('GET', '/blog/shared-photo-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.gallery-item[data-gallery-source="'.$this->images[1]['src'].'"]');
        self::assertSelectorNotExists('.gallery-item[data-gallery-source="'.$this->images[0]['src'].'"]');
        $this->imageStatus($this->images[1]['src'], 200);
        $this->imageStatus($this->images[0]['src'], 404);
    }

    private function createGallery(): array
    {
        return $this->write('POST', '/admin/editor/galleries', [
            'name' => 'Shared field notes', 'images' => [$this->images[0]],
            'layout' => 'grid', 'columns' => 3, 'lightbox' => true,
        ], 201)['gallery'];
    }

    private function document(array $gallery, bool $linked = true): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'gallery', 'attrs' => [
            ...($linked ? ['galleryId' => $gallery['id']] : []),
            'images' => $gallery['images'], 'layout' => $gallery['layout'],
            'columns' => $gallery['columns'], 'lightbox' => $gallery['lightbox'],
        ]]]];
    }

    private function write(string $method, string $url, array $payload, int $status = 200): array
    {
        $this->browser->jsonRequest($method, $url, $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseStatusCodeSame($status);

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function anonymous(): void
    {
        $this->browser->restart();
    }

    private function administrator(): void
    {
        foreach ($this->adminCookies as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
    }

    private function imageStatus(string $url, int $status, string $message = ''): void
    {
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame($status, $message);
    }
}
