<?php

declare(strict_types=1);

namespace App\Tests\Themes\Application;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Themes\Application\ManageThemes;
use Cms89\Cms\Themes\Application\RegisteredSidebarBlockTypes;
use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemePackages;
use Cms89\Cms\Themes\Application\ThemeSidebarAssignments;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Application\ThemeTemplateValidator;
use Cms89\Cms\Themes\Contracts\SidebarBlockType;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Cms89\Cms\Themes\Contracts\ThemeConflict;
use Cms89\Cms\Themes\Contracts\ThemeDesign;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Cms89\Cms\Themes\Contracts\ThemeView;
use Cms89\Cms\Themes\Infrastructure\Media\ThemeAreaMediaUsageProvider;
use Cms89\Cms\Themes\Infrastructure\Persistence\DoctrineRemovedThemes;
use Cms89\Cms\Themes\Infrastructure\Persistence\DoctrineThemeSettingsRepository;
use Cms89\Cms\Themes\Infrastructure\Rendering\AvailablePageSidebarChoices;
use Cms89\Cms\Themes\Infrastructure\Rendering\ThemeContext;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use Psr\Log\NullLogger;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;
use Symfony\Component\Security\Core\Authorization\AuthorizationCheckerInterface;

final class ThemeSidebarVariationsTest extends KernelTestCase
{
    private EntityManager $em;
    private ThemeAreaConfiguration $areas;
    private ThemeSidebarConfiguration $configuration;
    private ThemeCatalog $catalog;
    private ManageThemes $manager;
    private AvailablePageSidebarChoices $choices;

