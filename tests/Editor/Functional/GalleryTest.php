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
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class GalleryTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $csrf;
    private string $pageId;
    private array $images;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/editor/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
        $this->pageId = $config['page']['id'];
        $temporary = tempnam(sys_get_temp_dir(), 'cms89-gallery-');
        try {
            file_put_contents($temporary, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
            $media = self::getContainer()->get(MediaLibrary::class);
            $this->images = [$media->upload($temporary, 'First.png'), $media->upload($temporary, 'Second.png')];
        } finally {
            unlink($temporary);
        }
    }

    public function testGalleryPublicationKeepsDraftImagesPrivateAndReleasesOnlyItsLiveReferences(): void
    {
        $document = $this->gallery();
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->pageId, [
            'title' => 'Gallery page', 'slug' => 'gallery-page', 'version' => 0, 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/media', ['contentType' => 'page', 'contentId' => $this->pageId]);
        $uses = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame(2, $uses['total']);
        $this->browser->jsonRequest('POST', '/admin/editor/preview', ['pageId' => $this->pageId, 'title' => 'Gallery', 'document' => $document], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.content-gallery .gallery-item');
        self::assertSelectorNotExists('script[src*="galleries.js"]');
        $cookies = $this->browser->getCookieJar()->all();
        $this->browser->restart();
        foreach ($this->images as $image) {
            $this->browser->request('GET', '/media/images/'.$image->id.'/sizes/320');
            self::assertResponseStatusCodeSame(404);
        }
        $this->cookies($cookies);
        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->pageId.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', '/gallery-page');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.content-gallery img[loading="lazy"][srcset]');
        self::assertSelectorTextContains('.content-gallery', '<script>First caption</script>');
        self::assertSelectorNotExists('.content-gallery script');
        self::assertSelectorExists('script[src*="galleries.js"]');
        foreach ($this->images as $image) {
            $this->browser->request('GET', '/media/images/'.$image->id.'/sizes/320');
            self::assertResponseIsSuccessful();
        }
        $this->cookies($cookies);
        $document['content'][0]['attrs']['images'] = [$document['content'][0]['attrs']['images'][0]];
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->pageId, [
            'title' => 'Gallery page', 'slug' => 'gallery-page', 'version' => $page['version'], 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', '/media/images/'.$this->images[1]->id);
        self::assertResponseIsSuccessful();
        $this->cookies($cookies);
        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->pageId.'/publish', ['version' => $page['version']]);
        $this->browser->restart();
        $this->browser->request('GET', '/media/images/'.$this->images[1]->id);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/media/images/'.$this->images[0]->id);
        self::assertResponseIsSuccessful();
        $this->cookies($cookies);
        $this->send('POST', '/admin/editor/api/pages/'.$this->pageId.'/unpublish', ['version' => $page['version']]);
        $this->browser->restart();
        $this->browser->request('GET', '/media/images/'.$this->images[0]->id);
        self::assertResponseStatusCodeSame(404);
    }

    public function testAllThemesRenderGalleriesAndLoadTheirScriptOnlyWhenInteractiveContentIsPresent(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $gallery = $pages->save($this->pageId, 0, 'Gallery', 'gallery', $this->gallery());
        $pages->publish($gallery->id, $gallery->version);
        $plain = $pages->save(bin2hex(random_bytes(16)), 0, 'Plain', 'plain', [
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Words without a gallery.']]]],
        ]);
        $pages->publish($plain->id, $plain->version);
        foreach (['after-hours', 'evergreen', 'mosaic'] as $theme) {
            $themes = self::getContainer()->get(ThemeManager::class);
            $themes->activate($theme, $themes->state()->version);
            $this->browser->request('GET', '/gallery');
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(2, '.content-gallery .gallery-item');
            self::assertSelectorExists('script[src*="galleries.js"]');
            $this->browser->request('GET', '/plain');
            self::assertResponseIsSuccessful();
            self::assertSelectorNotExists('script[src*="galleries.js"]');
            $this->browser->request('GET', '/gallery?theme_preview='.$theme);
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(2, '.content-gallery .gallery-item');
            self::assertSelectorNotExists('script[src*="galleries.js"]');
        }
        $pages = self::getContainer()->get(PageEditor::class);
        $gallery = $pages->get($gallery->id);
        $gallery = $pages->save($gallery->id, $gallery->version, $gallery->title, $gallery->slug, $this->gallery('grid', false));
        $pages->publish($gallery->id, $gallery->version);
        $this->browser->request('GET', '/gallery');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.gallery-item a, script[src*="galleries.js"]');
    }

    public function testPostAndSidebarGalleriesKeepTheirOwnReusableMediaReferences(): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Gallery story', 'gallery-story', $this->gallery('slideshow'));
        $posts->publish($post->id, $post->version);
        $this->browser->request('GET', '/blog/gallery-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.content-gallery[data-gallery-layout="slideshow"]');
        self::assertSelectorExists('script[src*="galleries.js"]');
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save($this->pageId, 0, 'A plain page', 'plain', ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Main content.']]]]]);
        $pages->publish($page->id, $page->version);
        $themes = self::getContainer()->get(ThemeManager::class);
        $draft = $themes->saveAreas('evergreen', ['mainSidebar' => [[
            'id' => str_repeat('a', 32), 'type' => 'content.custom', 'settings' => ['title' => 'A sidebar gallery', 'document' => $this->gallery()],
        ]]], $themes->state()->version);
        $draft = $themes->saveSidebarAssignments('evergreen', ['page' => 'area'], $draft->version);
        $themes->publishSidebars('evergreen', $draft->version);
        $this->browser->request('GET', '/plain');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[data-theme-area="mainSidebar"] .content-gallery');
        self::assertSelectorExists('script[src*="galleries.js"]');
    }

    private function gallery(string $layout = 'grid', bool $lightbox = true): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'gallery', 'attrs' => [
            'images' => [
                ['src' => '/media/images/'.$this->images[0]->id, 'alt' => 'A garden', 'caption' => '<script>First caption</script>'],
                ['src' => '/media/images/'.$this->images[1]->id, 'alt' => 'A beach', 'caption' => 'Second caption'],
            ], 'layout' => $layout, 'columns' => 3, 'lightbox' => $lightbox,
        ]]]];
    }

    private function send(string $method, string $url, array $payload): array
    {
        $this->browser->jsonRequest($method, $url, $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function cookies(array $cookies): void
    {
        foreach ($cookies as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
    }
}
