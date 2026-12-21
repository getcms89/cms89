<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteNavigation;
use Cms89\Cms\Themes\Application\RegisteredSidebarBlockTypes;
use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Application\ThemeSidebarAssignments;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Contracts\CurrentTheme;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Cms89\Cms\Themes\Contracts\ThemeDesign;
use Cms89\Cms\Themes\Contracts\ThemeState;
use Cms89\Cms\Themes\Contracts\ThemeView;
use Cms89\Cms\Themes\Infrastructure\Rendering\AvailablePageSidebarChoices;
use Cms89\Cms\Themes\Infrastructure\Rendering\RequestPageSidebarContext;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;

final class SidebarContextPolicyTest extends KernelTestCase
{
    #[DataProvider('regularRoutes')]
    public function testArchiveOnlyPolicyRejectsPageOverridesEverywhere(?string $routeKey): void
    {
        [$choices, $view] = $this->fixture(['archive'], ['archive' => 'area']);
        $stored = $this->choice();
        $options = $choices->options($stored, str_repeat('1', 32), $routeKey);
        self::assertFalse($options['supported']);
        self::assertFalse($options['available']);
        self::assertFalse($options['allowNone']);
        self::assertSame([], $options['variations']);
        self::assertSame('default', $choices->resolve($stored, $view, 'page')['mode']);
        self::assertSame([], $choices->validate([], str_repeat('1', 32), $routeKey));
        $this->expectException(UserFacingError::class);
        $choices->validate($stored, str_repeat('1', 32), $routeKey);
    }

    public static function regularRoutes(): iterable
    {
        yield 'ordinary page' => [null];
        yield 'unknown module route falls back to page' => ['future.product'];
    }

    public function testArchiveIdentityEnablesItsSupportedChoicesAndCanonicalizesAnAreaAlias(): void
    {
        [$choices, $view] = $this->fixture(['archive'], ['archive' => 'area']);
        $pageId = str_repeat('1', 32);
        $stored = [...$this->choice(), 'area' => 'oldSidebar'];
        $options = $choices->options($stored, $pageId, 'blog.index');
        self::assertTrue($options['supported']);
        self::assertTrue($options['available']);
        self::assertSame('Blog archives', $options['contextLabel']);
        self::assertSame('Default sidebar blocks', $options['inheritedLabel']);
        self::assertSame($this->choice(), $choices->validate($stored, $pageId, 'blog.index'));
        self::assertSame('none', $choices->resolve($stored, $view, 'archive')['mode']);
        self::assertSame('area', $choices->resolve([], $view, 'archive')['mode']);
    }

    public function testHomepageOnlyPolicyUsesSiteIdentityInsteadOfGrantingEveryPageAnOverride(): void
    {
        $home = str_repeat('1', 32);
        $other = str_repeat('2', 32);
        [$choices, $view] = $this->fixture(['home'], ['home' => 'area'], $home);
        self::assertTrue($choices->options($this->choice(), $home)['supported']);
        self::assertTrue($choices->options($this->choice(), $home, 'blog.index')['supported']);
        self::assertSame('Homepage', $choices->options([], $home)['contextLabel']);
        self::assertSame($this->choice(), $choices->validate($this->choice(), $home));
        self::assertSame('none', $choices->resolve($this->choice(), $view, 'page', true)['mode']);
        self::assertSame('area', $choices->resolve([], $view, 'archive', true)['mode']);
        self::assertSame('default', $choices->resolve($this->choice(), $view, 'page')['mode']);
        self::assertFalse($choices->options($this->choice(), $other)['supported']);
        self::assertFalse($choices->options($this->choice(), $other)['available']);
        self::assertFalse($choices->options($this->choice())['supported']);
        $this->expectException(UserFacingError::class);
        $choices->validate($this->choice(), $other);
    }

    public function testUnknownRouteIdentityRemainsAnOrdinaryPageWhenPagesAreSupported(): void
    {
        [$choices] = $this->fixture(['page']);
        $options = $choices->options($this->choice(), str_repeat('1', 32), 'future.product');
        self::assertTrue($options['supported']);
        self::assertSame('Pages', $options['contextLabel']);
        self::assertSame($this->choice(), $choices->validate($this->choice(), str_repeat('1', 32), 'future.product'));
    }

    public function testAnUnavailableExplicitVariationDoesNotBecomeAvailableBecauseTheInheritedRuleUsesAnotherVariation(): void
    {
        $active = str_repeat('a', 32);
        [$choices, $view] = $this->fixture(['page'], ['page' => $active]);
        $removed = ['mode' => 'variation', 'theme' => 'test', 'area' => 'mainSidebar', 'variationId' => str_repeat('b', 32)];
        $options = $choices->options($removed);
        self::assertFalse($options['available']);
        self::assertSame('Support', $options['inheritedLabel']);
        self::assertSame($active, $choices->resolve($removed, $view)['variationId']);
        self::assertSame([], $choices->validate([]));
        $this->expectException(UserFacingError::class);
        $choices->validate($removed);
    }