    protected function setUp(): void
    {
        $config = ORMSetup::createConfig(true);
        $config->setUseSchemaEditorApi(true);
        $config->enableNativeLazyObjects(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([dirname(__DIR__, 3).'/packages/cms/src/Themes/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Themes\Domain']));
        $this->em = new EntityManager(DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]), $config);
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $this->areas = new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([new VariationTestBlockType()]));
        $this->configuration = new ThemeSidebarConfiguration($this->areas);
        $this->catalog = $this->createStub(ThemeCatalog::class);
        $this->catalog->method('get')->willReturnCallback(fn (string $id): Theme => $this->theme($id));
        $this->manager = new ManageThemes(
            new DoctrineThemeSettingsRepository($this->em, $this->areas, $this->configuration), $this->catalog,
            $this->createStub(ThemePackages::class), $this->createStub(ThemeTemplateValidator::class),
            new LockFactory(new InMemoryStore()), $this->areas, $this->configuration, new ThemeSidebarAssignments(), new DoctrineRemovedThemes($this->em),
        );
        $this->choices = new AvailablePageSidebarChoices($this->manager, $this->catalog, $this->configuration);
    }

    protected function tearDown(): void
    {
        $this->em->close();
        $this->em->getConnection()->close();
        parent::tearDown();
    }

    public function testVariationsAreDraftUntilAppliedAndSurviveThemeSwitches(): void
    {
        $id = str_repeat('a', 32);
        $saved = $this->manager->saveVariation('evergreen', $id, 'Support', $this->blocks('Contact us'), 0);
        self::assertSame('Support', $saved->variationsById['evergreen'][$id]['name']);
        self::assertSame([], $saved->activeVariations);
        self::assertSame([], $this->choices->options()['variations']);
        $applied = $this->manager->activate('evergreen', $saved->version);
        self::assertSame($saved->variationsById['evergreen'], $applied->activeVariations);
        self::assertSame('Support', $this->choices->options()['variations'][0]['name']);
        $edited = $this->manager->saveVariation('evergreen', $id, 'Help center', $this->blocks('New private copy'), $applied->version);
        self::assertSame('Support', $edited->activeVariations[$id]['name']);
        self::assertSame('Help center', $edited->variationsById['evergreen'][$id]['name']);
        $other = $this->manager->activate('other', $edited->version);
        self::assertSame([], $other->activeVariations);
        self::assertSame($edited->variationsById['evergreen'], $other->variationsById['evergreen']);
        $again = $this->manager->activate('evergreen', $other->version);
        self::assertSame('Help center', $again->activeVariations[$id]['name']);
        $removed = $this->manager->removeVariation('evergreen', $id, $again->version);
        self::assertSame([], $removed->variationsById['evergreen']);
        self::assertArrayHasKey($id, $removed->activeVariations);
        $empty = $this->manager->activate('evergreen', $removed->version);
        self::assertSame([], $empty->activeVariations);
    }

    public function testRequestLocalThemePreviewUsesDraftVariationsWhileVisitorsKeepTheAppliedSnapshot(): void
    {
        $id = str_repeat('a', 32);
        $saved = $this->manager->saveVariation('evergreen', $id, 'Published name', $this->blocks('Published text'), 0);
        $live = $this->manager->activate('evergreen', $saved->version);
        $before = $this->manager->saveVariation('evergreen', $id, 'Private name', $this->blocks('Private text'), $live->version);
        $requests = new RequestStack();
        $authorization = $this->createStub(AuthorizationCheckerInterface::class);
        $authorization->method('isGranted')->willReturn(true);
        $context = new ThemeContext($this->catalog, $this->manager, $requests, $authorization, new NullLogger(), $this->areas, $this->configuration, new ThemeSidebarAssignments());
        $requests->push(Request::create('/'));
        self::assertSame('Published name', $context->get()->variations[$id]['name']);
        self::assertSame('Published text', $context->get()->variations[$id]['blocks'][0]['settings']['title']);
        $requests->pop();
        $requests->push(Request::create('/?theme_preview=evergreen'));
        self::assertTrue($context->get()->preview);
        self::assertSame('Private name', $context->get()->variations[$id]['name']);
        self::assertSame('Private text', $context->get()->variations[$id]['blocks'][0]['settings']['title']);
        self::assertEquals($before, $this->manager->state());
    }

    public function testNewChoicesUseOnlyAppliedPolicyAndVariationsAndResolveUnavailableSavedChoices(): void
    {
        $id = str_repeat('a', 32);
        $choice = ['mode' => 'variation', 'theme' => 'evergreen', 'area' => 'sidebar', 'variationId' => $id];
        self::assertFalse($this->choices->options($choice)['available']);
        $draft = $this->manager->saveVariation('evergreen', $id, 'Support', [], 0);
        $this->assertRejectedChoice($choice);
        $live = $this->manager->activate('evergreen', $draft->version);
        self::assertSame($choice, $this->choices->validate($choice));
        self::assertSame([], $this->choices->validate(['mode' => 'default']));
        self::assertTrue($this->choices->options($choice)['available']);
        self::assertSame(['mode' => 'none', 'theme' => 'evergreen', 'area' => 'sidebar'], $this->choices->validate(['mode' => 'none', 'theme' => 'evergreen', 'area' => 'sidebar']));
        $this->manager->activate('fixed', $live->version);
        self::assertFalse($this->choices->options()['supported']);
        self::assertFalse($this->choices->options($choice)['available']);
        $this->assertRejectedChoice($choice);
        $this->assertRejectedChoice(['mode' => 'none', 'theme' => 'fixed', 'area' => 'sidebar']);
        self::assertSame([], $this->choices->validate([]));
    }

    public function testThemePolicyCanAllowVariationsWithoutAllowingNoneAndAliasesPreserveAssignments(): void
    {
        $id = str_repeat('a', 32);
        $theme = $this->theme('renamed', false, true, 'mainSidebar', ['sidebar']);
        $variation = ['id' => $id, 'name' => 'Support', 'area' => 'sidebar', 'blocks' => $this->blocks('Aliased')];
        $resolved = $this->configuration->resolve($theme, [$id => $variation]);
        self::assertSame('mainSidebar', $resolved[$id]['area']);
        $view = new ThemeView($theme, ThemeDesign::defaults(), variations: $resolved);
        self::assertSame(['mode' => 'variation', 'area' => 'mainSidebar', 'variationId' => $id], $this->choices->resolve([
            'mode' => 'variation', 'theme' => 'renamed', 'area' => 'sidebar', 'variationId' => $id,
        ], $view));
        self::assertSame('default', $this->choices->resolve(['mode' => 'none', 'theme' => 'renamed', 'area' => 'sidebar'], $view)['mode']);
        self::assertSame('default', $this->choices->resolve(['mode' => 'variation', 'theme' => 'other', 'area' => 'sidebar', 'variationId' => $id], $view)['mode']);
        self::assertSame('default', $this->choices->resolve(['mode' => 'variation', 'theme' => 'renamed', 'area' => 'sidebar', 'variationId' => str_repeat('b', 32)], $view)['mode']);
    }

    public function testDraftAndAppliedVariationMediaReferencesChangeAtomically(): void
    {
        $id = str_repeat('a', 32);
        $a = str_repeat('a', 64).'.png';
        $b = str_repeat('b', 64).'.png';
        $provider = new ThemeAreaMediaUsageProvider($this->em->getConnection(), $this->catalog);
        $saved = $this->manager->saveVariation('evergreen', $id, 'Support', $this->blocks('Image A', $a), 0);
        self::assertFalse($provider->isPublished($a));
        self::assertTrue($provider->forAssets([$a])[0]->draft);
        $live = $this->manager->activate('evergreen', $saved->version);
        self::assertTrue($provider->isPublished($a));
        $edited = $this->manager->saveVariation('evergreen', $id, 'Support', $this->blocks('Image B', $b), $live->version);
        self::assertTrue($provider->isPublished($a));
        self::assertFalse($provider->isPublished($b));
        $removed = $this->manager->removeVariation('evergreen', $id, $edited->version);
        self::assertTrue($provider->isPublished($a));
        self::assertSame([], $provider->forAssets([$b]));
        $this->manager->activate('evergreen', $removed->version);
        self::assertFalse($provider->isPublished($a));
        self::assertSame([], $provider->forAssets([$a]));
    }

    public function testInvalidNamesIdsBlocksLimitsAndStaleVersionsCannotChangeStoredConfiguration(): void
    {
        $id = str_repeat('a', 32);
        $saved = $this->manager->saveVariation('evergreen', $id, 'Support', [], 0);
        foreach ([
            [str_repeat('b', 32), 'support', []],
            ['invalid', 'Other', []],
            [str_repeat('b', 32), '', []],
            [str_repeat('b', 32), "Bad\nname", []],
            [str_repeat('b', 32), str_repeat('a', 81), []],
            [str_repeat('b', 32), 'Other', [['id' => str_repeat('2', 32), 'type' => 'missing.widget', 'settings' => []]]],
            [str_repeat('b', 32), 'Other', [...$this->blocks('One'), ...$this->blocks('Duplicate')]],
        ] as [$variation, $name, $blocks]) {
            try {
                $this->manager->saveVariation('evergreen', $variation, $name, $blocks, $saved->version);
                self::fail('Invalid variations must be rejected.');
            } catch (ThemeInvalid) {
                self::assertEquals($saved, $this->manager->state());
            }
        }
        try {
            $this->manager->saveVariation('evergreen', $id, 'Changed', [], 0);
            self::fail('Stale writers must not overwrite a variation.');
        } catch (ThemeConflict) {
            self::assertEquals($saved, $this->manager->state());
        }
        for ($n = 1; $n < 12; ++$n) {
            $saved = $this->manager->saveVariation('evergreen', str_pad(dechex($n), 32, '0', STR_PAD_LEFT), 'Variation '.$n, [], $saved->version);
        }
        try {
            $this->manager->saveVariation('evergreen', str_repeat('f', 32), 'Too many', [], $saved->version);
            self::fail('Variation counts must be bounded.');
        } catch (ThemeInvalid) {
            self::assertCount(12, $this->manager->state()->variationsById['evergreen']);
        }
    }

    public function testCorruptStoredVariationsAreOmittedWithoutDroppingGoodOnes(): void
    {
        $id = str_repeat('a', 32);
        $valid = ['id' => $id, 'name' => 'Support', 'area' => 'sidebar', 'blocks' => []];
        $stored = ['bad' => ['name' => 'broken'], $id => $valid, str_repeat('b', 32) => [...$valid, 'id' => str_repeat('b', 32), 'area' => 'removedArea']];
        self::assertSame([$id => $valid], $this->configuration->resolve($this->theme(), $stored));
        $obsolete = [...$valid, 'blocks' => [['id' => str_repeat('2', 32), 'type' => 'removed.widget', 'settings' => []]]];
        self::assertSame([], $this->configuration->resolve($this->theme(), [$id => $obsolete])[$id]['blocks']);
        $this->expectException(ThemeInvalid::class);
        $this->configuration->submit($this->theme(), $stored);
    }

    public function testManifestSidebarPolicyMustNameAnExistingAreaAndUseExplicitAllowedChoices(): void
    {
        $areas = $this->theme()->areas;
        foreach ([[], 'sidebar', ['area' => 'missing', 'allowNone' => true, 'allowVariations' => true], ['area' => 'sidebar', 'allowNone' => 'yes', 'allowVariations' => true], ['area' => 'sidebar', 'allowNone' => true, 'allowVariations' => true, 'extra' => true]] as $policy) {
            try {
                ThemeSidebarConfiguration::definitions(['sidebar' => $policy], $areas);
                self::fail('Invalid author policy must be rejected.');
            } catch (ThemeInvalid $error) {
                self::assertStringContainsString('sidebar', $error->getMessage());
            }
        }
        self::assertSame(['area' => 'sidebar', 'allowNone' => false, 'allowVariations' => true, 'contexts' => ['page', 'archive', 'home']], ThemeSidebarConfiguration::definitions(['sidebar' => ['allowNone' => false, 'allowVariations' => true]], $areas)['sidebar']);
    }

    private function assertRejectedChoice(array $choice): void
    {
        try {
            $this->choices->validate($choice);
            self::fail('An unavailable sidebar choice must be rejected.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('sidebar choice', $error->getMessage());
        }
    }

    private function blocks(string $title, string $image = ''): array
    {
        return [['id' => str_repeat('1', 32), 'type' => 'test.widget', 'settings' => ['title' => $title, 'image' => $image]]];
    }

    private function theme(string $id = 'evergreen', bool $allowNone = true, bool $allowVariations = true, string $area = 'sidebar', array $aliases = []): Theme
    {
        return new Theme($id, ucfirst($id), '1.0.0', '', '', true, 'test', '', [], [], ThemeDesign::defaults(), null, [
            $area => ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3, 'defaults' => [], 'aliases' => $aliases],
        ], 'fixed' === $id ? [] : [$area => ['allowNone' => $allowNone, 'allowVariations' => $allowVariations]]);
    }
}

final class VariationTestBlockType implements SidebarBlockType
{
    public function name(): string
    {
        return 'test.widget';
    }

    public function label(): string
    {
        return 'Test widget';
    }

    public function fields(): array
    {
        return [];
    }

    public function defaults(): array
    {
        return ['title' => '', 'image' => ''];
    }

    public function normalize(array $settings): array
    {
        if ([] !== array_diff(array_keys($settings), ['title', 'image']) || !is_string($settings['title'] ?? '') || !is_string($settings['image'] ?? '')) {
            throw new ThemeInvalid('Invalid test widget.');
        }

        return ['title' => $settings['title'] ?? '', 'image' => $settings['image'] ?? ''];
    }

    public function imageIds(array $settings): array
    {
        return '' === ($settings['image'] ?? '') ? [] : [$settings['image']];
    }
}
