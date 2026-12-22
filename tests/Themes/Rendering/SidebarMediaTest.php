<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Media\Contracts\MediaUsageLookup;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

final class SidebarMediaTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $assetId;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A public story', 'sidebar-media-story', [
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A public article.']]]],
        ]);
        $posts->publish($post->id, $post->version);
        $path = tempnam(sys_get_temp_dir(), 'cms89-sidebar-image-');
        if (false === $path) {
            throw new \RuntimeException('Cannot create a sidebar image fixture.');
        }
        try {
            $image = imagecreatetruecolor(600, 400);
            imagefill($image, 0, 0, imagecolorallocate($image, 60, 110, random_int(80, 240)));
            imagepng($image, $path);
            imagedestroy($image);
            $this->assetId = self::getContainer()->get(MediaLibrary::class)->upload($path, 'Sidebar portrait.png')->id;
        } finally {
            unlink($path);
        }
    }

    public function testSidebarImagesBecomePublicOnlyWhenAppliedAndRevokeAccessAfterAppliedRemoval(): void
    {
        // Evergreen shows its sidebar next to posts once the post layout uses it.
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->saveSettings('evergreen', ['postLayout' => 'sidebar'], $manager->state()->version);
        $this->login();
        $this->browser->request('GET', '/admin/appearance/evergreen/areas/mainSidebar/new/content.custom');
        self::assertResponseIsSuccessful();
        $document = [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Meet our team.']]],
                ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$this->assetId, 'alt' => 'Our team portrait', 'caption' => 'The people behind the stories']],
            ],
        ];
        $this->browser->submitForm('Add block', [
            'sidebar_block_settings[title]' => 'About us',
            'sidebar_block_settings[document]' => json_encode($document, JSON_THROW_ON_ERROR),
        ]);
        self::assertResponseRedirects('/admin/appearance/evergreen/areas', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        $blocks = $state->areasById['evergreen']['mainSidebar'];
        $block = $blocks[array_key_last($blocks)]['id'];
        self::assertSame('evergreen', $state->activeId);
        self::assertFalse(self::getContainer()->get(MediaUsageLookup::class)->isPublished($this->assetId));
        $this->browser->restart();
        $this->assertImageStatus(404);

        $this->login();
        $this->apply('Apply saved design');
        $this->browser->restart();
        $this->browser->request('GET', '/blog/sidebar-media-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.sidebar-custom img[alt="Our team portrait"]');
        self::assertSelectorTextContains('.sidebar-custom', 'Meet our team.');
        self::assertSelectorTextContains('.sidebar-custom figcaption', 'The people behind the stories');
        $this->assertImageStatus(200);
        $response = $this->browser->getResponse();
        self::assertInstanceOf(BinaryFileResponse::class, $response);
        $cachedPath = $response->getFile()->getPathname();
        self::assertFileExists($cachedPath);

        $this->login();
        $crawler = $this->browser->request('GET', '/admin/appearance/evergreen/areas');
        $this->browser->submit($crawler->filter('[data-area-block="'.$block.'"] form[action$="/remove"]')->form());
        self::assertResponseRedirects('/admin/appearance/evergreen/areas', 303);
        $this->browser->restart();
        $this->assertImageStatus(200);
        $this->browser->request('GET', '/blog/sidebar-media-story');
        self::assertSelectorExists('.sidebar-custom img[alt="Our team portrait"]');

        $this->login();
        $this->apply('Apply saved design');
        $this->browser->restart();
        $this->assertImageStatus(404);
        self::assertFileExists($cachedPath);
        self::assertFalse(self::getContainer()->get(MediaUsageLookup::class)->isPublished($this->assetId));
        $this->browser->request('GET', '/blog/sidebar-media-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.sidebar-custom img');
    }

    private function assertImageStatus(int $status): void
    {
        foreach (['/media/images/'.$this->assetId, '/media/images/'.$this->assetId.'/sizes/320'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseStatusCodeSame($status);
        }
    }

    private function apply(string $action): void
    {
        $this->browser->request('GET', '/admin/appearance/evergreen/design');
        self::assertResponseIsSuccessful();
        $this->browser->submitForm($action);
        self::assertResponseRedirects('/admin/appearance', 303);
    }
}