    public function testMalformedStoredChoicesKeepTheInheritedLayoutAndShowTheirUnavailableState(): void
    {
        [$choices, $view] = $this->fixture(['page'], ['page' => 'none']);
        $malformed = ['mode' => 'variation', 'theme' => ['bad'], 'area' => 'mainSidebar'];
        self::assertFalse($choices->options($malformed)['available']);
        self::assertSame('none', $choices->resolve($malformed, $view)['mode']);
    }

    #[DataProvider('previewParameters')]
    public function testPreviewParametersNeedAnAuthorizedPreviewViewAndAStringValue(string $query, bool $preview, string $expected): void
    {
        [$choices, $view] = $this->fixture(['page'], ['page' => 'none'], preview: $preview);
        $current = $this->createStub(CurrentTheme::class);
        $current->method('get')->willReturn($view);
        $requests = new RequestStack();
        $requests->push(Request::create('/?'.$query));
        $context = new RequestPageSidebarContext($current, $choices, $requests);
        self::assertSame($expected, $context->select([])['mode']);
        self::assertSame($expected, $context->all()['mainSidebar']['mode']);
    }

    public static function previewParameters(): iterable
    {
        yield 'normal visitors cannot force a sidebar preview' => ['sidebar_preview=area', false, 'none'];
        yield 'preview arrays are ignored' => ['sidebar_preview[]=area', true, 'none'];
        yield 'invalid IDs are ignored' => ['sidebar_preview=missing', true, 'none'];
        yield 'valid authorized area preview' => ['sidebar_preview=area', true, 'area'];
        yield 'valid authorized variation preview' => ['sidebar_preview='.str_repeat('a', 32), true, 'variation'];
    }

    public function testSecondaryRegionCanSupportPagesWithoutEnablingThePrimaryRegion(): void
    {
        $area = ['label' => 'Region', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3, 'defaults' => []];
        $theme = new Theme('test', 'Test', '1.0.0', '', '', true, 'test', '', [], [], ThemeDesign::defaults(),
            areas: ['primary' => $area, 'secondary' => $area],
            sidebars: [
                'primary' => ['allowNone' => true, 'allowVariations' => true, 'contexts' => ['post']],
                'secondary' => ['allowNone' => true, 'allowVariations' => true, 'contexts' => ['page']],
            ]);
        $manager = $this->createStub(ThemeManager::class);
        $manager->method('state')->willReturn(new ThemeState('test', 1, [], ThemeDesign::defaults(), activeSidebarAssignments: ['page' => ['secondary' => 'none']]));
        $catalog = $this->createStub(ThemeCatalog::class);
        $catalog->method('get')->willReturn($theme);
        $rules = new ThemeSidebarAssignments();
        $choices = new AvailablePageSidebarChoices($manager, $catalog, new ThemeSidebarConfiguration(new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([]))), $rules);
        $options = $choices->options();
        self::assertTrue($options['supported']);
        self::assertFalse($options['regions'][0]['supported']);
        self::assertTrue($options['regions'][1]['supported']);
        self::assertSame('No sidebar', $options['regions'][1]['inheritedLabel']);
        $secondary = ['mode' => 'none', 'theme' => 'test', 'area' => 'secondary'];
        self::assertSame($secondary, $choices->validate($secondary));
        $view = new ThemeView($theme, ThemeDesign::defaults(), sidebarAssignments: ['page' => ['secondary' => 'none']]);
        self::assertSame('none', $choices->resolveAll([], $view)['secondary']['mode']);
        self::assertSame('default', $choices->resolve([], $view)['mode']);
        $this->expectException(UserFacingError::class);
        $choices->validate(['mode' => 'none', 'theme' => 'test', 'area' => 'primary']);
    }

    private function fixture(array $contexts, array $assignments = [], ?string $homepageId = null, bool $preview = false): array
    {
        $theme = new Theme('test', 'Test', '1.0.0', '', '', true, 'test', '', [], [], ThemeDesign::defaults(), null, [
            'mainSidebar' => ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3, 'defaults' => [], 'aliases' => ['oldSidebar']],
        ], ['mainSidebar' => ['allowNone' => true, 'allowVariations' => true, 'contexts' => $contexts]]);
        $id = str_repeat('a', 32);
        $variations = [$id => ['id' => $id, 'name' => 'Support', 'area' => 'mainSidebar', 'blocks' => []]];
        $manager = $this->createStub(ThemeManager::class);
        $manager->method('state')->willReturn(new ThemeState('test', 1, [], ThemeDesign::defaults(), activeVariations: $variations, activeSidebarAssignments: $assignments));
        $catalog = $this->createStub(ThemeCatalog::class);
        $catalog->method('get')->willReturn($theme);
        $site = $this->createStub(SiteNavigation::class);
        $site->method('homepageId')->willReturn($homepageId);
        $rules = new ThemeSidebarAssignments();
        $choices = new AvailablePageSidebarChoices($manager, $catalog, new ThemeSidebarConfiguration(new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([]))), $rules, static fn (): SiteNavigation => $site);
        $view = new ThemeView($theme, ThemeDesign::defaults(), $preview, variations: $variations, sidebarAssignments: $rules->resolve($theme, $assignments, $variations));

        return [$choices, $view];
    }

    private function choice(): array
    {
        return ['mode' => 'none', 'theme' => 'test', 'area' => 'mainSidebar'];
    }
}
