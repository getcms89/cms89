<?php

declare(strict_types=1);

namespace App\Tests\Themes\UI\Http;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Filesystem\Filesystem;

final class SidebarAreaTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private ?string $installedId = null;
    private ?string $archive = null;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
    }

    protected function tearDown(): void
    {
        if (null !== $this->installedId) {
            if (!preg_match('/^test-areas-[a-f0-9]{12}$/D', $this->installedId)) {
                throw new \LogicException('Unexpected fixture ID.');
            }
            (new Filesystem())->remove(self::getContainer()->getParameter('kernel.project_dir').'/var/themes_test/'.$this->installedId);
        }
        if (null !== $this->archive && is_file($this->archive)) {
            unlink($this->archive);
        }
        parent::tearDown();
    }

    public function testOnlyAdministratorsCanManageSidebarAreas(): void
    {
        $this->browser->request('GET', '/admin/appearance/evergreen/areas');
        self::assertResponseRedirects('http://localhost/login');
        self::getContainer()->get(ManageUsers::class)->create('writer@example.test', 'test-password-123', 'editor');
        $this->login('writer@example.test');
        $this->browser->request('GET', '/admin/appearance/evergreen/areas');
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('POST', '/admin/appearance/evergreen/areas/postSidebar/reorder', [], [], ['CONTENT_TYPE' => 'application/json'], '{"version":0,"order":[]}');
        self::assertResponseStatusCodeSame(403);
    }

    public function testThemeDecidesAvailableAreasAndBlocks(): void
    {
        $id = $this->install();
        $this->login();
        $this->browser->request('GET', '/admin/appearance/'.$id.'/areas');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Theme areas');
        self::assertSelectorTextContains('.page-heading', 'shared content areas');
        self::assertSelectorTextContains('.theme-area-card .microcopy', 'everywhere this area is used');
        self::assertSelectorCount(2, '[data-theme-area]');
        self::assertSelectorTextContains('[data-theme-area="postSidebar"] h2', 'Story extras <script>');
        self::assertSelectorNotExists('[data-theme-area] script');
        self::assertSelectorExists('a[href="/admin/appearance/'.$id.'/areas/postSidebar/new/blog.recentPosts"]');
        self::assertSelectorExists('a[href="/admin/appearance/'.$id.'/areas/postSidebar/new/blog.search"]');
        self::assertSelectorNotExists('a[href$="/new/blog.categories"]');
        self::assertSelectorTextContains('[data-theme-area="postSidebar"] .theme-area-count', '0 / 2 blocks');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        foreach (['postSidebar/new/blog.categories', 'unknown/new/blog.search', 'postSidebar/'.str_repeat('a', 32).'/edit'] as $path) {
            $this->browser->request('GET', '/admin/appearance/'.$id.'/areas/'.$path);
            self::assertResponseStatusCodeSame(404);
        }
    }

    public function testAddingAndEditingBlocksSavesDraftAndPreservesOtherAreas(): void
    {
        $id = $this->install();
        $this->login();
        $this->addRecent($id, 'Latest stories', 3);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame('evergreen', $state->activeId);
        self::assertSame([], $state->activeAreas);
        self::assertSame('Latest stories', $state->areasById[$id]['postSidebar'][0]['settings']['title']);
        self::assertSame(3, $state->areasById[$id]['postSidebar'][0]['settings']['count']);
        self::assertSame('Keep this block', $state->areasById[$id]['footer'][0]['settings']['title']);
        $block = $state->areasById[$id]['postSidebar'][0]['id'];
        $this->browser->request('GET', '/admin/appearance/'.$id.'/areas/postSidebar/'.$block.'/edit');
        $this->browser->submitForm('Save block', ['sidebar_block_settings[title]' => 'More from this site', 'sidebar_block_settings[count]' => '7']);
        self::assertResponseRedirects('/admin/appearance/'.$id.'/areas', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame('More from this site', $state->areasById[$id]['postSidebar'][0]['settings']['title']);
        self::assertSame(7, $state->areasById[$id]['postSidebar'][0]['settings']['count']);
        self::assertSame('Keep this block', $state->areasById[$id]['footer'][0]['settings']['title']);
        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        $this->browser->submitForm('Activate theme');
        self::assertResponseRedirects('/admin/appearance', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame($id, $state->activeId);
        self::assertSame($state->areasById[$id], $state->activeAreas);
        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        self::assertSelectorNotExists('.theme-publishbar form');

        $this->browser->request('GET', '/admin/appearance/'.$id.'/areas/postSidebar/'.$block.'/edit');
        $this->browser->submitForm('Save block', ['sidebar_block_settings[title]' => 'An area-only change']);
        self::assertResponseRedirects('/admin/appearance/'.$id.'/areas', 303);
        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        self::assertSelectorTextContains('.theme-publishbar', 'Saved changes ready to apply');
        $this->browser->request('GET', '/admin/appearance');
        self::assertSelectorTextContains('[data-theme-card="'.$id.'"] .theme-card-status', 'Saved changes ready to apply');
        self::assertSelectorNotExists('[data-theme-card="'.$id.'"] form');

        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        $this->browser->submitForm('Apply saved design');
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->followRedirect();
        self::assertSelectorNotExists('[data-theme-card="'.$id.'"] .theme-card-status');
        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        self::assertSelectorNotExists('.theme-publishbar form');
    }

    public function testBlocksCanBeMovedRemovedAndReorderedWithoutLosingSettings(): void
    {
        $id = $this->install();
        $this->login();
        $this->addRecent($id, 'First', 2);
        $this->addRecent($id, 'Second', 4);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        [$first, $second] = $state->areasById[$id]['postSidebar'];
        $crawler = $this->browser->request('GET', '/admin/appearance/'.$id.'/areas');
        self::assertSelectorNotExists('[data-theme-area="postSidebar"] a[href*="/new/"]');
        self::assertSelectorExists('[data-area-block="'.$first['id'].'"] button[aria-label="Move Recent posts up"][disabled]');
        $this->browser->submit($crawler->filter('[data-area-block="'.$first['id'].'"] form[action$="/down"]')->form());
        self::assertResponseRedirects('/admin/appearance/'.$id.'/areas', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame([$second, $first], $state->areasById[$id]['postSidebar']);
        $crawler = $this->browser->followRedirect();
        $list = $crawler->filter('[data-theme-area="postSidebar"] [data-theme-area-list]');
        $this->browser->jsonRequest('POST', '/admin/appearance/'.$id.'/areas/postSidebar/reorder', ['version' => $state->version, 'order' => [$first['id'], $second['id']]], ['HTTP_X_CSRF_TOKEN' => $list->attr('data-csrf')]);
        self::assertResponseIsSuccessful();
        self::assertSame([$first, $second], self::getContainer()->get(ThemeManager::class)->state()->areasById[$id]['postSidebar']);
        $crawler = $this->browser->request('GET', '/admin/appearance/'.$id.'/areas');
        $this->browser->submit($crawler->filter('[data-area-block="'.$first['id'].'"] form[action$="/remove"]')->form());
        self::assertResponseRedirects('/admin/appearance/'.$id.'/areas', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame([$second], $state->areasById[$id]['postSidebar']);
        self::assertSame('Keep this block', $state->areasById[$id]['footer'][0]['settings']['title']);
    }

    public function testInvalidStaleAndForgedRequestsCannotChangeBlocks(): void
    {
        $id = $this->install();
        $this->login();
        $this->addRecent($id, 'Keep this', 2);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        $block = $state->areasById[$id]['postSidebar'][0]['id'];
        $crawler = $this->browser->request('GET', '/admin/appearance/'.$id.'/areas');
        $stale = $crawler->filter('[data-area-block="'.$block.'"] form[action$="/remove"]')->form()->getPhpValues();
        $list = $crawler->filter('[data-theme-area="postSidebar"] [data-theme-area-list]');
        $token = $list->attr('data-csrf');
        $this->browser->jsonRequest('POST', '/admin/appearance/'.$id.'/areas/postSidebar/reorder', ['version' => $state->version, 'order' => []], ['HTTP_X_CSRF_TOKEN' => $token]);
        self::assertResponseStatusCodeSame(422);
        $this->browser->jsonRequest('POST', '/admin/appearance/'.$id.'/areas/postSidebar/reorder', ['version' => $state->version, 'order' => [$block]], ['HTTP_X_CSRF_TOKEN' => 'forged']);
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/admin/appearance/'.$id.'/areas/postSidebar/'.$block.'/edit');
        $this->browser->submitForm('Save block', ['sidebar_block_settings[count]' => '99']);
        self::assertResponseStatusCodeSame(422);
        self::assertSame($state->version, self::getContainer()->get(ThemeManager::class)->state()->version);
        $this->browser->request('GET', '/admin/appearance/'.$id.'/areas/postSidebar/'.$block.'/edit');
        $this->browser->submitForm('Save block', ['sidebar_block_settings[title]' => 'Updated']);
        self::assertResponseRedirects('/admin/appearance/'.$id.'/areas', 303);
        $this->browser->request('POST', '/admin/appearance/'.$id.'/areas/postSidebar/'.$block.'/remove', $stale);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('Updated', self::getContainer()->get(ThemeManager::class)->state()->areasById[$id]['postSidebar'][0]['settings']['title']);
        $this->browser->request('POST', '/admin/appearance/'.$id.'/areas/postSidebar/'.$block.'/remove', ['theme_area_remove_'.$block => ['version' => '2', '_token' => 'forged']]);
        self::assertResponseStatusCodeSame(403);
    }

    public function testCustomContentHasReusableRichEditorAndRejectsMalformedDocument(): void
    {
        $id = $this->install();
        $this->login();
        $this->browser->request('GET', '/admin/appearance/'.$id.'/areas/footer/new/content.custom');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('input[type="hidden"][data-document-field-value]');
        self::assertSelectorExists('[data-document-field="sidebar_block_settings_document"]');
        $document = ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A useful sidebar note.']]]]];
        $this->browser->submitForm('Add block', ['sidebar_block_settings[title]' => 'About us', 'sidebar_block_settings[document]' => json_encode($document, JSON_THROW_ON_ERROR)]);
        self::assertResponseRedirects('/admin/appearance/'.$id.'/areas', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        $placement = $state->areasById[$id]['footer'][1];
        self::assertEquals($document, $placement['settings']['document']);
        $this->browser->request('GET', '/admin/appearance/'.$id.'/areas/footer/'.$placement['id'].'/edit');
        $this->browser->submitForm('Save block', ['sidebar_block_settings[document]' => '{"broken"']);
        self::assertResponseStatusCodeSame(422);
        self::assertSame($state->version, self::getContainer()->get(ThemeManager::class)->state()->version);
    }

    private function addRecent(string $id, string $title, int $count): void
    {
        $this->browser->request('GET', '/admin/appearance/'.$id.'/areas/postSidebar/new/blog.recentPosts');
        self::assertResponseIsSuccessful();
        $this->browser->submitForm('Add block', ['sidebar_block_settings[title]' => $title, 'sidebar_block_settings[count]' => (string) $count]);
        self::assertResponseRedirects('/admin/appearance/'.$id.'/areas', 303);
    }

    private function install(): string
    {
        $id = 'test-areas-'.bin2hex(random_bytes(6));
        $path = tempnam(sys_get_temp_dir(), 'cms89-area-ui-');
        if (false === $path) {
            throw new \RuntimeException('Cannot create theme fixture.');
        }
        unlink($path);
        $this->archive = $path.'.zip';
        $zip = new \ZipArchive();
        if (true !== $zip->open($this->archive, \ZipArchive::CREATE | \ZipArchive::OVERWRITE)) {
            throw new \RuntimeException('Cannot create theme ZIP.');
        }
        $zip->addFromString('theme.json', json_encode([
            'apiVersion' => 1, 'id' => $id, 'name' => 'Area test theme', 'version' => '1.0.0',
            'styles' => ['assets/theme.css'],
            'areas' => [
                'postSidebar' => ['label' => 'Story extras <script>', 'allowedBlocks' => ['blog.recentPosts', 'blog.search'], 'maxBlocks' => 2],
                'footer' => ['label' => 'Footer', 'allowedBlocks' => ['blog.search', 'content.custom'], 'maxBlocks' => 3, 'defaults' => [
                    ['id' => str_repeat('1', 32), 'type' => 'blog.search', 'settings' => ['title' => 'Keep this block', 'placeholder' => 'Find a story']],
                ]],
            ],
        ], JSON_THROW_ON_ERROR));
        $zip->addFromString('assets/theme.css', ':root { --area-test: 1; }');
        $zip->close();
        self::getContainer()->get(ThemeManager::class)->install($this->archive);
        $this->installedId = $id;

        return $id;
    }
}
