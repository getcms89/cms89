<?php

declare(strict_types=1);

namespace App\Tests\Themes\UI\Http;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class MultiSidebarTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
    }

    public function testVariationsStayBoundToTheirRegionAndForeignChoicesAreRejected(): void
    {
        $this->manager()->activate('mosaic', $this->manager()->state()->version);
        $left = $this->create('Left help', 'navigationRail');
        $right = $this->create('Right discoveries', 'discoveryRail');
        $theme = self::getContainer()->get(ThemeCatalog::class)->get('mosaic');
        $defaults = self::getContainer()->get(ThemeAreaConfiguration::class)->resolve($theme);
        $variation = $this->manager()->state()->variationsById['mosaic'][$left];
        self::assertSame('navigationRail', $variation['area']);
        self::assertSame(array_column($defaults['navigationRail'], 'settings'), array_column($variation['blocks'], 'settings'));
        self::assertSame([], array_intersect(array_column($defaults['navigationRail'], 'id'), array_column($variation['blocks'], 'id')));
        $crawler = $this->browser->request('GET', '/admin/appearance/mosaic/sidebars');
        self::assertSelectorExists('[data-sidebar-region="navigationRail"] [data-sidebar-variation="'.$left.'"]');
        self::assertSelectorNotExists('select[name="sidebar_assignments[page][navigationRail]"] option[value="'.$right.'"]');
        self::assertSelectorNotExists('select[name="sidebar_assignments[page][discoveryRail]"] option[value="'.$left.'"]');
        $before = $this->manager()->state();
        $form = $crawler->selectButton('Publish sidebars')->form();
        $values = $form->getPhpValues();
        $values['sidebar_assignments']['page']['navigationRail'] = $right;
        $this->browser->request('POST', $form->getUri(), $values);
        self::assertResponseStatusCodeSame(422);
        self::assertEquals($before, $this->manager()->state());

        $crawler = $this->browser->request('GET', '/admin/appearance/mosaic/sidebars');
        $form = $crawler->filter('[data-sidebar-variation="'.$left.'"] form[action$="/rename"]')->form();
        $form['sidebar_rename_'.$left.'[name]'] = 'Navigation support';
        $this->browser->submit($form);
        self::assertResponseRedirects('/admin/appearance/mosaic/sidebars', 303);
        self::assertSame('navigationRail', $this->manager()->state()->variationsById['mosaic'][$left]['area']);
        self::assertSame('Navigation support', $this->manager()->state()->variationsById['mosaic'][$left]['name']);

        $crawler = $this->browser->request('GET', '/admin/appearance/evergreen/sidebars');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(4, '.sidebar-assignment-form select');
        self::assertSelectorExists('select[name="sidebar_assignments[page]"]');
        self::assertSelectorNotExists('select[name="sidebar_variation[area]"]');
        self::assertSelectorNotExists('.sidebar-region-heading');
        self::assertStringNotContainsString('choose its region', $crawler->filter('.theme-variation-create .microcopy')->text());
    }

    public function testFocusedRegionEditingKeepsItsContextAndCannotReachAnotherRegion(): void
    {
        $this->manager()->activate('mosaic', $this->manager()->state()->version);
        $editor = '/admin/appearance/mosaic/areas?sidebar=1&region=navigationRail';
        $crawler = $this->browser->request('GET', $editor);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '[data-theme-area]');
        self::assertSelectorExists('[data-theme-area="navigationRail"]');
        self::assertSelectorNotExists('[data-theme-area="discoveryRail"], [data-theme-area="footerAbout"]');
        self::assertSelectorTextContains('h1', 'Navigation rail');
        self::assertSelectorExists('a[href*="sidebar_preview=area"][href*="sidebar_area=navigationRail"]');
        $before = $this->manager()->state()->activeAreas['discoveryRail'];
        $link = $crawler->filter('[data-area-block] .theme-area-block-name')->first()->attr('href');
        self::assertStringContainsString('region=navigationRail', $link);
        $this->browser->request('GET', $link);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.back-link', 'Navigation rail');
        $this->browser->submitForm('Save block', ['sidebar_block_settings[title]' => 'Navigation introduction']);
        self::assertResponseRedirects($editor, 303);
        $this->browser->followRedirect();
        $this->browser->submitForm('Publish sidebars', ['sidebar_assignments[page][navigationRail]' => 'area']);
        self::assertResponseRedirects($editor, 303);
        self::assertSame('Navigation introduction', $this->manager()->state()->activeAreas['navigationRail'][0]['settings']['title']);
        self::assertSame($before, $this->manager()->state()->activeAreas['discoveryRail']);
        $state = $this->manager()->state();
        foreach ([
            '/admin/appearance/mosaic/areas?sidebar=1&region=footerAbout' => 404,
            '/admin/appearance/mosaic/areas?sidebar=1&region=../escape' => 400,
            '/admin/appearance/mosaic/areas/navigationRail/new/blog.search?sidebar=1&region=discoveryRail' => 404,
        ] as $url => $status) {
            $this->browser->request('GET', $url);
            self::assertResponseStatusCodeSame($status);
            self::assertEquals($state, $this->manager()->state());
        }
    }

    private function create(string $name, string $area): string
    {
        $before = array_keys($this->manager()->state()->variationsById['mosaic'] ?? []);
        $crawler = $this->browser->request('GET', '/admin/appearance/mosaic/sidebars');
        self::assertResponseIsSuccessful();
        $this->browser->submitForm('Create sidebar', ['sidebar_variation[name]' => $name, 'sidebar_variation[area]' => $area]);
        self::assertResponseStatusCodeSame(303);
        $ids = array_values(array_diff(array_keys($this->manager()->state()->variationsById['mosaic'] ?? []), $before));
        self::assertCount(1, $ids);

        return $ids[0];
    }

    private function manager(): ThemeManager
    {
        return self::getContainer()->get(ThemeManager::class);
    }
}
