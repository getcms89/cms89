<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class SidebarOptionsTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
    }

    public function testRefreshingReturnsNewlyAppliedChoicesWithoutPublishingDraftVariations(): void
    {
        $this->login();
        $this->apply('evergreen');
        $initial = $this->options();
        self::assertTrue($initial['supported']);
        self::assertSame([], $initial['variations']);
        self::assertSame('/admin/editor/sidebar-options', $initial['refreshUrl']);
        self::assertSame('/admin/appearance/evergreen/sidebars', $initial['manageUrl']);
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));

        $manager = self::getContainer()->get(ThemeManager::class);
        $id = str_repeat('b', 32);
        $manager->saveVariation('evergreen', $id, 'Support', [], $manager->state()->version);
        self::assertSame([], $this->options()['variations']);
        $this->apply('evergreen');
        $applied = $this->options();
        self::assertSame($id, $applied['variations'][0]['id']);
        self::assertSame('Support', $applied['variations'][0]['name']);
        $manager = self::getContainer()->get(ThemeManager::class);
        $before = $manager->state();
        $this->options();
        self::assertEquals($before, self::getContainer()->get(ThemeManager::class)->state());

        $crawler = $this->browser->request('GET', '/admin/editor/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($applied, $config['sidebarOptions']);
    }

    public function testEditorsCanRefreshChoicesWithoutBeingOfferedAdministratorManagement(): void
    {
        self::getContainer()->get(ManageUsers::class)->create('writer@example.test', 'test-password-123', 'editor');
        $this->apply('evergreen');
        $this->login('writer@example.test');
        $options = $this->options();
        self::assertTrue($options['supported']);
        self::assertSame('Main sidebar', $options['label']);
        self::assertNull($options['manageUrl']);
        self::assertSame('/admin/editor/sidebar-options', $options['refreshUrl']);
        $this->browser->request('POST', '/admin/editor/sidebar-options');
        self::assertResponseStatusCodeSame(405);
    }

    public function testUnsupportedThemesAndVisitorsCannotUseVariationManagementThroughRefresh(): void
    {
        $this->browser->request('GET', '/admin/editor/sidebar-options');
        self::assertResponseRedirects('http://localhost/login');
        $this->login();
        $this->apply('after-hours');
        $options = $this->options();
        self::assertFalse($options['supported']);
        self::assertSame([], $options['variations']);
        self::assertNull($options['manageUrl']);
        self::assertFalse($options['allowNone']);
    }

    public function testSavedPagesSeeTheirActualPublishedContextDefaultAndRefreshWithoutChangingTheirDraft(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Guide', 'guide', ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Published content.']]]]]);
        $page = $pages->publish($page->id, $page->version);
        $blog = new Page('Stories', 'stories', '', document: Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Published content.']]]]]), routeKey: 'blog.index');
        $blog->publish();
        self::getContainer()->get(PageRepository::class)->save($blog);
        $this->apply('evergreen');
        $manager = self::getContainer()->get(ThemeManager::class);
        $sidebar = str_repeat('a', 32);
        $manager->saveVariation('evergreen', $sidebar, 'Support', [], $manager->state()->version);
        $manager->saveSidebarAssignments('evergreen', ['page' => $sidebar, 'post' => 'theme', 'archive' => 'area', 'home' => 'none'], $manager->state()->version);
        $manager->publishSidebars('evergreen', $manager->state()->version);
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/editor/pages/'.$page->id);
        self::assertResponseIsSuccessful();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Pages', $config['sidebarOptions']['contextLabel']);
        self::assertSame('Support', $config['sidebarOptions']['inheritedLabel']);
        self::assertSame([], $config['page']['sidebar']);
        self::assertSame('/admin/editor/sidebar-options?pageId='.$page->id, $config['sidebarOptions']['refreshUrl']);
        $this->browser->request('GET', $config['sidebarOptions']['refreshUrl']);
        self::assertResponseIsSuccessful();
        self::assertSame($config['sidebarOptions'], json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR));

        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $page->id, []);
        $this->browser->request('GET', $config['sidebarOptions']['refreshUrl']);
        self::assertResponseIsSuccessful();
        $options = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Homepage', $options['contextLabel']);
        self::assertSame('No sidebar', $options['inheritedLabel']);
        self::assertSame('none', $options['inheritedMode']);
        $current = self::getContainer()->get(PageEditor::class)->get($page->id);
        self::assertSame($page->version, $current->version);
        self::assertSame([], $current->sidebar);
        self::assertFalse($current->hasUnpublishedChanges);

        $this->browser->request('GET', '/admin/editor/sidebar-options?pageId='.$blog->getId());
        self::assertResponseIsSuccessful();
        $options = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Blog archives', $options['contextLabel']);
        self::assertSame('Default sidebar blocks', $options['inheritedLabel']);
    }

    public function testRefreshRejectsMalformedOrMissingPageIdentityWithoutChangingThemeState(): void
    {
        $this->login();
        $before = self::getContainer()->get(ThemeManager::class)->state();
        foreach (['invalid', '', ['bad']] as $pageId) {
            $this->browser->request('GET', '/admin/editor/sidebar-options', ['pageId' => $pageId]);
            self::assertResponseStatusCodeSame(400);
        }
        $this->browser->request('GET', '/admin/editor/sidebar-options?pageId='.str_repeat('e', 32));
        self::assertResponseStatusCodeSame(404);
        self::assertEquals($before, self::getContainer()->get(ThemeManager::class)->state());
    }

    private function options(): array
    {
        $this->browser->request('GET', '/admin/editor/sidebar-options', server: ['HTTP_ACCEPT' => 'application/json']);
        self::assertResponseIsSuccessful();

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function apply(string $theme): void
    {
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate($theme, $manager->state()->version);
    }
}
