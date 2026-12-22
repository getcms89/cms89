<?php

declare(strict_types=1);

namespace App\Tests\Themes\UI\Http;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Contracts\PageSidebarChoices;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Field\ChoiceFormField;

final class SidebarVariationTest extends WebTestCase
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

    public function testOnlyAdministratorsAndThemesAllowingVariationsCanManageThem(): void
    {
        $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        self::assertResponseRedirects('http://localhost/login');
        self::getContainer()->get(ManageUsers::class)->create('editor@example.test', 'test-password-123', 'editor');
        $this->login('editor@example.test');
        $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('POST', '/admin/appearance/evergreen/sidebars', ['sidebar_variation' => ['name' => 'Forged', 'version' => '0']]);
        self::assertResponseStatusCodeSame(403);
        self::assertSame([], $this->manager()->state()->variationsById);
        $this->browser->restart();
        $this->login();
        $this->browser->request('GET', '/admin/appearance/after-hours/sidebars');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/appearance/missing/sidebars');
        self::assertResponseStatusCodeSame(404);
    }

    public function testCreatingClonesTheDefaultAndOnlyAppliedVariationsBecomePageChoices(): void
    {
        $this->login();
        $this->apply('evergreen');
        $defaults = self::getContainer()->get(ThemeAreaConfiguration::class)->resolve(self::getContainer()->get(ThemeCatalog::class)->get('evergreen'))['mainSidebar'];
        $id = $this->create('evergreen', 'Support <team>');
        $state = $this->manager()->state();
        $variation = $state->variationsById['evergreen'][$id];
        self::assertSame('Support <team>', $variation['name']);
        self::assertSame('mainSidebar', $variation['area']);
        self::assertSame(array_column($defaults, 'type'), array_column($variation['blocks'], 'type'));
        self::assertSame(array_column($defaults, 'settings'), array_column($variation['blocks'], 'settings'));
        self::assertSame([], array_intersect(array_column($defaults, 'id'), array_column($variation['blocks'], 'id')));
        self::assertSame([], self::getContainer()->get(PageSidebarChoices::class)->options()['variations']);
        $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        self::assertSelectorTextContains('[data-sidebar-variation="'.$id.'"]', 'Support <team>');
        self::assertSelectorNotExists('[data-sidebar-variation] team');
        self::assertSelectorTextContains('[data-sidebar-variation="'.$id.'"]', 'Draft');
        $this->browser->request('GET', '/admin/appearance/evergreen/design');
        self::assertSelectorTextContains('.theme-publishbar', 'Saved changes ready to apply');
        $this->browser->submitForm('Apply saved design');
        self::assertResponseRedirects('/admin/appearance', 303);
        $choices = self::getContainer()->get(PageSidebarChoices::class)->options();
        self::assertSame($id, $choices['variations'][0]['id']);
        self::assertSame('Support <team>', $choices['variations'][0]['name']);
        self::assertSame(['mode' => 'variation', 'theme' => 'evergreen', 'area' => 'mainSidebar', 'variationId' => $id], $choices['variations'][0]['choice']);
        $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        self::assertSelectorTextContains('[data-sidebar-variation="'.$id.'"]', 'Published');
    }

    public function testVariationBlockActionsKeepTheirContextAndPreserveDefaultAndFooterAreas(): void
    {
        $this->login();
        $theme = self::getContainer()->get(ThemeCatalog::class)->get('mosaic');
        $defaults = self::getContainer()->get(ThemeAreaConfiguration::class)->resolve($theme);
        $this->manager()->saveAreas('mosaic', $defaults, 0);
        $id = $this->create('mosaic', 'Support');
        $base = '/admin/appearance/mosaic/areas';
        $query = '?variation='.$id;
        $crawler = $this->browser->request('GET', $base.$query);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '[data-theme-area]');
        self::assertSelectorExists('[data-theme-area="discoveryRail"]');
        self::assertSelectorNotExists('[data-theme-area="footerAbout"]');
        foreach ($crawler->filter('[data-area-block] a') as $link) {
            self::assertInstanceOf(\DOMElement::class, $link);
            self::assertStringContainsString('variation='.$id, $link->getAttribute('href'));
        }
        $blocks = $this->manager()->state()->variationsById['mosaic'][$id]['blocks'];
        $first = $blocks[0]['id'];
        $second = $blocks[1]['id'];
        $this->browser->request('GET', $base.'/discoveryRail/'.$first.'/edit'.$query);
        $this->browser->submitForm('Save block', ['sidebar_block_settings[title]' => 'Support search']);
        self::assertResponseRedirects($base.$query, 303);
        self::assertSame('Support search', $this->manager()->state()->variationsById['mosaic'][$id]['blocks'][0]['settings']['title']);

        $this->browser->request('GET', $base.'/discoveryRail/new/blog.categories'.$query);
        $this->browser->submitForm('Add block', ['sidebar_block_settings[title]' => 'Support topics']);
        self::assertResponseRedirects($base.$query, 303);
        $blocks = $this->manager()->state()->variationsById['mosaic'][$id]['blocks'];
        self::assertCount(3, $blocks);
        $added = $blocks[2]['id'];
        $crawler = $this->browser->request('GET', $base.$query);
        $this->browser->submit($crawler->filter('[data-area-block="'.$first.'"] form[action*="/down"]')->form());
        self::assertResponseRedirects($base.$query, 303);
        self::assertSame([$second, $first, $added], array_column($this->manager()->state()->variationsById['mosaic'][$id]['blocks'], 'id'));

        $crawler = $this->browser->request('GET', $base.$query);
        $list = $crawler->filter('[data-theme-area-list]');
        self::assertStringContainsString('variation='.$id, $list->attr('data-reorder-url'));
        $this->browser->jsonRequest('POST', $list->attr('data-reorder-url'), [
            'version' => $this->manager()->state()->version, 'order' => [$added, $first, $second],
        ], ['HTTP_X_CSRF_TOKEN' => $list->attr('data-csrf')]);
        self::assertResponseIsSuccessful();
        self::assertSame([$added, $first, $second], array_column($this->manager()->state()->variationsById['mosaic'][$id]['blocks'], 'id'));

        $crawler = $this->browser->request('GET', $base.$query);
        $this->browser->submit($crawler->filter('[data-area-block="'.$first.'"] form[action*="/remove"]')->form());
        self::assertResponseRedirects($base.$query, 303);
        self::assertSame([$added, $second], array_column($this->manager()->state()->variationsById['mosaic'][$id]['blocks'], 'id'));
        self::assertSame($defaults, $this->manager()->state()->areasById['mosaic']);
        $this->browser->request('GET', $base.'/footerAbout/new/content.custom'.$query);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $base.'?variation=invalid');
        self::assertResponseStatusCodeSame(400);
        $this->browser->request('GET', $base.'?variation='.str_repeat('f', 32));
        self::assertResponseStatusCodeSame(404);
    }

    public function testRenameRemovalValidationCsrfAndStaleVersionsDoNotChangeAppliedVariations(): void
    {
        $this->login();
        $this->apply('evergreen');
        $id = $this->create('evergreen', 'Support', false);
        self::assertSame([], $this->manager()->state()->variationsById['evergreen'][$id]['blocks']);
        $this->apply('evergreen');
        $crawler = $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        $card = $crawler->filter('[data-sidebar-variation="'.$id.'"]');
        $stale = $card->filter('form[action$="/remove"]')->form()->getPhpValues();
        $form = $card->filter('form[action$="/rename"]')->form();
        $form['sidebar_rename_'.$id.'[name]'] = 'Customer support';
        $this->browser->submit($form);
        self::assertResponseRedirects('/admin/appearance/evergreen/sidebars', 303);
        self::assertSame('Support', $this->manager()->state()->activeVariations[$id]['name']);
        self::assertSame('Customer support', $this->manager()->state()->variationsById['evergreen'][$id]['name']);
        $this->browser->request('POST', '/admin/appearance/evergreen/sidebars/'.$id.'/remove', $stale);
        self::assertResponseStatusCodeSame(409);
        self::assertArrayHasKey($id, $this->manager()->state()->variationsById['evergreen']);
        $this->browser->request('POST', '/admin/appearance/evergreen/sidebars/'.$id.'/remove', ['sidebar_remove_'.$id => ['version' => $this->manager()->state()->version, '_token' => 'forged']]);
        self::assertResponseStatusCodeSame(403);

        $crawler = $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        $form = $crawler->selectButton('Create sidebar')->form();
        $values = $form->getPhpValues();
        $values['sidebar_variation']['name'] = ' CUSTOMER SUPPORT ';
        $this->browser->request('POST', $form->getUri(), $values);
        self::assertResponseStatusCodeSame(422);
        self::assertCount(1, $this->manager()->state()->variationsById['evergreen']);
        $crawler = $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        $form = $crawler->selectButton('Create sidebar')->form();
        $values = $form->getPhpValues();
        $values['sidebar_variation']['name'] = str_repeat('a', 81);
        $this->browser->request('POST', $form->getUri(), $values);
        self::assertResponseStatusCodeSame(422);
        $this->browser->request('POST', '/admin/appearance/evergreen/sidebars', ['sidebar_variation' => ['name' => 'Forged', 'copyDefault' => '1', 'version' => $this->manager()->state()->version, '_token' => 'forged']]);
        self::assertResponseStatusCodeSame(422);
        self::assertCount(1, $this->manager()->state()->variationsById['evergreen']);

        $crawler = $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        $this->browser->submit($crawler->filter('[data-sidebar-variation="'.$id.'"] form[action$="/remove"]')->form());
        self::assertResponseRedirects('/admin/appearance/evergreen/sidebars', 303);
        self::assertSame([], $this->manager()->state()->variationsById['evergreen']);
        self::assertArrayHasKey($id, $this->manager()->state()->activeVariations);
        $this->apply('evergreen');
        self::assertSame([], $this->manager()->state()->activeVariations);
        self::assertSame([], self::getContainer()->get(PageSidebarChoices::class)->options()['variations']);
    }

    public function testAssignmentsAndSidebarPublicationStayInTheEditorAndKeepOtherDesignDrafts(): void
    {
        $this->login();
        $this->apply('mosaic');
        $live = $this->manager()->state();
        $id = $this->create('mosaic', 'Support');
        $this->manager()->saveSettings('mosaic', ['accent' => '#933921'], $this->manager()->state()->version);
        $theme = self::getContainer()->get(ThemeCatalog::class)->get('mosaic');
        $draftAreas = self::getContainer()->get(ThemeAreaConfiguration::class)->resolve($theme, $this->manager()->state()->areasById['mosaic'] ?? []);
        $draftAreas['footerAbout'][0]['settings']['title'] = 'Unpublished footer draft';
        $this->manager()->saveAreas('mosaic', $draftAreas, $this->manager()->state()->version);
        $editor = '/admin/appearance/mosaic/areas?variation='.$id;
        $crawler = $this->browser->request('GET', $editor);
        self::assertSelectorExists('#sidebar-editor-assignments');
        self::assertSelectorExists('a[href*="sidebar_preview='.$id.'"]');
        self::assertSelectorCount(4, '[data-sidebar-context]');
        $this->browser->submitForm('Save assignments', [
            'sidebar_assignments[page][discoveryRail]' => $id,
            'sidebar_assignments[post][discoveryRail]' => $id,
            'sidebar_assignments[archive][discoveryRail]' => 'area',
            'sidebar_assignments[home][discoveryRail]' => 'none',
        ]);
        self::assertResponseRedirects($editor, 303);
        self::assertSame(['discoveryRail' => $id, 'navigationRail' => 'theme'], $this->manager()->state()->sidebarAssignmentsById['mosaic']['page']);
        self::assertSame('none', $this->manager()->state()->sidebarAssignmentsById['mosaic']['home']['discoveryRail']);
        self::assertSame($live->activeSidebarAssignments, $this->manager()->state()->activeSidebarAssignments);
        $this->browser->request('GET', $editor);
        $this->browser->submitForm('Publish sidebars');
        self::assertResponseRedirects($editor, 303);
        $published = $this->manager()->state();
        self::assertSame('mosaic', $published->activeId);
        self::assertSame($live->activeSettings, $published->activeSettings);
        self::assertSame($live->activeAreas['footerAbout'], $published->activeAreas['footerAbout']);
        self::assertSame('Unpublished footer draft', $published->areasById['mosaic']['footerAbout'][0]['settings']['title']);
        self::assertSame($id, $published->activeSidebarAssignments['page']['discoveryRail']);
        self::assertSame($id, $published->activeSidebarAssignments['post']['discoveryRail']);
        self::assertArrayHasKey($id, $published->activeVariations);
        $this->browser->request('GET', '/admin/appearance/mosaic/sidebars');
        self::assertSelectorTextContains('[data-sidebar-variation="'.$id.'"] .sidebar-usage', 'Pages');
        self::assertSelectorTextContains('[data-sidebar-variation="'.$id.'"] .sidebar-usage', 'Blog posts');
        self::assertSelectorTextContains('[data-sidebar-variation="'.$id.'"]', 'Published');
        self::assertSelectorExists('button[name="sidebar_assignments[publish]"][form="sidebar-assignments-form"]');
    }

    public function testPrimaryPublishIncludesCurrentAssignmentSelectionsInOneSubmission(): void
    {
        $this->login();
        $this->apply('evergreen');
        $id = $this->create('evergreen', 'All articles');
        $hub = '/admin/appearance/evergreen/sidebars';
        $crawler = $this->browser->request('GET', $hub);
        $before = $this->manager()->state();
        $publish = $crawler->selectButton('Publish sidebars');
        self::assertSame('sidebar-assignments-form', $publish->attr('form'));
        self::assertSame(1, $crawler->filter('button[name="sidebar_assignments[publish]"]')->count());
        $this->browser->submitForm('Publish sidebars', [
            'sidebar_assignments[page]' => $id,
            'sidebar_assignments[post]' => $id,
            'sidebar_assignments[archive]' => 'area',
            'sidebar_assignments[home]' => 'none',
        ]);
        self::assertResponseRedirects($hub, 303);
        $state = $this->manager()->state();
        self::assertSame($before->version + 1, $state->version);
        self::assertSame($id, $state->activeSidebarAssignments['page']['mainSidebar']);
        self::assertSame($id, $state->activeSidebarAssignments['post']['mainSidebar']);
        self::assertSame('area', $state->activeSidebarAssignments['archive']['mainSidebar']);
        self::assertSame('none', $state->activeSidebarAssignments['home']['mainSidebar']);
        self::assertSame($state->activeSidebarAssignments, $state->sidebarAssignmentsById['evergreen']);
        self::assertArrayHasKey($id, $state->activeVariations);
        $this->browser->request('GET', $hub);
        self::assertSelectorTextContains('.sidebar-publishbar', 'Sidebars are up to date');
        $this->browser->submitForm('Publish sidebars', ['sidebar_assignments[page]' => 'none']);
        self::assertResponseRedirects($hub, 303);
        self::assertSame('none', $this->manager()->state()->activeSidebarAssignments['page']['mainSidebar']);
    }

    public function testDefaultSidebarEditorContainsOnlyItsAreaAndKeepsContextAfterBlockEditsAndPublication(): void
    {
        $this->login();
        $this->apply('mosaic');
        $base = '/admin/appearance/mosaic/areas';
        $editor = $base.'?sidebar=1';
        $crawler = $this->browser->request('GET', $editor);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Discovery rail');
        self::assertSelectorCount(1, '[data-theme-area]');
        self::assertSelectorExists('[data-theme-area="discoveryRail"]');
        self::assertSelectorNotExists('[data-theme-area="footerAbout"]');
        self::assertSelectorExists('a[href*="sidebar_preview=area"]');
        $edit = $crawler->filter('[data-area-block] .theme-area-block-name')->first()->attr('href');
        self::assertNotNull($edit);
        self::assertStringContainsString('sidebar=1', $edit);
        $this->browser->request('GET', $edit);
        self::assertSelectorExists('a.back-link[href="'.$editor.'"]');
        $this->browser->submitForm('Save block', ['sidebar_block_settings[title]' => 'Useful links for everyone']);
        self::assertResponseRedirects($editor, 303);
        $crawler = $this->browser->request('GET', $editor);
        $list = $crawler->filter('[data-theme-area-list]');
        self::assertStringContainsString('sidebar=1', $list->attr('data-reorder-url'));
        $this->browser->submitForm('Publish sidebars');
        self::assertResponseRedirects($editor, 303);
        self::assertSame('Useful links for everyone', $this->manager()->state()->activeAreas['discoveryRail'][0]['settings']['title']);
        $this->browser->request('GET', $base.'/footerAbout/new/content.custom?sidebar=1');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $base);
        self::assertSelectorCount(count(self::getContainer()->get(ThemeCatalog::class)->get('mosaic')->areas), '[data-theme-area]');
        self::assertSelectorNotExists('.sidebar-publishbar');
    }

    public function testSidebarAssignmentsAndPublicationRejectStaleForgedAndUnsafeForms(): void
    {
        $this->login();
        $this->apply('evergreen');
        $id = $this->create('evergreen', 'Support');
        $hub = '/admin/appearance/evergreen/sidebars';
        $crawler = $this->browser->request('GET', $hub);
        $form = $crawler->selectButton('Save assignments')->form();
        $stale = $form->getPhpValues();
        $this->manager()->saveSettings('evergreen', ['accent' => '#623422'], $this->manager()->state()->version);
        $this->browser->request('POST', $form->getUri(), $stale);
        self::assertResponseStatusCodeSame(409);
        $unchanged = $this->manager()->state();

        foreach ([
            ['page', str_repeat('f', 32)],
            ['_token', 'forged'],
            ['returnTo', 'https://outside.example/'],
        ] as [$field, $value]) {
            $crawler = $this->browser->request('GET', $hub);
            $form = $crawler->selectButton('Save assignments')->form();
            $values = $form->getPhpValues();
            $values['sidebar_assignments'][$field] = $value;
            $this->browser->request('POST', $form->getUri(), $values);
            self::assertResponseStatusCodeSame(422);
            self::assertFalse($this->browser->getResponse()->headers->has('Location'));
            self::assertSame($unchanged->sidebarAssignmentsById, $this->manager()->state()->sidebarAssignmentsById);
            self::assertSame($unchanged->version, $this->manager()->state()->version);
        }
        $crawler = $this->browser->request('GET', $hub);
        $form = $crawler->selectButton('Publish sidebars')->form();
        $values = $form->getPhpValues();
        $values['sidebar_assignments']['_token'] = 'forged';
        $this->browser->request('POST', $form->getUri(), $values);
        self::assertResponseStatusCodeSame(422);
        self::assertArrayNotHasKey($id, $this->manager()->state()->activeVariations);

        $crawler = $this->browser->request('GET', $hub);
        $form = $crawler->selectButton('Publish sidebars')->form();
        $values = $form->getPhpValues();
        $values['sidebar_assignments']['returnTo'] = 'https://outside.example/';
        $this->browser->request('POST', $form->getUri(), $values);
        self::assertResponseStatusCodeSame(422);
        self::assertFalse($this->browser->getResponse()->headers->has('Location'));

        $crawler = $this->browser->request('GET', $hub);
        $form = $crawler->selectButton('Publish sidebars')->form();
        $values = $form->getPhpValues();
        $this->manager()->saveVariation('evergreen', $id, 'Renamed Support', [], $this->manager()->state()->version);
        $this->browser->request('POST', $form->getUri(), $values);
        self::assertResponseStatusCodeSame(409);
        self::assertArrayNotHasKey($id, $this->manager()->state()->activeVariations);
    }

    public function testInactiveThemeCanBePreparedWithoutAnAccidentalThemeSwitch(): void
    {
        $this->login();
        $this->apply('after-hours');
        $this->create('evergreen', 'Future sidebar');
        $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        self::assertSelectorTextContains('.sidebar-publishbar', 'Editing an inactive theme');
        self::assertSelectorNotExists('button[name="sidebar_assignments[publish]"]');
        self::assertSelectorExists('form[action$="/sidebars/assignments"]');
        self::assertSelectorExists('a[href="/admin/appearance/evergreen/design"]');
        $this->browser->submitForm('Save assignments', ['sidebar_assignments[page]' => 'area']);
        self::assertResponseRedirects('/admin/appearance/evergreen/sidebars', 303);
        self::assertSame('after-hours', $this->manager()->state()->activeId);
        self::assertSame('area', $this->manager()->state()->sidebarAssignmentsById['evergreen']['page']['mainSidebar']);
        $crawler = $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        $form = $crawler->selectButton('Save assignments')->form();
        $values = $form->getPhpValues();
        $values['sidebar_assignments']['publish'] = '';
        $this->browser->request('POST', $form->getUri(), $values);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('after-hours', $this->manager()->state()->activeId);
    }

    private function create(string $theme, string $name, bool $copy = true): string
    {
        $before = array_keys($this->manager()->state()->variationsById[$theme] ?? []);
        $crawler = $this->browser->request('GET', '/admin/appearance/'.$theme.'/sidebars');
        self::assertResponseIsSuccessful();
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $form = $crawler->selectButton('Create sidebar')->form(['sidebar_variation[name]' => $name]);
        if (!$copy) {
            $checkbox = $form['sidebar_variation[copyDefault]'];
            self::assertInstanceOf(ChoiceFormField::class, $checkbox);
            $checkbox->untick();
        }
        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(303);
        $ids = array_values(array_diff(array_keys($this->manager()->state()->variationsById[$theme] ?? []), $before));
        self::assertCount(1, $ids);
        self::assertResponseRedirects('/admin/appearance/'.$theme.'/areas?variation='.$ids[0], 303);

        return $ids[0];
    }

    private function apply(string $theme): void
    {
        $this->manager()->activate($theme, $this->manager()->state()->version);
    }

    private function manager(): ThemeManager
    {
        return self::getContainer()->get(ThemeManager::class);
    }
}
