<?php

declare(strict_types=1);

namespace App\Tests\Themes\Application;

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
use Cms89\Cms\Themes\Domain\ThemeSettings;
use Cms89\Cms\Themes\Infrastructure\Media\ThemeAreaMediaUsageProvider;
use Cms89\Cms\Themes\Infrastructure\Persistence\DoctrineRemovedThemes;
use Cms89\Cms\Themes\Infrastructure\Persistence\DoctrineThemeSettingsRepository;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;

final class ThemeSidebarPublicationTest extends KernelTestCase
{
    private EntityManager $em;
    private ManageThemes $manager;
    private ThemeAreaMediaUsageProvider $media;

    protected function setUp(): void
    {
        $config = ORMSetup::createConfig(true);
        $config->setUseSchemaEditorApi(true);
        $config->enableNativeLazyObjects(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([dirname(__DIR__, 3).'/packages/cms/src/Themes/Infrastructure/Persistence/Mapping' => 'Cms89\\Cms\\Themes\\Domain']));
        $this->em = new EntityManager(DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]), $config);
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $areas = new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([new AssignmentPublicationBlockType()]));
        $sidebars = new ThemeSidebarConfiguration($areas);
        $catalog = $this->createStub(ThemeCatalog::class);
        $catalog->method('get')->willReturnCallback($this->theme(...));
        $this->manager = new ManageThemes(
            new DoctrineThemeSettingsRepository($this->em, $areas, $sidebars), $catalog,
            $this->createStub(ThemePackages::class), $this->createStub(ThemeTemplateValidator::class),
            new LockFactory(new InMemoryStore()), $areas, $sidebars, new ThemeSidebarAssignments(), new DoctrineRemovedThemes($this->em),
        );
        $this->media = new ThemeAreaMediaUsageProvider($this->em->getConnection(), $catalog);
    }

    protected function tearDown(): void
    {
        $this->em->close();
        $this->em->getConnection()->close();
        parent::tearDown();
    }

    public function testPublishingSidebarsKeepsUnrelatedDesignAndFooterDraftsPrivate(): void
    {
        $id = str_repeat('a', 32);
        $saved = $this->manager->saveAreas('evergreen', ['sidebar' => $this->blocks('Old sidebar'), 'footer' => $this->blocks('Old footer', '', '2')], 0);
        $live = $this->manager->activate('evergreen', $saved->version);
        $settings = $this->manager->saveSettings('evergreen', ['accent' => '#123456'], $live->version);
        $areas = $this->manager->saveAreas('evergreen', ['sidebar' => $this->blocks('New sidebar'), 'footer' => $this->blocks('Private footer', '', '2')], $settings->version);
        $variation = $this->manager->saveVariation('evergreen', $id, 'Support', $this->blocks('Support blocks'), $areas->version);
        $draft = $this->manager->saveSidebarAssignments('evergreen', ['page' => $id, 'post' => 'none', 'archive' => 'area'], $variation->version);
        self::assertSame('theme', $draft->activeSidebarAssignments['page']['sidebar']);
        self::assertSame([], $draft->activeVariations);
        $published = $this->manager->publishSidebars('evergreen', $draft->version);
        self::assertSame($live->activeSettings, $published->activeSettings);
        self::assertSame('#123456', $published->settingsById['evergreen']['accent']);
        self::assertSame('Old footer', $published->activeAreas['footer'][0]['settings']['title']);
        self::assertSame('Private footer', $published->areasById['evergreen']['footer'][0]['settings']['title']);
        self::assertSame('New sidebar', $published->activeAreas['sidebar'][0]['settings']['title']);
        self::assertSame($draft->sidebarAssignmentsById['evergreen'], $published->activeSidebarAssignments);
        self::assertSame($id, $published->activeSidebarAssignments['page']['sidebar']);
        self::assertSame('Support', $published->activeVariations[$id]['name']);
        $this->em->clear();
        self::assertEquals($published, $this->manager->state());
    }

    public function testCurrentAssignmentsCanBeSavedAndPublishedAsOneAtomicAction(): void
    {
        $id = str_repeat('a', 32);
        $draft = $this->manager->saveVariation('evergreen', $id, 'Support', $this->blocks('Support blocks'), 0);
        $published = $this->manager->publishSidebars('evergreen', $draft->version, ['page' => $id, 'post' => 'none']);
        self::assertSame($id, $published->activeSidebarAssignments['page']['sidebar']);
        self::assertSame('none', $published->activeSidebarAssignments['post']['sidebar']);
        self::assertSame($published->sidebarAssignmentsById['evergreen'], $published->activeSidebarAssignments);
        self::assertSame('Support', $published->activeVariations[$id]['name']);
        $this->em->clear();
        self::assertEquals($published, $this->manager->state());

        try {
            $this->manager->publishSidebars('evergreen', $published->version, ['page' => str_repeat('b', 32)]);
            self::fail('An invalid current selection must not publish other drafts.');
        } catch (ThemeInvalid) {
            $this->em->clear();
            self::assertEquals($published, $this->manager->state());
        }
    }

    public function testRemovingAnAssignedVariationRepairsDraftRulesWithoutChangingLivePages(): void
    {
        $id = str_repeat('a', 32);
        $variation = $this->manager->saveVariation('evergreen', $id, 'Support', [], 0);
        $assigned = $this->manager->saveSidebarAssignments('evergreen', ['page' => $id, 'home' => $id, 'post' => 'none'], $variation->version);
        $live = $this->manager->activate('evergreen', $assigned->version);
        $removed = $this->manager->removeVariation('evergreen', $id, $live->version);
        self::assertSame('theme', $removed->sidebarAssignmentsById['evergreen']['page']['sidebar']);
        self::assertSame('theme', $removed->sidebarAssignmentsById['evergreen']['home']['sidebar']);
        self::assertSame('none', $removed->sidebarAssignmentsById['evergreen']['post']['sidebar']);
        self::assertSame($id, $removed->activeSidebarAssignments['page']['sidebar']);
        self::assertArrayHasKey($id, $removed->activeVariations);
        $published = $this->manager->publishSidebars('evergreen', $removed->version);
        self::assertSame('theme', $published->activeSidebarAssignments['page']['sidebar']);
        self::assertSame([], $published->activeVariations);
    }

    public function testSidebarPublicationRebuildsOnlyPublishedMediaSnapshots(): void
    {
        $old = str_repeat('a', 64).'.png';
        $next = str_repeat('b', 64).'.png';
        $footer = str_repeat('c', 64).'.png';
        $variationImage = str_repeat('d', 64).'.png';
        $id = str_repeat('a', 32);
        $draft = $this->manager->saveAreas('evergreen', ['sidebar' => $this->blocks('Old', $old)], 0);
        $live = $this->manager->activate('evergreen', $draft->version);
        $edited = $this->manager->saveAreas('evergreen', ['sidebar' => $this->blocks('Next', $next), 'footer' => $this->blocks('Private footer', $footer, '2')], $live->version);
        $variation = $this->manager->saveVariation('evergreen', $id, 'Support', $this->blocks('Variation image', $variationImage), $edited->version);
        self::assertTrue($this->media->isPublished($old));
        self::assertFalse($this->media->isPublished($next));
        self::assertFalse($this->media->isPublished($variationImage));
        $this->manager->publishSidebars('evergreen', $variation->version);
        self::assertFalse($this->media->isPublished($old));
        self::assertTrue($this->media->isPublished($next));
        self::assertTrue($this->media->isPublished($variationImage));
        self::assertFalse($this->media->isPublished($footer));
        self::assertTrue($this->media->forAssets([$footer])[0]->draft);
    }

    public function testSidebarPublicationCannotActivateAnInactiveTheme(): void
    {
        $draft = $this->manager->saveSidebarAssignments('other', ['page' => 'none'], 0);
        try {
            $this->manager->publishSidebars('other', $draft->version);
            self::fail('Publishing sidebars must not activate another theme.');
        } catch (ThemeInvalid $error) {
            self::assertStringContainsString('Activate', $error->getMessage());
            self::assertEquals($draft, $this->manager->state());
        }
    }

    public function testAssignmentRulesSurviveThemeSwitchesAndActivateWithTheirTheme(): void
    {
        $draft = $this->manager->saveSidebarAssignments('evergreen', ['page' => 'none'], 0);
        $live = $this->manager->activate('evergreen', $draft->version);
        $other = $this->manager->activate('other', $live->version);
        self::assertSame('theme', $other->activeSidebarAssignments['page']['sidebar']);
        self::assertSame('none', $other->sidebarAssignmentsById['evergreen']['page']['sidebar']);
        $again = $this->manager->activate('evergreen', $other->version);
        self::assertSame('none', $again->activeSidebarAssignments['page']['sidebar']);
    }

    public function testInvalidOrStaleChangesCannotOverwriteAssignmentsOrPublication(): void
    {
        $draft = $this->manager->saveSidebarAssignments('evergreen', ['page' => 'none'], 0);
        foreach ([fn () => $this->manager->saveSidebarAssignments('evergreen', ['page' => 'area'], 0), fn () => $this->manager->publishSidebars('evergreen', 0)] as $change) {
            try {
                $change();
                self::fail('Stale writers must not overwrite sidebar settings.');
            } catch (ThemeConflict) {
                self::assertEquals($draft, $this->manager->state());
            }
        }
        try {
            $this->manager->saveSidebarAssignments('evergreen', ['page' => str_repeat('b', 32)], $draft->version);
            self::fail('Assignments must reference existing saved arrangements.');
        } catch (ThemeInvalid) {
            self::assertEquals($draft, $this->manager->state());
        }
    }

    public function testTwoRegionsPublishTogetherWithoutApplyingFooterOrDesignDrafts(): void
    {
        $left = str_repeat('a', 32);
        $right = str_repeat('b', 32);
        $draft = $this->manager->saveAreas('multi', [
            'sidebar' => $this->blocks('Old left'),
            'secondary' => $this->blocks('Old right', '', '2'),
            'footer' => $this->blocks('Live footer', '', '3'),
        ], 0);
        $live = $this->manager->activate('multi', $draft->version);
        $changed = $this->manager->saveSettings('multi', ['accent' => '#123456'], $live->version);
        $changed = $this->manager->saveAreas('multi', [
            'sidebar' => $this->blocks('New left'),
            'secondary' => $this->blocks('New right', '', '2'),
            'footer' => $this->blocks('Private footer', '', '3'),
        ], $changed->version);
        $changed = $this->manager->saveVariation('multi', $left, 'Standard', $this->blocks('Left variation'), $changed->version, 'sidebar');
        $changed = $this->manager->saveVariation('multi', $right, 'Standard', $this->blocks('Right variation'), $changed->version, 'secondary');
        $published = $this->manager->publishSidebars('multi', $changed->version, [
            'page' => ['sidebar' => $left, 'secondary' => $right],
            'home' => ['sidebar' => 'none'],
        ]);

        self::assertSame('New left', $published->activeAreas['sidebar'][0]['settings']['title']);
        self::assertSame('New right', $published->activeAreas['secondary'][0]['settings']['title']);
        self::assertSame('Live footer', $published->activeAreas['footer'][0]['settings']['title']);
        self::assertSame('Private footer', $published->areasById['multi']['footer'][0]['settings']['title']);
        self::assertSame($live->activeSettings, $published->activeSettings);
        self::assertSame('#123456', $published->settingsById['multi']['accent']);
        self::assertSame(['sidebar' => $left, 'secondary' => $right], $published->activeSidebarAssignments['page']);
        self::assertSame(['sidebar' => 'none', 'secondary' => 'theme'], $published->activeSidebarAssignments['home']);
        $this->em->clear();
        self::assertEquals($published, $this->manager->state());

        $theme = $this->theme('multi');
        $selected = (new ThemeSidebarAssignments())->selections($theme, $published->activeSidebarAssignments, $published->activeVariations, 'page', true);
        self::assertSame('none', $selected['sidebar']['mode']);
        self::assertSame($right, $selected['secondary']['variationId']);
    }

    public function testVariationsStayWithTheirRegionAndCrossRegionAssignmentsAreRejected(): void
    {
        $left = str_repeat('a', 32);
        $right = str_repeat('b', 32);
        $draft = $this->manager->saveVariation('multi', $left, 'Left', [], 0, 'sidebar');
        $draft = $this->manager->saveVariation('multi', $right, 'Right', [], $draft->version, 'secondary');
        $renamed = $this->manager->saveVariation('multi', $right, 'Renamed right', $this->blocks('Still right'), $draft->version);
        self::assertSame('secondary', $renamed->variationsById['multi'][$right]['area']);
        $renamed = $this->manager->activate('multi', $renamed->version);

        foreach ([
            fn () => $this->manager->saveVariation('multi', $right, 'Move', [], $renamed->version, 'sidebar'),
            fn () => $this->manager->publishSidebars('multi', $renamed->version, ['page' => ['sidebar' => $right]]),
            fn () => $this->manager->saveSidebarAssignments('multi', ['page' => ['secondary' => $left]], $renamed->version),
            fn () => $this->manager->saveVariation('multi', str_repeat('c', 32), 'LEFT', [], $renamed->version, 'sidebar'),
        ] as $change) {
            try {
                $change();
                self::fail('Region ownership and names must remain valid.');
            } catch (ThemeInvalid) {
                self::assertEquals($renamed, $this->manager->state());
            }
        }
    }

    public function testRemovingOneRegionVariationKeepsTheOtherRegionsRulesAndLiveSnapshot(): void
    {
        $left = str_repeat('a', 32);
        $right = str_repeat('b', 32);
        $draft = $this->manager->saveVariation('multi', $left, 'Left', [], 0, 'sidebar');
        $draft = $this->manager->saveVariation('multi', $right, 'Right', [], $draft->version, 'secondary');
        $live = $this->manager->activate('multi', $draft->version);
        $live = $this->manager->publishSidebars('multi', $live->version, ['page' => ['sidebar' => $left, 'secondary' => $right]]);
        $removed = $this->manager->removeVariation('multi', $left, $live->version);
        self::assertSame(['sidebar' => 'theme', 'secondary' => $right], $removed->sidebarAssignmentsById['multi']['page']);
        self::assertSame(['sidebar' => $left, 'secondary' => $right], $removed->activeSidebarAssignments['page']);
        self::assertArrayHasKey($left, $removed->activeVariations);
        $published = $this->manager->publishSidebars('multi', $removed->version);
        self::assertSame(['sidebar' => 'theme', 'secondary' => $right], $published->activeSidebarAssignments['page']);
        self::assertArrayNotHasKey($left, $published->activeVariations);
        self::assertArrayHasKey($right, $published->activeVariations);
    }

    public function testRegionAliasesNormalizeVariationsWithoutMovingTheirBlocks(): void
    {
        $configuration = new ThemeSidebarConfiguration(new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([new AssignmentPublicationBlockType()])));
        $id = str_repeat('a', 32);
        $blocks = $this->blocks('Saved right sidebar');
        $resolved = $configuration->submit($this->theme('multi'), [
            $id => ['id' => $id, 'name' => 'Restored right', 'area' => 'oldSecondary', 'blocks' => $blocks],
        ]);
        self::assertSame('secondary', $resolved[$id]['area']);
        self::assertSame($blocks, $resolved[$id]['blocks']);
    }

    public function testPublishingARenamedSidebarRemovesItsOldMediaWithoutChangingUnrelatedAreaAliases(): void
    {
        $oldImage = str_repeat('a', 64).'.png';
        $newImage = str_repeat('b', 64).'.png';
        $footerImage = str_repeat('c', 64).'.png';
        $draftFooterImage = str_repeat('d', 64).'.png';
        // This is the persisted shape from before the theme renamed its regions.
        $legacy = new ThemeSettings();
        $legacy->activate('multi', ThemeDesign::defaults(), [
            'oldSecondary' => $this->blocks('Old right', $oldImage),
            'oldFooter' => $this->blocks('Live footer', $footerImage, '2'),
        ]);
        $legacy->saveAreas('multi', [
            'sidebar' => [],
            'secondary' => $this->blocks('Replacement right', $newImage),
            'footer' => $this->blocks('Private footer', $draftFooterImage, '2'),
        ]);
        $this->em->persist($legacy);
        $this->em->flush();
        $saved = $this->manager->saveSettings('multi', [], $this->manager->state()->version);
        self::assertTrue($this->media->isPublished($oldImage));
        self::assertFalse($this->media->isPublished($newImage));
        self::assertTrue($this->media->isPublished($footerImage));

        $published = $this->manager->publishSidebars('multi', $saved->version);
        self::assertArrayNotHasKey('oldSecondary', $published->activeAreas);
        self::assertSame('Replacement right', $published->activeAreas['secondary'][0]['settings']['title']);
        self::assertArrayHasKey('oldFooter', $published->activeAreas);
        self::assertArrayNotHasKey('footer', $published->activeAreas);
        self::assertSame('Live footer', $published->activeAreas['oldFooter'][0]['settings']['title']);
        self::assertFalse($this->media->isPublished($oldImage));
        self::assertTrue($this->media->isPublished($newImage));
        self::assertTrue($this->media->isPublished($footerImage));
        self::assertFalse($this->media->isPublished($draftFooterImage));
    }

    private function theme(string $id): Theme
    {
        $area = ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3, 'defaults' => [], 'aliases' => []];

        $policy = ['allowNone' => true, 'allowVariations' => true, 'contexts' => ['page', 'post', 'archive', 'home']];
        if ('multi' === $id) {
            return new Theme($id, 'Two sidebars', '1.0.0', '', '', true, 'test', '', [], [], ThemeDesign::defaults(), null, [
                'sidebar' => $area, 'secondary' => [...$area, 'label' => 'Right sidebar', 'aliases' => ['oldSecondary']],
                'footer' => [...$area, 'label' => 'Footer', 'aliases' => ['oldFooter']],
            ], sidebars: ['sidebar' => $policy, 'secondary' => $policy]);
        }

        return new Theme($id, ucfirst($id), '1.0.0', '', '', true, 'test', '', [], [], ThemeDesign::defaults(), null, ['sidebar' => $area, 'footer' => [...$area, 'label' => 'Footer']],
            ['sidebar' => $policy]);
    }

    private function blocks(string $title, string $image = '', string $block = '1'): array
    {
        return [['id' => str_repeat($block, 32), 'type' => 'test.widget', 'settings' => ['title' => $title, 'image' => $image]]];
    }
}

final class AssignmentPublicationBlockType implements SidebarBlockType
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
        return ['title' => $settings['title'] ?? '', 'image' => $settings['image'] ?? ''];
    }

    public function imageIds(array $settings): array
    {
        return '' === ($settings['image'] ?? '') ? [] : [$settings['image']];
    }
}
