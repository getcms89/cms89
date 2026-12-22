<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class LightThemeMarkupTest extends WebTestCase
{
    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'A useful guide', 'guide', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A published guide.']]],
            ],
        ]);
        $pages->publish($page->id, $page->version);
    }

    public function testMosaicDoesNotReserveAnEmptyNavigationStripAndShowsAnAuthoredMenu(): void
    {
        $themes = self::getContainer()->get(ThemeManager::class);
        $themes->activate('mosaic', $themes->state()->version);
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->save($configuration->get()->version, null, []);
        $this->browser->request('GET', '/guide');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.mosaic-masthead');
        self::assertSelectorCount(1, 'footer [data-privacy-links]');
        self::assertSelectorNotExists('.mosaic-navigation');
        self::assertSelectorTextContains('main', 'A published guide.');

        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->save($configuration->get()->version, null, [[
            'id' => bin2hex(random_bytes(16)), 'type' => 'url', 'target' => '/guide',
            'label' => 'Field guide', 'children' => [],
        ]]);
        $this->browser->request('GET', '/guide');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.mosaic-navigation a[href="/guide"]', 'Field guide');
    }

    public static function taglines(): iterable
    {
        yield 'Evergreen' => ['evergreen', '.evergreen-identity', '.evergreen-identity > p'];
        yield 'Mosaic' => ['mosaic', '.mosaic-wordmark', '.mosaic-topline > p'];
    }

    #[DataProvider('taglines')]
    public function testThemesOnlyRenderTheTaglineWhenTheSiteProvidesOne(string $theme, string $brand, string $tagline): void
    {
        $themes = self::getContainer()->get(ThemeManager::class);
        $themes->activate($theme, $themes->state()->version);
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $state = $configuration->get();
        $configuration->saveIdentity($state->version, [...$state->identity, 'tagline' => '']);
        $this->browser->request('GET', '/guide');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists($brand);
        self::assertSelectorNotExists($tagline);

        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $state = $configuration->get();
        $configuration->saveIdentity($state->version, [...$state->identity, 'tagline' => 'A concise site introduction.']);
        $this->browser->request('GET', '/guide');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains($tagline, 'A concise site introduction.');
    }
}
