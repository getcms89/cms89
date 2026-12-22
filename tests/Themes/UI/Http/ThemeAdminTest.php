<?php

declare(strict_types=1);

namespace App\Tests\Themes\UI\Http;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Field\ChoiceFormField;
use Symfony\Component\Filesystem\Filesystem;

final class ThemeAdminTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    /** @var list<string> */
    private array $archives = [];
    /** @var list<string> */
    private array $installedIds = [];
    /** @var list<string> Included themes that a test updated by upload */
    private array $updatedIncludedIds = [];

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
        $root = self::getContainer()->getParameter('kernel.project_dir').'/var/themes_test';
        foreach ($this->installedIds as $id) {
            if (!preg_match('/^test-theme-[a-f0-9]{12}$/D', $id)) {
                throw new \LogicException('Unexpected fixture ID.');
            }
            (new Filesystem())->remove($root.'/'.$id);
        }
        foreach ($this->updatedIncludedIds as $id) {
            if (!in_array($id, ['mosaic', 'after-hours'], true)) {
                throw new \LogicException('Unexpected included theme ID.');
            }
            (new Filesystem())->remove($root.'/'.$id);
        }
        foreach ($this->archives as $archive) {
            if (is_file($archive)) {
                unlink($archive);
            }
        }
        parent::tearDown();
    }

    public function testOnlyAdministratorsCanManageAppearance(): void
    {
        $this->browser->request('GET', '/admin/appearance');
        self::assertResponseRedirects('http://localhost/login');
        self::getContainer()->get(ManageUsers::class)->create('writer@example.test', 'test-password-123', 'editor');
        $this->login('writer@example.test');
        foreach (['/admin/appearance', '/admin/appearance/evergreen/design', '/admin/appearance/mosaic/remove'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseStatusCodeSame(403);
        }
        $this->browser->request('POST', '/admin/appearance/mosaic/activate', ['theme_activate_mosaic' => ['version' => '0']]);
        self::assertResponseStatusCodeSame(403);
        self::assertSame('evergreen', self::getContainer()->get(ThemeManager::class)->state()->activeId);
    }

    public function testThemeLibraryAndDesignPreviewAreUsableAndNeverCached(): void
    {
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/appearance');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(3, '[data-theme-card]');
        self::assertSelectorCount(2, '.theme-grid [data-theme-card]');
        self::assertSelectorCount(1, '.theme-card.is-active');
        self::assertSelectorTextContains('[data-theme-card="mosaic"]', 'Mosaic');
        self::assertSelectorTextContains('[data-theme-card="after-hours"]', 'After Hours');
        self::assertSelectorExists('[data-theme-card="after-hours"] .cover-after-hours');
        self::assertSelectorExists('[data-theme-card="mosaic"] .theme-cover[style*="--cover-background:#fff9ef"]');
        self::assertSelectorTextContains('.theme-card.is-active[data-theme-card="evergreen"]', 'Live theme');
        self::assertSelectorNotExists('[data-theme-card] form');
        self::assertSelectorNotExists('[data-theme-card="evergreen"] .theme-card-status');
        self::assertSelectorExists('[data-theme-card="evergreen"] a[href="/"]');
        self::assertSelectorExists('[data-theme-card="mosaic"] a[href="/admin/appearance/mosaic/design"]');
        self::assertSelectorExists('input[type="file"][accept=".zip,application/zip"]');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->click($crawler->filter('[data-theme-card="mosaic"]')->selectLink('Preview')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme-preview="mosaic"]');
        self::assertSelectorExists('.theme-preview-banner a[href="/admin/appearance"]');
        self::assertSelectorExists('a.site-workspace-link[data-theme-preview-navigation]');
        self::assertSame('evergreen', self::getContainer()->get(ThemeManager::class)->state()->activeId);
        $this->browser->clickLink('Customize Mosaic');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Mosaic');
        self::assertSelectorExists('iframe[src="/?theme_preview=mosaic"][sandbox="allow-same-origin"][data-theme-preview-frame]');
        self::assertSelectorExists('[data-theme-preview-device] option[value="desktop"]');
        self::assertSelectorExists('[data-theme-preview-device] option[value="tablet"]');
        self::assertSelectorExists('[data-theme-preview-device] option[value="mobile"]');
        self::assertSelectorExists('[data-theme-preview-stage] iframe[data-theme-preview-frame][sandbox="allow-same-origin"]');
        self::assertSelectorExists('[data-theme-preview-stage][hidden]');
        self::assertSelectorExists('.theme-preview-panel noscript');
        self::assertInputValueSame('theme_design[accent]', '#b94025');
        self::assertSelectorNotExists('[name="theme_design[postTopicsPosition]"]');
        self::assertSelectorExists('[name="theme_design[width]"]');
        self::assertSelectorExists('[name="theme_design[showRail]"]');
        self::assertSelectorExists('[name="theme_design[footerLayout]"]');
        self::assertSelectorTextContains('.theme-design-card', 'Footer arrangement');
        self::assertSelectorTextContains('.theme-publishbar button', 'Activate theme');
        self::assertSelectorTextContains('.theme-publishbar', 'Activating Mosaic replaces your current theme');
        self::assertSelectorExists('.theme-publishbar form[action="/admin/appearance/mosaic/activate"]');
        self::assertSelectorExists('.theme-publishbar noscript');
    }

    public function testTheLiveThemeShowsAnApplyActionOnlyForSavedChanges(): void
    {
        $this->login();
        $this->browser->request('GET', '/admin/appearance/evergreen/design');
        self::assertSelectorTextContains('.theme-publishbar', 'Live theme');
        self::assertSelectorNotExists('.theme-publishbar form');
        self::assertSelectorExists('[name="theme_design[postLayout]"]');
        self::assertSelectorTextContains('.theme-design-card', 'Post theme layout');
        self::assertSelectorExists('[name="theme_design[pageLayout]"]');
        self::assertSelectorExists('[name="theme_design[archiveLayout]"]');
        $this->browser->submitForm('Save design', ['theme_design[accent]' => '#112233']);
        self::assertResponseRedirects('/admin/appearance/evergreen/design', 303);

        $crawler = $this->browser->request('GET', '/admin/appearance');
        self::assertSelectorTextContains('.theme-card.is-active .theme-card-status', 'Saved changes ready to apply');
        $this->browser->click($crawler->filter('.theme-card.is-active')->selectLink('Customize')->link());
        self::assertSelectorTextContains('.theme-publishbar', 'Saved changes ready to apply');
        $this->browser->submitForm('Apply saved design');
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->followRedirect();
        self::assertSelectorNotExists('.theme-card.is-active .theme-card-status');
        self::assertSame('#112233', self::getContainer()->get(ThemeManager::class)->state()->activeSettings['accent']);
    }

    public function testThemeGalleryExplainsDistinctLayoutsAndTheirEditableRegions(): void
    {
        $this->login();
        $this->browser->request('GET', '/admin/appearance');
        self::assertResponseIsSuccessful();
        foreach ([
            'after-hours' => ['Editorial cover + writing index', 'Footer note'],
            'mosaic' => ['Discovery rail + footer columns', 'Discovery rail', 'Footer'],
        ] as $id => $labels) {
            self::assertSelectorExists('[data-theme-card="'.$id.'"] .layout-cover');
            foreach ($labels as $label) {
                self::assertSelectorTextContains('[data-theme-card="'.$id.'"]', $label);
            }
            self::assertSelectorExists('a[href="/admin/appearance/'.$id.'/areas"]');
        }
        self::assertSelectorTextContains('[data-theme-card="evergreen"] .theme-card-areas', 'Main sidebar');
        self::assertSelectorExists('a[href="/admin/appearance/evergreen/areas"]');
        foreach (['mosaic' => 'Mosaic', 'after-hours' => 'After Hours'] as $id => $name) {
            $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('h1', $name);
            self::assertSelectorExists('iframe[sandbox="allow-same-origin"][data-theme-preview-frame]');
            self::assertSelectorExists('[name="theme_design[accent]"]');
            self::assertSelectorExists('a[href="/admin/appearance/'.$id.'/areas"]');
        }
    }

    public function testSavingDesignIsDraftUntilExplicitApplyAndPreviewDoesNotLeakToVisitors(): void
    {
        $this->login();
        $this->browser->request('GET', '/admin/appearance/mosaic/design');
        $this->browser->submitForm('Save design', [
            'theme_design[accent]' => '#112233',
            'theme_design[footerLayout]' => 'stacked',
        ]);
        self::assertResponseRedirects('/admin/appearance/mosaic/design', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame('evergreen', $state->activeId);
        self::assertSame('#112233', $state->settingsById['mosaic']['accent']);
        self::assertSame('stacked', $state->settingsById['mosaic']['footerLayout']);
        self::assertSame([], $state->activeSettings);
        $this->browser->request('GET', '/?theme_preview=mosaic');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme="mosaic"]');
        self::assertSelectorExists('.mosaic-masthead');
        self::assertSelectorTextContains('.theme-preview-banner', 'Previewing Mosaic');
        self::assertStringContainsString('#112233', $this->browser->getResponse()->getContent());
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/');
        self::assertSelectorExists('body[data-theme="evergreen"]');
        $this->browser->restart();
        $this->browser->request('GET', '/?theme_preview=mosaic');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme="evergreen"]');
        self::assertSelectorNotExists('.theme-preview-banner');
        $this->login();
        $this->browser->request('GET', '/admin/appearance/mosaic/design');
        $this->browser->submitForm('Activate theme');
        self::assertResponseRedirects('/admin/appearance', 303);
        self::assertSame('mosaic', self::getContainer()->get(ThemeManager::class)->state()->activeId);
        self::assertSame('stacked', self::getContainer()->get(ThemeManager::class)->state()->activeSettings['footerLayout']);
        $this->browser->request('GET', '/');
        self::assertSelectorExists('body[data-theme="mosaic"]');
        self::assertSelectorNotExists('.theme-preview-banner');
        self::assertStringContainsString('#112233', $this->browser->getResponse()->getContent());
        $this->browser->request('GET', '/admin/appearance/evergreen/design');
        $this->browser->submitForm('Activate theme');
        $this->browser->request('GET', '/admin/appearance/mosaic/design');
        self::assertInputValueSame('theme_design[accent]', '#112233');
        self::assertSelectorExists('select[name="theme_design[footerLayout]"] option[value="stacked"][selected]');
    }

    public function testRetiredDesignPreferencesDoNotCreateControlsOrPendingChanges(): void
    {
        $this->login();
        $manager = self::getContainer()->get(ThemeManager::class);
        $active = $manager->activate('evergreen', 0);
        $legacy = $active->activeSettings;
        $legacy['postTopicsPosition'] = 'right';
        self::getContainer()->get(EntityManagerInterface::class)->getConnection()->update('theme_settings', [
            'active_settings' => json_encode($legacy, JSON_THROW_ON_ERROR),
            'settings_by_id' => json_encode(['evergreen' => $legacy], JSON_THROW_ON_ERROR),
        ], ['id' => 'appearance']);
        self::getContainer()->get(EntityManagerInterface::class)->clear();

        $this->browser->request('GET', '/admin/appearance');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-theme-card="evergreen"] .theme-card-status');
        $this->browser->request('GET', '/admin/appearance/evergreen/design');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[name="theme_design[postTopicsPosition]"]');
        self::assertSelectorNotExists('.theme-publishbar form');
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame($active->version, $state->version);
        self::assertSame('right', $state->activeSettings['postTopicsPosition']);
        self::assertSame($legacy, $state->settingsById['evergreen']);
    }

    public function testPreviewTargetsContainPublishedPagesArchivesAndPostsWithoutLeakingDraftTitlesOrAddresses(): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Public story body.']]],
        ]];
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Published preview story', 'published-preview-story', $document);
        $post = $posts->publish($post->id, $post->version);
        $posts->save($post->id, $post->version, 'PRIVATE working title', 'private-working-address', $document);
        $posts->save(bin2hex(random_bytes(16)), 0, 'PRIVATE unpublished post', 'private-unpublished', $document);

        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Published preview page', 'published-preview-page', $document);
        $page = $pages->publish($page->id, $page->version);
        $pages->save($page->id, $page->version, 'PRIVATE working page', 'private-page-address', $document);
        $pages->save(bin2hex(random_bytes(16)), 0, 'PRIVATE unpublished page', 'private-unpublished-page', $document);
        $archive = new Page('Published journal', 'blog', 'A public blog introduction.', routeKey: 'blog.index');
        $archive->publish();
        $archive->revise('PRIVATE working journal', 'blog', 'Private introduction.');
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->persist($archive);
        $em->flush();

        $this->login();
        $crawler = $this->browser->request('GET', '/admin/appearance/mosaic/design');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(4, '[data-theme-preview-target] option');
        self::assertSelectorExists('[data-theme-preview-target]:not([disabled])');
        self::assertSelectorExists('[data-theme-preview-target] option[data-preview-id="home"][value="/?theme_preview=mosaic"]');
        self::assertSelectorExists('[data-theme-preview-target] option[data-preview-id="post-'.$post->id.'"][value="/blog/published-preview-story?theme_preview=mosaic"]');
        self::assertSelectorTextContains('[data-theme-preview-target]', 'Post: Published preview story');
        self::assertSelectorExists('[data-theme-preview-target] option[data-preview-id="page-'.$page->id.'"][value="/published-preview-page?theme_preview=mosaic"]');
        self::assertSelectorExists('[data-theme-preview-target] option[data-preview-id="blog-index"][value="/blog?theme_preview=mosaic"]');
        self::assertSelectorTextContains('[data-theme-preview-target]', 'Page: Published preview page');
        self::assertSelectorTextContains('[data-theme-preview-target]', 'Blog: Published journal');
        self::assertStringNotContainsString('PRIVATE', $crawler->filter('[data-theme-preview-target]')->text());
        self::assertStringNotContainsString('private-working-address', $crawler->filter('[data-theme-preview-target]')->outerHtml());
        self::assertStringNotContainsString('private-unpublished', $crawler->filter('[data-theme-preview-target]')->outerHtml());
        self::assertSelectorExists('[data-theme-preview-open][href="/?theme_preview=mosaic"]');
    }

    public function testStaleAndForgedRequestsCannotOverrideLiveAppearance(): void
    {
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/appearance/mosaic/design');
        $stale = $crawler->selectButton('Activate theme')->form()->getPhpValues();
        $this->browser->submitForm('Save design', ['theme_design[accent]' => '#304050']);
        self::assertResponseRedirects('/admin/appearance/mosaic/design', 303);
        $this->browser->request('POST', '/admin/appearance/mosaic/activate', $stale);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('evergreen', self::getContainer()->get(ThemeManager::class)->state()->activeId);
        $this->browser->request('POST', '/admin/appearance/mosaic/activate', ['theme_activate_mosaic' => ['version' => '1', '_token' => 'forged']]);
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/admin/appearance/mosaic/design');
        $this->browser->submitForm('Save design', ['theme_design[accent]' => '#000000; color:red']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorNotExists('.theme-publishbar form');
        self::assertSelectorTextContains('.theme-publishbar', 'reload the saved design');
        self::assertSame('#304050', self::getContainer()->get(ThemeManager::class)->state()->settingsById['mosaic']['accent']);
        $this->browser->request('GET', '/admin/appearance/missing/design');
        self::assertResponseStatusCodeSame(404);
    }

    public function testThemeDeclarationsGenerateOnlyTheirTypedControlsAndKeepFixedDefaults(): void
    {
        $id = 'test-theme-'.bin2hex(random_bytes(6));
        $archive = $this->archive($id, manifest: [
            'settings' => [
                'accent' => ['type' => 'color', 'label' => 'Accent color', 'group' => 'Palette <script>'],
                'postLayout' => ['type' => 'select', 'label' => 'Story layout', 'group' => 'Article', 'options' => ['reading' => 'Reading', 'sidebar' => 'Full sidebar']],
                'showTopics' => ['type' => 'boolean', 'label' => 'Show article topics', 'group' => 'Article'],
                'sidebarHeading' => ['type' => 'text', 'label' => 'Sidebar heading', 'group' => 'Article', 'help' => 'A short title for the complete sidebar.', 'maxLength' => 40],
            ],
            'defaults' => ['accent' => '#123456', 'width' => 'wide', 'postLayout' => 'reading', 'showTopics' => true, 'sidebarHeading' => 'About this story'],
        ]);
        self::getContainer()->get(ThemeManager::class)->install($archive);
        $this->installedIds[] = $id;
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.form-section h3', 'Palette <script>');
        self::assertSelectorNotExists('.form-section script');
        self::assertSelectorExists('input[type="color"][name="theme_design[accent]"]');
        self::assertSelectorCount(2, 'select[name="theme_design[postLayout]"] option');
        self::assertSelectorExists('input[type="checkbox"][name="theme_design[showTopics]"]');
        self::assertSelectorExists('input[name="theme_design[sidebarHeading]"][maxlength="40"]');
        foreach (['background', 'font', 'width', 'radius', 'postTopicsPosition'] as $name) {
            self::assertSelectorNotExists('[name="theme_design['.$name.']"]');
        }
        $form = $crawler->selectButton('Save design')->form([
            'theme_design[accent]' => '#abcdef',
            'theme_design[postLayout]' => 'sidebar',
            'theme_design[sidebarHeading]' => 'More from the journal',
        ]);
        $checkbox = $form['theme_design[showTopics]'];
        self::assertInstanceOf(ChoiceFormField::class, $checkbox);
        $checkbox->untick();
        $this->browser->submit($form);
        self::assertResponseRedirects('/admin/appearance/'.$id.'/design', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame('evergreen', $state->activeId);
        self::assertSame('#abcdef', $state->settingsById[$id]['accent']);
        self::assertSame('sidebar', $state->settingsById[$id]['postLayout']);
        self::assertFalse($state->settingsById[$id]['showTopics']);
        self::assertSame('More from the journal', $state->settingsById[$id]['sidebarHeading']);
        self::assertSame('wide', $state->settingsById[$id]['width']);

        $crawler = $this->browser->followRedirect();
        $forged = $crawler->selectButton('Save design')->form()->getPhpValues();
        $forged['theme_design']['width'] = 'comfortable';
        $this->browser->request('POST', '/admin/appearance/'.$id.'/design', $forged);
        self::assertResponseStatusCodeSame(422);
        self::assertSame($state->version, self::getContainer()->get(ThemeManager::class)->state()->version);
        self::assertSame('wide', self::getContainer()->get(ThemeManager::class)->state()->settingsById[$id]['width']);

        $crawler = $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        $invalid = $crawler->selectButton('Save design')->form()->getPhpValues();
        $invalid['theme_design']['postLayout'] = 'left';
        $this->browser->request('POST', '/admin/appearance/'.$id.'/design', $invalid);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('sidebar', self::getContainer()->get(ThemeManager::class)->state()->settingsById[$id]['postLayout']);

        $crawler = $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        $long = $crawler->selectButton('Save design')->form()->getPhpValues();
        $long['theme_design']['sidebarHeading'] = str_repeat('a', 41);
        $this->browser->request('POST', '/admin/appearance/'.$id.'/design', $long);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('More from the journal', self::getContainer()->get(ThemeManager::class)->state()->settingsById[$id]['sidebarHeading']);
    }

    public function testFixedThemesHaveNoCustomizationFormButCanStillBeApplied(): void
    {
        $id = 'test-theme-'.bin2hex(random_bytes(6));
        self::getContainer()->get(ThemeManager::class)->install($this->archive($id, manifest: ['settings' => new \stdClass(), 'defaults' => ['accent' => '#654321']]));
        $this->installedIds[] = $id;
        $this->login();
        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.theme-design-card', 'fixed design');
        self::assertSelectorNotExists('input[name^="theme_design["]');
        self::assertSelectorNotExists('.theme-design-card button:contains("Save design")');
        $this->browser->submitForm('Activate theme');
        self::assertResponseRedirects('/admin/appearance', 303);
        $state = self::getContainer()->get(ThemeManager::class)->state();
        self::assertSame($id, $state->activeId);
        self::assertSame('#654321', $state->activeSettings['accent']);
    }

    public function testLegacyThemePackagesExposeOnlyTheSafeOriginalDesignControls(): void
    {
        $id = 'test-theme-'.bin2hex(random_bytes(6));
        self::getContainer()->get(ThemeManager::class)->install($this->archive($id));
        $this->installedIds[] = $id;
        $this->login();
        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        self::assertResponseIsSuccessful();
        foreach (['accent', 'background', 'text', 'muted', 'font', 'width', 'radius'] as $name) {
            self::assertSelectorExists('[name="theme_design['.$name.']"]');
        }
        self::assertSelectorNotExists('[name="theme_design[postTopicsPosition]"]');
        self::assertSelectorNotExists('[name="theme_design[postLayout]"]');
    }

    public function testUploadedThemeCanBePreviewedActivatedAndRemovedAfterSwitchingAway(): void
    {
        $this->login();
        $id = 'test-theme-'.bin2hex(random_bytes(6));
        $archive = $this->archive($id);
        $crawler = $this->browser->request('GET', '/admin/appearance');
        $this->browser->submit($crawler->selectButton('Upload theme')->form(['theme_upload[archive]' => $archive]));
        self::assertResponseRedirects('/admin/appearance/'.$id.'/design', 303);
        self::assertSame('evergreen', self::getContainer()->get(ThemeManager::class)->state()->activeId);
        $this->installedIds[] = $id;
        $this->browser->followRedirect();
        self::assertSelectorTextContains('h1', '<New design>');
        self::assertSelectorNotExists('h1 script');
        $theme = self::getContainer()->get(ThemeCatalog::class)->get($id);
        $this->browser->request('GET', '/themes/'.$id.'/'.$theme->fingerprint.'/assets/theme.css');
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'text/css; charset=UTF-8');
        self::assertResponseHeaderSame('Access-Control-Allow-Origin', '*');
        self::assertResponseHeaderSame('X-Content-Type-Options', 'nosniff');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('immutable'));
        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        $this->browser->submitForm('Activate theme');
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->followRedirect();
        self::assertSelectorNotExists('[data-theme-card="'.$id.'"] a.theme-remove');
        $this->browser->request('GET', '/admin/appearance/'.$id.'/remove');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/appearance/evergreen/design');
        $this->browser->submitForm('Activate theme');
        $gallery = $this->browser->followRedirect();
        $remove = $gallery->filter('[data-theme-card="'.$id.'"]')->selectLink('Remove')->link();
        $confirmation = $this->browser->click($remove);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Remove <New design>?');
        self::assertSelectorTextContains('.delete-card', 'its saved design, theme areas and sidebars');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $stale = $confirmation->selectButton('Remove theme')->form()->getPhpValues();
        $this->browser->clickLink('Keep theme');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[data-theme-card="'.$id.'"]');

        $forged = $stale;
        $forged['theme_remove_'.$id]['_token'] = 'forged';
        $this->browser->request('POST', '/admin/appearance/'.$id.'/remove', $forged);
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/admin/appearance/'.$id.'/design');
        $this->browser->submitForm('Save design', ['theme_design[accent]' => '#112233']);
        self::assertResponseRedirects('/admin/appearance/'.$id.'/design', 303);
        $this->browser->request('POST', '/admin/appearance/'.$id.'/remove', $stale);
        self::assertResponseStatusCodeSame(409);
        $this->browser->request('GET', '/themes/'.$id.'/'.$theme->fingerprint.'/assets/theme.css');
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/appearance/evergreen/remove');
        self::assertResponseStatusCodeSame(404);

        $this->browser->request('GET', '/admin/appearance/'.$id.'/remove');
        $this->browser->submitForm('Remove theme');
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->followRedirect();
        self::assertSelectorNotExists('[data-theme-card="'.$id.'"]');
        self::assertSame('evergreen', self::getContainer()->get(ThemeManager::class)->state()->activeId);
        self::assertArrayNotHasKey($id, self::getContainer()->get(ThemeManager::class)->state()->settingsById);
        $this->browser->request('GET', '/themes/'.$id.'/'.$theme->fingerprint.'/assets/theme.css');
        self::assertResponseStatusCodeSame(404);
    }

    public function testUploadingANewVersionUpdatesTheLiveThemeAndKeepsItsDesign(): void
    {
        $this->login();
        $id = 'test-theme-'.bin2hex(random_bytes(6));
        $this->installedIds[] = $id;
        $crawler = $this->browser->request('GET', '/admin/appearance');
        self::assertSelectorTextContains('#upload-theme', 'To update a theme, upload the ZIP of its new version.');
        $this->browser->submit($crawler->selectButton('Upload theme')->form(['theme_upload[archive]' => $this->archive($id)]));
        self::assertResponseRedirects('/admin/appearance/'.$id.'/design', 303);
        $manager = self::getContainer()->get(ThemeManager::class);
        $saved = $manager->saveSettings($id, ['accent' => '#112233'], $manager->state()->version);
        $manager->activate($id, $saved->version);
        $before = self::getContainer()->get(ThemeCatalog::class)->get($id);

        $crawler = $this->browser->request('GET', '/admin/appearance');
        $this->browser->submit($crawler->selectButton('Upload theme')->form(['theme_upload[archive]' => $this->archive($id, [], ['version' => '1.1.0'])]));
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('.notice', '<New design> updated from version 1.0.0 to 1.1.0. Your design choices are kept. Your website uses the new files now.');
        self::assertSelectorTextContains('[data-theme-card="'.$id.'"]', 'Version 1.1.0');
        $state = $manager->state();
        self::assertSame($id, $state->activeId);
        self::assertSame('#112233', $state->activeSettings['accent']);
        $after = self::getContainer()->get(ThemeCatalog::class)->get($id);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('link[href*="/themes/'.$id.'/'.$after->fingerprint.'/"]');
        $this->browser->request('GET', '/themes/'.$id.'/'.$before->fingerprint.'/assets/theme.css');
        self::assertResponseStatusCodeSame(404);
    }

    public function testAnIncludedThemeCanBeUpdatedByUploadAndPutBack(): void
    {
        $this->login();
        $included = self::getContainer()->get(ThemeCatalog::class)->get('mosaic');
        $crawler = $this->browser->request('GET', '/admin/appearance');
        $this->browser->submit($crawler->selectButton('Upload theme')->form(['theme_upload[archive]' => $this->archive('mosaic', [], ['name' => 'Mosaic', 'version' => $included->version])]));
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.theme-upload-form', 'Mosaic '.$included->version.' is already included with CMS89. Upload a newer version to update it.');

        $this->updatedIncludedIds[] = 'mosaic';
        $crawler = $this->browser->request('GET', '/admin/appearance');
        $this->browser->submit($crawler->selectButton('Upload theme')->form(['theme_upload[archive]' => $this->archive('mosaic', [], ['name' => 'Mosaic', 'version' => '99.0.0'])]));
        self::assertResponseRedirects('/admin/appearance', 303);
        $gallery = $this->browser->followRedirect();
        self::assertSelectorTextContains('.notice', 'Mosaic updated from version '.$included->version.' to 99.0.0. Your design choices are kept.');
        self::assertSelectorTextNotContains('.notice', 'Your website uses');
        self::assertSelectorTextContains('[data-theme-card="mosaic"]', 'Updated by upload (CMS89 includes '.$included->version.')');
        self::assertCount(1, $gallery->filter('[data-theme-card="mosaic"]'));

        $this->browser->click($gallery->filter('[data-theme-card="mosaic"]')->selectLink('Use included version')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Go back to the included Mosaic?');
        $this->browser->submitForm('Use version '.$included->version);
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('.notice', 'Mosaic is back to version '.$included->version.', included with CMS89.');
        self::assertSelectorTextContains('[data-theme-card="mosaic"]', 'Included with CMS89');
        self::assertSelectorTextContains('[data-theme-card="mosaic"] a.theme-remove', 'Remove');
        self::assertTrue(self::getContainer()->get(ThemeCatalog::class)->get('mosaic')->bundled);
    }

    public function testAnIncludedThemeCanBeRemovedFromAppearanceAndAddedBack(): void
    {
        $this->login();
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->saveSettings('mosaic', ['accent' => '#112233'], $manager->state()->version);
        $crawler = $this->browser->request('GET', '/admin/appearance');
        self::assertSelectorNotExists('.theme-card.is-active a.theme-remove');
        self::assertSelectorNotExists('.theme-removed');
        $this->browser->click($crawler->filter('[data-theme-card="mosaic"]')->selectLink('Remove')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Remove Mosaic?');
        self::assertSelectorTextContains('.delete-card', 'add it back any time from Removed themes');
        $this->browser->submitForm('Remove theme');
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('.notice', 'Mosaic removed from Appearance.');
        self::assertSelectorNotExists('[data-theme-card="mosaic"]');
        self::assertSelectorCount(2, '[data-theme-card]');
        self::assertSelectorTextContains('.theme-removed [data-removed-theme="mosaic"]', 'Mosaic');
        self::assertSame(['mosaic'], self::getContainer()->get(ThemeManager::class)->state()->hiddenIds);
        self::assertSame('#112233', self::getContainer()->get(ThemeManager::class)->state()->settingsById['mosaic']['accent']);
        $this->browser->request('GET', '/admin/workspace/search', ['q' => 'Mosaic']);
        self::assertResponseIsSuccessful();
        self::assertStringNotContainsString('/admin/appearance/mosaic/design', (string) $this->browser->getResponse()->getContent());
        foreach (['mosaic', 'evergreen'] as $id) {
            $this->browser->request('GET', '/admin/appearance/'.$id.'/remove');
            self::assertResponseStatusCodeSame(404);
        }

        $crawler = $this->browser->request('GET', '/admin/appearance');
        $restore = $crawler->filter('[data-removed-theme="mosaic"] form')->form();
        $forged = $restore->getPhpValues();
        $forged['theme_restore_mosaic']['_token'] = 'forged';
        $this->browser->request('POST', '/admin/appearance/mosaic/restore', $forged);
        self::assertResponseStatusCodeSame(403);
        $this->browser->submit($restore);
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('.notice', 'Mosaic is back in Appearance, with its saved design.');
        self::assertSelectorExists('[data-theme-card="mosaic"]');
        self::assertSelectorNotExists('.theme-removed');
        self::assertSame([], self::getContainer()->get(ThemeManager::class)->state()->hiddenIds);
        self::assertSame('#112233', self::getContainer()->get(ThemeManager::class)->state()->settingsById['mosaic']['accent']);
    }

    public function testThemeAssetRouteIsPublicAndDoesNotExposeTemplatesOrPrivateFiles(): void
    {
        $theme = self::getContainer()->get(ThemeCatalog::class)->get('evergreen');
        $url = '/themes/evergreen/'.$theme->fingerprint.'/assets/theme.css';
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'text/css; charset=UTF-8');
        self::assertResponseHeaderSame('Access-Control-Allow-Origin', '*');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('public'));
        foreach (['theme.json', 'README.md', 'templates/layout.html.twig', 'assets/../../.env', 'assets/missing.css', 'assets/theme.css.php'] as $path) {
            $this->browser->request('GET', '/themes/evergreen/'.$theme->fingerprint.'/'.$path);
            self::assertResponseStatusCodeSame(404);
        }
        $this->browser->request('GET', '/themes/evergreen/'.str_repeat('0', 64).'/assets/theme.css');
        self::assertResponseStatusCodeSame(404);
    }

    public function testInvalidUploadStaysOnAppearanceAndKeepsTheCurrentTheme(): void
    {
        $this->login();
        $archive = $this->archive('test-theme-'.bin2hex(random_bytes(6)), ['assets/bad.php' => '<?php echo "unsafe";']);
        $crawler = $this->browser->request('GET', '/admin/appearance');
        $this->browser->submit($crawler->selectButton('Upload theme')->form(['theme_upload[archive]' => $archive]));
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.theme-upload-form', 'Unsupported theme file');
        self::assertSame('evergreen', self::getContainer()->get(ThemeManager::class)->state()->activeId);
    }

    private function archive(string $id, array $extra = [], array $manifest = []): string
    {
        $path = tempnam(sys_get_temp_dir(), 'cms89-theme-ui-');
        if (false === $path) {
            throw new \RuntimeException('Cannot create theme fixture.');
        }
        unlink($path);
        $path .= '.zip';
        $this->archives[] = $path;
        $zip = new \ZipArchive();
        if (true !== $zip->open($path, \ZipArchive::CREATE | \ZipArchive::OVERWRITE)) {
            throw new \RuntimeException('Cannot create theme ZIP.');
        }
        $zip->addFromString('theme.json', json_encode([
            'apiVersion' => 1, 'id' => $id, 'name' => '<New design>', 'version' => '1.0.0',
            'description' => 'An uploaded theme.', 'author' => 'Site author', 'styles' => ['assets/theme.css'],
            ...$manifest,
        ], JSON_THROW_ON_ERROR));
        $zip->addFromString('assets/theme.css', ':root { --custom-theme: 1; }');
        foreach ($extra as $name => $content) {
            $zip->addFromString($name, $content);
        }
        $zip->close();

        return $path;
    }
}
