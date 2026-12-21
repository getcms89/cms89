<?php

declare(strict_types=1);

namespace App\Tests\Themes\Application;

use Cms89\Cms\Themes\Application\ThemeSidebarAssignments;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeDesign;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class ThemeSidebarAssignmentsTest extends KernelTestCase
{
    public function testRulesAreValidatedAndResolvedOnlyForThemeSupportedContexts(): void
    {
        $rules = new ThemeSidebarAssignments();
        $theme = $this->theme();
        $id = str_repeat('a', 32);
        $variations = [$id => ['area' => 'mainSidebar']];
        $saved = $rules->submit($theme, ['page' => $id, 'post' => 'area', 'archive' => 'none'], $variations);
        self::assertSame(['page' => ['mainSidebar' => $id], 'post' => ['mainSidebar' => 'area'], 'archive' => ['mainSidebar' => 'none'], 'home' => ['mainSidebar' => 'theme']], $saved);
        self::assertSame(['page', 'post', 'archive', 'home'], $rules->contexts($theme));
        self::assertSame($saved, $rules->resolve($theme, $saved, $variations));
        self::assertSame(['page' => ['mainSidebar' => 'theme'], 'post' => ['mainSidebar' => 'area'], 'archive' => ['mainSidebar' => 'none'], 'home' => ['mainSidebar' => 'theme']], $rules->resolve($theme, [...$saved, 'removed' => 'none'], []));
    }

    public function testHomepageInheritsItsActualKindUnlessItHasAnExplicitRule(): void
    {
        $rules = new ThemeSidebarAssignments();
        $theme = $this->theme();
        $id = str_repeat('a', 32);
        $variations = [$id => ['area' => 'mainSidebar']];
        $assignments = ['page' => 'none', 'post' => $id, 'archive' => 'area', 'home' => 'theme'];
        $pageHome = $rules->selections($theme, $assignments, $variations, 'page', true)['mainSidebar'];
        self::assertSame('none', $pageHome['mode']);
        self::assertSame('area', $rules->selections($theme, $assignments, $variations, 'archive', true)['mainSidebar']['mode']);
        self::assertSame($id, $rules->selections($theme, $assignments, $variations, 'post')['mainSidebar']['variationId']);
        $explicit = $rules->selections($theme, [...$assignments, 'home' => 'area'], $variations, 'page', true)['mainSidebar'];
        self::assertSame('area', $explicit['mode']);
        self::assertSame('default', $rules->selections($theme, $assignments, $variations, 'future-kind')['mainSidebar']['mode']);
    }

    public function testPostLayoutOverridesRequireAnExplicitContext(): void
    {
        $rules = new ThemeSidebarAssignments();
        $theme = $this->theme(['allowNone' => true, 'allowVariations' => true]);
        self::assertSame(['page', 'archive', 'home'], $rules->contexts($theme));
        self::assertSame('default', $rules->selections($theme, ['post' => 'none'], [], 'post')['mainSidebar']['mode']);
        self::assertSame([], $rules->resolve($this->theme(null), ['page' => 'none']));
        self::assertSame([], $rules->selections($this->theme(null), [], [], 'page'));
    }

    #[DataProvider('invalidRules')]
    public function testInvalidRulesAreRejectedInsteadOfBeingStored(array $assignments): void
    {
        $this->expectException(ThemeInvalid::class);
        (new ThemeSidebarAssignments())->submit($this->theme(), $assignments, []);
    }

    public static function invalidRules(): iterable
    {
        yield 'unknown context' => [['product' => 'none']];
        yield 'numeric list' => [['none']];
        yield 'non-string value' => [['page' => false]];
        yield 'explicit null' => [['page' => null]];
        yield 'unavailable arrangement' => [['page' => str_repeat('a', 32)]];
        yield 'invalid ID' => [['page' => 'support']];
        yield 'nested payload' => [['page' => ['mode' => 'none']]];
    }

    public function testThemeRestrictionsApplyToBothNoneAndReusableChoices(): void
    {
        $rules = new ThemeSidebarAssignments();
        $theme = $this->theme(['allowNone' => false, 'allowVariations' => false, 'contexts' => ['page']]);
        self::assertSame(['page' => ['mainSidebar' => 'area']], $rules->submit($theme, ['page' => 'area'], []));
        self::assertSame(['page' => ['mainSidebar' => 'theme']], $rules->resolve($theme, ['page' => 'none']));
        $this->expectException(ThemeInvalid::class);
        $rules->submit($theme, ['page' => 'none'], []);
    }

    #[DataProvider('invalidContexts')]
    public function testManifestContextsMustBeABoundedUniqueList(mixed $contexts): void
    {
        $this->expectException(ThemeInvalid::class);
        ThemeSidebarConfiguration::definitions(['mainSidebar' => ['allowNone' => true, 'allowVariations' => true, 'contexts' => $contexts]], $this->theme()->areas);
    }

    public static function invalidContexts(): iterable
    {
        yield 'empty' => [[]];
        yield 'duplicate' => [['page', 'page']];
        yield 'unknown' => [['product']];
        yield 'number' => [[1]];
        yield 'associative' => [['page' => true]];
        yield 'string' => ['page'];
    }

    public function testRegionsResolveIndependentlyAndLegacyFlatRulesTargetOnlyThePrimaryRegion(): void
    {
        $rules = new ThemeSidebarAssignments();
        $theme = $this->multiTheme();
        $right = str_repeat('b', 32);
        $variations = [$right => ['area' => 'right']];
        $legacy = $rules->resolve($theme, ['page' => 'none'], $variations);
        self::assertSame(['left' => 'none', 'right' => 'theme'], $legacy['page']);
        self::assertSame(['right' => 'theme'], $legacy['post']);

        $saved = $rules->submit($theme, [
            'page' => ['oldLeft' => 'area', 'right' => $right],
            'home' => ['left' => 'none'],
        ], $variations);
        self::assertSame(['left' => 'area', 'right' => $right], $saved['page']);
        self::assertSame(['left' => 'none', 'right' => 'theme'], $saved['home']);
        $home = $rules->selections($theme, $saved, $variations, 'page', true);
        self::assertSame('none', $home['left']['mode']);
        self::assertSame($right, $home['right']['variationId']);
        self::assertSame('area', $rules->selections($theme, $saved, $variations, 'page')['left']['mode']);
        self::assertSame($right, $rules->forArea($theme, $saved, 'right')['page']);
        self::assertSame(['page', 'home'], $rules->contexts($theme, 'left'));
        self::assertSame(['page', 'post', 'home'], $rules->contexts($theme, 'right'));

        $fallback = $rules->resolve($theme, ['page' => ['left' => 'none', 'right' => 'removed']], $variations);
        self::assertSame(['left' => 'none', 'right' => 'theme'], $fallback['page']);
    }

    #[DataProvider('invalidRegionRules')]
    public function testUnsupportedRegionsContextsAndForeignVariationsCannotBeAssigned(array $assignments): void
    {
        $this->expectException(ThemeInvalid::class);
        (new ThemeSidebarAssignments())->submit($this->multiTheme(), $assignments, [
            str_repeat('b', 32) => ['area' => 'right'],
        ]);
    }

    public static function invalidRegionRules(): iterable
    {
        yield 'undeclared region' => [['page' => ['footer' => 'area']]];
        yield 'region unsupported on posts' => [['post' => ['left' => 'none']]];
        yield 'variation belongs to the other region' => [['page' => ['left' => str_repeat('b', 32)]]];
        yield 'null choice' => [['page' => ['left' => null]]];
        yield 'nested choice' => [['page' => ['left' => ['mode' => 'none']]]];
        yield 'legacy scalar targets an unsupported primary context' => [['post' => 'none']];
    }

    #[DataProvider('invalidSidebarDeclarations')]
    public function testSidebarRegionDeclarationsMustBeKnownAndBounded(mixed $policies): void
    {
        $this->expectException(ThemeInvalid::class);
        ThemeSidebarConfiguration::definitions($policies, $this->multiTheme()->areas);
    }

    public static function invalidSidebarDeclarations(): iterable
    {
        $policy = ['allowNone' => true, 'allowVariations' => true];
        yield 'null' => [null];
        yield 'numeric list' => [[$policy]];
        yield 'undeclared region' => [['missing' => $policy]];
        yield 'invalid policy' => [['left' => false]];
        yield 'contradictory area' => [['left' => [...$policy, 'area' => 'right']]];
        yield 'too many regions' => [array_fill_keys(['one', 'two', 'three', 'four', 'five'], $policy)];
    }

    private function multiTheme(): Theme
    {
        $area = ['label' => 'Sidebar', 'allowedBlocks' => [], 'maxBlocks' => 3, 'defaults' => []];
        $policy = ['allowNone' => true, 'allowVariations' => true];

        return new Theme('two', 'Two regions', '1.0.0', '', '', true, 'test', '', [], [], ThemeDesign::defaults(), areas: [
            'left' => [...$area, 'aliases' => ['oldLeft']], 'right' => $area,
        ], sidebars: [
            'left' => [...$policy, 'contexts' => ['page', 'home']],
            'right' => [...$policy, 'contexts' => ['page', 'post', 'home']],
        ]);
    }

    private function theme(?array $policy = ['allowNone' => true, 'allowVariations' => true, 'contexts' => ['page', 'post', 'archive', 'home']]): Theme
    {
        return new Theme('test', 'Test', '1.0.0', '', '', true, 'test', '', [], [], ThemeDesign::defaults(), areas: [
            'mainSidebar' => ['label' => 'Sidebar', 'allowedBlocks' => [], 'maxBlocks' => 3, 'defaults' => [], 'aliases' => []],
        ], sidebars: null === $policy ? [] : ['mainSidebar' => $policy]);
    }
}
