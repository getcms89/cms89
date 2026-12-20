<?php

declare(strict_types=1);

namespace App\Tests\Themes\Application;

use Cms89\Cms\Site\Contracts\Event\SiteLanguageChanged;
use Cms89\Cms\Site\Contracts\SiteIdentityProvider;
use Cms89\Cms\Themes\Application\ManageThemes;
use Cms89\Cms\Themes\Application\RegisteredSidebarBlockTypes;
use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemePackages;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Application\ThemeTemplateValidator;
use Cms89\Cms\Themes\Contracts\SidebarBlockType;
use Cms89\Cms\Themes\Contracts\SidebarLanguageDefaults;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Cms89\Cms\Themes\Contracts\ThemeConflict;
use Cms89\Cms\Themes\Contracts\ThemeDesign;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Cms89\Cms\Themes\Infrastructure\Media\ThemeAreaMediaUsageProvider;
use Cms89\Cms\Themes\Infrastructure\Persistence\DoctrineThemeSettingsRepository;
use Cms89\Cms\Themes\Infrastructure\Rendering\ThemeContext;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Psr\Log\NullLogger;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;
use Symfony\Component\Security\Core\Authorization\AuthorizationCheckerInterface;

final class ThemeAreasTest extends KernelTestCase
{
    private EntityManager $em;
    private ThemeAreaConfiguration $configuration;
    private ThemeCatalog $catalog;
    private ManageThemes $manager;

    protected function setUp(): void
    {
        $config = ORMSetup::createConfig(true);
        $config->setUseSchemaEditorApi(true);
        $config->enableNativeLazyObjects(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([dirname(__DIR__, 3).'/packages/cms/src/Themes/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Themes\Domain']));
        $this->em = new EntityManager(DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]), $config);
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $this->configuration = new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([new AreaTestBlockType()]));
        $this->catalog = $this->createStub(ThemeCatalog::class);
        $this->catalog->method('get')->willReturnCallback(fn (string $id): Theme => $this->theme($id));
        $this->manager = new ManageThemes(new DoctrineThemeSettingsRepository($this->em, $this->configuration), $this->catalog, $this->createStub(ThemePackages::class), $this->createStub(ThemeTemplateValidator::class), new LockFactory(new InMemoryStore()), $this->configuration);
    }

    protected function tearDown(): void
    {
        $this->em->close();
        $this->em->getConnection()->close();
        parent::tearDown();
    }

    public function testDefaultsExplicitEmptyAndRemovedModuleBlocksResolvePredictably(): void
    {
        $theme = $this->theme();
        $defaults = $this->configuration->normalizeDefaults($theme);
        self::assertSame('About this site', $defaults['sidebar'][0]['settings']['title']);
        self::assertSame(['sidebar' => []], $this->configuration->resolve($theme, ['sidebar' => []]));
        $obsolete = $this->placement('2', ['title' => 'Obsolete']);
        $obsolete['type'] = 'removed.widget';
        $valid = $this->placement('3', ['title' => '  Kept  ']);
        $resolved = $this->configuration->resolve($theme, ['sidebar' => [$obsolete, ['bad' => true], $valid]]);
        self::assertCount(1, $resolved['sidebar']);
        self::assertSame('Kept', $resolved['sidebar'][0]['settings']['title']);
        self::assertSame([], $this->configuration->resolve($theme, ['sidebar' => [$obsolete]])['sidebar']);
    }

    public function testThemeTextNobodyRewroteFollowsTheSiteLanguageAndWrittenTextStays(): void
    {
        $language = 'fr';
        $site = $this->createStub(SiteIdentityProvider::class);
        $site->method('language')->willReturnCallback(static function () use (&$language): string {
            return $language;
        });
        $configuration = new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([new AreaTestBlockType()]), $site);
        $theme = $this->theme(areas: [
            'sidebar' => ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3, 'defaults' => [
                $this->placement('1', ['title' => 'About this site', 'lines' => ['Good stories', 'Come by']]),
                $this->placement('2', ['title' => 'Elsewhere']),
            ]],
        ], translations: [
            'fr' => ['About this site' => 'À propos du site', 'Good stories' => 'De belles histoires', 'Come by' => 'Passez nous voir', 'Elsewhere' => str_repeat('Ailleurs ', 10)],
        ]);
        $title = static fn (array $areas, int $index = 0): string => $areas['sidebar'][$index]['settings']['title'];

        // An area nobody saved shows the theme's ready-made blocks in the site's language.
        $defaults = $configuration->resolve($theme);
        self::assertSame('À propos du site', $title($defaults));
        self::assertSame(['De belles histoires', 'Passez nous voir'], $defaults['sidebar'][0]['settings']['lines']);
        self::assertSame('Elsewhere', $title($defaults, 1), 'A translation too long for the block keeps the theme text.');
        self::assertSame('About this site', $title($this->configuration->resolve($theme)), 'Without a site, theme text stays in English.');

        // Saved text shows as saved, even when it is the theme's wording in another language.
        $language = 'en';
        self::assertSame('À propos du site', $title($configuration->resolve($theme, ['sidebar' => [$this->placement('1', ['title' => 'À propos du site'])]])));

        // When the site switches language, the theme's text moves with it wherever it now sits; written text stays.
        $saved = $configuration->submit($theme, ['sidebar' => [
            $this->placement('1', ['title' => 'About this site', 'lines' => ['A line of mine', 'Good stories']]),
            $this->placement('3', ['title' => 'About this site']),
        ]]);
        $french = $configuration->switchLanguage($theme, $saved, 'en', 'fr');
        self::assertSame('À propos du site', $title($french));
        self::assertSame(['A line of mine', 'De belles histoires'], $french['sidebar'][0]['settings']['lines']);
        self::assertSame('About this site', $title($french, 1), 'Only blocks that came from the theme follow the language.');
        self::assertSame($saved, $configuration->switchLanguage($theme, $french, 'fr', 'en'));
        $mine = ['sidebar' => [$this->placement('1', ['title' => 'Qui sommes-nous'])]];
        self::assertSame($mine, $configuration->switchLanguage($theme, $mine, 'en', 'fr'), 'Rewritten text stays as written.');
        $variation = ['id' => str_repeat('a', 32), 'name' => 'Articles', 'area' => 'sidebar', 'blocks' => [$this->placement('1', ['title' => 'About this site'])]];
        self::assertSame('À propos du site', $title(['sidebar' => (new ThemeSidebarConfiguration($configuration))->switchLanguage($theme, [$variation['id'] => $variation], 'en', 'fr')[$variation['id']]['blocks']]), 'Sidebar variations copy the theme blocks and their language.');
    }

    public function testABlockTypesOwnReadyMadeTextFollowsTheSiteLanguageInAnyBlockOfThatType(): void
    {
        $configuration = new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([new AreaTestBlockType(), new AreaLanguageTestBlockType()]));
        $latest = static fn (string $digit, string $title): array => ['id' => str_repeat($digit, 32), 'type' => 'test.latest', 'settings' => ['title' => $title]];
        $theme = $this->theme(areas: [
            'sidebar' => ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget', 'test.latest'], 'maxBlocks' => 4, 'defaults' => [$latest('1', 'Latest')]],
        ], translations: ['fr' => ['Latest' => 'Les plus récents']]);
        $saved = ['sidebar' => [$latest('1', 'Latest'), $latest('2', 'Latest'), $latest('3', 'My latest'), $this->placement('4', ['title' => 'Latest'])]];

        $french = $configuration->switchLanguage($theme, $saved, 'en', 'fr');
        self::assertSame(
            ['Les plus récents', 'Derniers', 'My latest', 'Latest'],
            array_column(array_column($french['sidebar'], 'settings'), 'title'),
            'The theme wording wins in its own blocks, an added block follows its type, and written text or another type stays.',
        );
        self::assertSame($saved, $configuration->switchLanguage($theme, $french, 'fr', 'en'));
    }

    public function testSwitchingTheSiteLanguageRewritesSavedThemeTextInDraftsVariationsAndTheLiveSidebar(): void
    {
        $catalog = $this->createStub(ThemeCatalog::class);
        $catalog->method('get')->willReturn($this->theme(translations: ['fr' => ['About this site' => 'À propos du site']]));
        $manager = new ManageThemes(new DoctrineThemeSettingsRepository($this->em, $this->configuration), $catalog, $this->createStub(ThemePackages::class), $this->createStub(ThemeTemplateValidator::class), new LockFactory(new InMemoryStore()), $this->configuration);
        $live = $manager->activate('evergreen', 0);
        $draft = $manager->saveAreas('evergreen', ['sidebar' => [$this->placement('1', ['title' => 'About this site']), $this->placement('2', ['title' => 'Mine'])]], $live->version);
        $variation = str_repeat('a', 32);
        $saved = $manager->saveVariation('evergreen', $variation, 'Articles', [$this->placement('1', ['title' => 'About this site'])], $draft->version, 'sidebar');
        self::assertSame('About this site', $saved->activeAreas['sidebar'][0]['settings']['title']);

        $manager->followSiteLanguage(new SiteLanguageChanged('en', 'fr'));
        $state = $manager->state();
        self::assertSame($saved->version + 1, $state->version);
        self::assertSame('À propos du site', $state->activeAreas['sidebar'][0]['settings']['title']);
        self::assertSame(['À propos du site', 'Mine'], array_column(array_column($state->areasById['evergreen']['sidebar'], 'settings'), 'title'));
        self::assertSame('À propos du site', $state->variationsById['evergreen'][$variation]['blocks'][0]['settings']['title']);

        $manager->followSiteLanguage(new SiteLanguageChanged('fr', 'en'));
        self::assertSame('About this site', $manager->state()->activeAreas['sidebar'][0]['settings']['title']);
        $manager->followSiteLanguage(new SiteLanguageChanged('fr', 'en'));
        self::assertSame($state->version + 1, $manager->state()->version, 'Nothing left to rewrite saves nothing.');
    }

    public function testStrictSubmissionsRejectUnknownAreasTypesDuplicateIdsLimitsAndSettings(): void
    {
        $valid = $this->placement('2');
        foreach ([
            ['footer' => []],
            ['sidebar' => [['id' => str_repeat('2', 32), 'type' => 'other.widget', 'settings' => []]]],
            ['sidebar' => [$valid, $valid]],
            ['sidebar' => [$valid, $this->placement('3'), $this->placement('4'), $this->placement('5')]],
            ['sidebar' => [$this->placement('2', ['title' => 123])]],
            ['sidebar' => [$this->placement('2', ['title' => str_repeat('a', 500_001)])]],
        ] as $submitted) {
            try {
                $this->configuration->submit($this->theme(), $submitted);
                self::fail('An invalid sidebar configuration must be rejected.');
            } catch (ThemeInvalid) {
                self::assertSame(0, $this->manager->state()->version);
            }
        }
        self::assertSame(['sidebar' => []], $this->configuration->submit($this->theme(), ['sidebar' => []]));
    }

    public function testDraftLiveSnapshotsThemeSwitchingAndMediaReferencesStayIndependent(): void
    {
        $a = str_repeat('a', 64).'.png';
        $b = str_repeat('b', 64).'.png';
        $saved = $this->manager->saveAreas('evergreen', ['sidebar' => [$this->placement('2', ['image' => $a]), $this->placement('3', ['title' => 'Second'])]], 0);
        self::assertSame([], $saved->activeAreas);
        $live = $this->manager->activate('evergreen', $saved->version);
        $draft = $this->manager->saveAreas('evergreen', ['sidebar' => [$this->placement('4', ['image' => $b])]], $live->version);
        self::assertSame($a, $draft->activeAreas['sidebar'][0]['settings']['image']);
        self::assertSame($b, $draft->areasById['evergreen']['sidebar'][0]['settings']['image']);
        self::assertSame([
            ['asset_id' => $a, 'draft' => 0, 'published' => 1],
            ['asset_id' => $b, 'draft' => 1, 'published' => 0],
        ], $this->em->getConnection()->fetchAllAssociative('SELECT asset_id, draft, published FROM theme_area_media_references ORDER BY asset_id'));
        $design = $this->manager->saveSettings('evergreen', ['accent' => '#112233'], $draft->version);
        self::assertSame($draft->areasById, $design->areasById);
        self::assertSame($draft->activeAreas, $design->activeAreas);
        $other = $this->manager->activate('mosaic', $design->version);
        self::assertSame($draft->areasById['evergreen'], $other->areasById['evergreen']);
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM theme_area_media_references WHERE published = 1'));
        $restored = $this->manager->activate('evergreen', $other->version);
        self::assertSame($b, $restored->activeAreas['sidebar'][0]['settings']['image']);
        self::assertSame(1, (int) $this->em->getConnection()->fetchOne('SELECT published FROM theme_area_media_references WHERE asset_id = ?', [$b]));
        $empty = $this->manager->saveAreas('evergreen', ['sidebar' => []], $restored->version);
        $applied = $this->manager->activate('evergreen', $empty->version);
        self::assertSame(['sidebar' => []], $applied->activeAreas);
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM theme_area_media_references'));
        $this->em->clear();
        self::assertEquals($applied, $this->manager->state());
        $this->expectException(ThemeConflict::class);
        $this->manager->saveAreas('evergreen', ['sidebar' => [$this->placement('7')]], $restored->version);
    }

    public function testAdminPreviewUsesDraftAreasWhileVisitorsUsePublishedAreas(): void
    {
        $saved = $this->manager->saveAreas('evergreen', ['sidebar' => [$this->placement('2', ['title' => 'Published'])]], 0);
        $live = $this->manager->activate('evergreen', $saved->version);
        $this->manager->saveAreas('evergreen', ['sidebar' => [$this->placement('3', ['title' => 'Draft'])]], $live->version);
        $requests = new RequestStack();
        $authorization = $this->createStub(AuthorizationCheckerInterface::class);
        $authorization->method('isGranted')->willReturn(true);
        $context = new ThemeContext($this->catalog, $this->manager, $requests, $authorization, new NullLogger(), $this->configuration);
        $requests->push(Request::create('/'));
        self::assertSame('Published', $context->get()->areas['sidebar'][0]['settings']['title']);
        $requests->pop();
        $requests->push(Request::create('/?theme_preview=evergreen'));
        self::assertTrue($context->get()->preview);
        self::assertSame('Draft', $context->get()->areas['sidebar'][0]['settings']['title']);
    }

    public function testMediaUsageQueriesIncludeDraftsButOnlyAppliedImagesArePublic(): void
    {
        $a = str_repeat('a', 64).'.png';
        $b = str_repeat('b', 64).'.png';
        $saved = $this->manager->saveAreas('evergreen', ['sidebar' => [$this->placement('2', ['image' => $a])]], 0);
        $active = $this->manager->activate('evergreen', $saved->version);
        $this->manager->saveAreas('mosaic', ['sidebar' => [$this->placement('3', ['image' => $b])]], $active->version);
        $usage = new ThemeAreaMediaUsageProvider($this->em->getConnection(), $this->catalog);
        self::assertCount(2, $usage->all());
        self::assertSame([], $usage->forAssets([]));
        self::assertSame([], $usage->forAssets(['absent.png']));
        self::assertSame([], $usage->forContent('post', 'evergreen'));
        self::assertSame([], $usage->forContent('theme', 'missing'));
        $uses = $usage->forAssets([$a]);
        self::assertCount(1, $uses);
        self::assertSame('theme', $uses[0]->type);
        self::assertSame('evergreen', $uses[0]->id);
        self::assertSame('Evergreen', $uses[0]->title);
        self::assertTrue($uses[0]->draft);
        self::assertTrue($uses[0]->published);
        self::assertSame($b, $usage->forContent('theme', 'mosaic')[0]->assetId);
        self::assertFalse($usage->forContent('theme', 'mosaic')[0]->published);
        self::assertTrue($usage->isPublished($a));
        self::assertFalse($usage->isPublished($b));
        self::assertFalse($usage->isPublished('absent.png'));
    }

    public static function invalidAreaDefinitions(): iterable
    {
        $placement = ['id' => str_repeat('1', 32), 'type' => 'test.widget', 'settings' => []];
        $area = ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3, 'defaults' => [$placement]];
        yield 'block limit above the maximum' => [['sidebar' => [...$area, 'maxBlocks' => 11]]];
        yield 'duplicate allowed block type' => [['sidebar' => [...$area, 'allowedBlocks' => ['test.widget', 'test.widget']]]];
        yield 'duplicate default placement across areas' => [['sidebar' => $area, 'footer' => $area]];
        yield 'duplicate default placement within one area' => [['sidebar' => [...$area, 'defaults' => [$placement, $placement]]]];
    }

    #[DataProvider('invalidAreaDefinitions')]
    public function testManifestAreasRejectDuplicateDefaultIdsAndInvalidDefinitions(array $definitions): void
    {
        $this->expectException(ThemeInvalid::class);
        ThemeAreaConfiguration::definitions($definitions);
    }

    public function testRenamedAreasRetainLegacyBlocksAndExplicitEmptyWithoutReplacingCanonicalValues(): void
    {
        $area = [...$this->theme()->areas['sidebar'], 'aliases' => ['oldSidebar', 'olderSidebar']];
        $theme = $this->theme(areas: ['mainSidebar' => $area]);
        $placement = $this->placement('2', ['title' => 'Saved arrangement']);
        $expected = ['mainSidebar' => [['id' => $placement['id'], 'type' => 'test.widget', 'settings' => ['title' => 'Saved arrangement', 'image' => '']]]];
        self::assertSame($expected, $this->configuration->resolve($theme, ['oldSidebar' => [$placement]]));
        self::assertSame($expected, $this->configuration->submit($theme, ['olderSidebar' => [$placement]]));
        self::assertSame(['mainSidebar' => []], $this->configuration->resolve($theme, ['oldSidebar' => []]));
        self::assertSame(['mainSidebar' => []], $this->configuration->resolve($theme, ['mainSidebar' => [], 'oldSidebar' => [$placement]]));
        self::assertSame(['mainSidebar' => []], $this->configuration->submit($theme, ['mainSidebar' => [], 'oldSidebar' => [$placement]]));
        self::assertSame(['mainSidebar' => []], $this->configuration->resolve($theme, ['oldSidebar' => [], 'olderSidebar' => [$placement]]));
        self::assertSame('About this site', $this->configuration->normalizeDefaults($theme)['mainSidebar'][0]['settings']['title']);
    }

    public function testAreaRenameKeepsDraftLiveSnapshotsAndMediaVisibilityUntilApplied(): void
    {
        $currentTheme = $this->theme();
        $catalog = $this->createStub(ThemeCatalog::class);
        $catalog->method('get')->willReturnCallback(static function () use (&$currentTheme): Theme { return $currentTheme; });
        $manager = new ManageThemes(new DoctrineThemeSettingsRepository($this->em, $this->configuration), $catalog, $this->createStub(ThemePackages::class), $this->createStub(ThemeTemplateValidator::class), new LockFactory(new InMemoryStore()), $this->configuration);
        $image = str_repeat('a', 64).'.png';
        $saved = $manager->saveAreas('evergreen', ['sidebar' => [$this->placement('2', ['title' => 'Published', 'image' => $image])]], 0);
        $live = $manager->activate('evergreen', $saved->version);
        $before = $manager->saveAreas('evergreen', ['sidebar' => []], $live->version);
        $currentTheme = $this->theme(areas: ['mainSidebar' => [...$currentTheme->areas['sidebar'], 'aliases' => ['sidebar']]]);

        $requests = new RequestStack();
        $authorization = $this->createStub(AuthorizationCheckerInterface::class);
        $authorization->method('isGranted')->willReturn(true);
        $context = new ThemeContext($catalog, $manager, $requests, $authorization, new NullLogger(), $this->configuration);
        $requests->push(Request::create('/'));
        self::assertSame('Published', $context->get()->areas['mainSidebar'][0]['settings']['title']);
        $requests->pop();
        $requests->push(Request::create('/?theme_preview=evergreen'));
        self::assertSame(['mainSidebar' => []], $context->get()->areas);
        self::assertEquals($before, $manager->state(), 'Resolving a rename must not rewrite either snapshot.');
        $usage = new ThemeAreaMediaUsageProvider($this->em->getConnection(), $catalog);
        self::assertTrue($usage->isPublished($image));

        $applied = $manager->activate('evergreen', $before->version);
        self::assertSame(['mainSidebar' => []], $applied->activeAreas);
        self::assertFalse($usage->isPublished($image));
        $updated = $manager->saveAreas('evergreen', ['mainSidebar' => [$this->placement('3', ['title' => 'New'])]], $applied->version);
        self::assertArrayNotHasKey('sidebar', $updated->areasById['evergreen']);
        self::assertSame('New', $updated->areasById['evergreen']['mainSidebar'][0]['settings']['title']);
        self::assertSame(['mainSidebar' => []], $updated->activeAreas);
    }

    public function testLegacyAliasPatchesOverridePreviousCanonicalValuesAndPreserveOtherAreas(): void
    {
        $area = $this->theme()->areas['sidebar'];
        $theme = $this->theme(areas: [
            'mainSidebar' => [...$area, 'aliases' => ['postSidebar']],
            'footer' => [...$area, 'defaults' => [$this->placement('8')]],
        ]);
        $catalog = $this->createStub(ThemeCatalog::class);
        $catalog->method('get')->willReturn($theme);
        $manager = new ManageThemes(new DoctrineThemeSettingsRepository($this->em, $this->configuration), $catalog, $this->createStub(ThemePackages::class), $this->createStub(ThemeTemplateValidator::class), new LockFactory(new InMemoryStore()), $this->configuration);
        $saved = $manager->saveAreas('evergreen', [
            'mainSidebar' => [$this->placement('2', ['title' => 'Original'])],
            'footer' => [$this->placement('3', ['title' => 'Keep footer'])],
        ], 0);
        $live = $manager->activate('evergreen', $saved->version);
        $empty = $manager->saveAreas('evergreen', ['postSidebar' => []], $live->version);
        self::assertSame([], $empty->areasById['evergreen']['mainSidebar']);
        self::assertArrayNotHasKey('postSidebar', $empty->areasById['evergreen']);
        self::assertSame($saved->areasById['evergreen']['footer'], $empty->areasById['evergreen']['footer']);
        self::assertSame($live->activeAreas, $empty->activeAreas);
        $changed = $manager->saveAreas('evergreen', ['postSidebar' => [$this->placement('4', ['title' => 'Alias update'])]], $empty->version);
        self::assertSame('Alias update', $changed->areasById['evergreen']['mainSidebar'][0]['settings']['title']);
        self::assertSame($saved->areasById['evergreen']['footer'], $changed->areasById['evergreen']['footer']);
        $canonical = $manager->saveAreas('evergreen', [
            'mainSidebar' => [],
            'postSidebar' => [$this->placement('5', ['title' => 'Ignored alias'])],
        ], $changed->version);
        self::assertSame([], $canonical->areasById['evergreen']['mainSidebar']);
        self::assertSame($saved->areasById['evergreen']['footer'], $canonical->areasById['evergreen']['footer']);
        try {
            $manager->saveAreas('evergreen', ['undeclared' => []], $canonical->version);
            self::fail('Undeclared area patches must not be saved.');
        } catch (ThemeInvalid $error) {
            self::assertStringContainsString('does not declare', $error->getMessage());
            self::assertEquals($canonical, $manager->state());
        }
    }

    public function testAliasesCannotBeAmbiguousOrOverlapCurrentAreaNames(): void
    {
        $area = [...$this->theme()->areas['sidebar'], 'defaults' => []];
        foreach ([
            ['mainSidebar' => [...$area, 'aliases' => 'oldSidebar']],
            ['mainSidebar' => [...$area, 'aliases' => null]],
            ['mainSidebar' => [...$area, 'aliases' => ['name' => 'oldSidebar']]],
            ['mainSidebar' => [...$area, 'aliases' => array_map(static fn (int $n): string => 'old'.$n, range(1, 9))]],
            ['mainSidebar' => [...$area, 'aliases' => ['../sidebar']]],
            ['mainSidebar' => [...$area, 'aliases' => [1]]],
            ['mainSidebar' => [...$area, 'aliases' => ['mainSidebar']]],
            ['mainSidebar' => [...$area, 'aliases' => ['oldSidebar', 'oldSidebar']]],
            ['mainSidebar' => [...$area, 'aliases' => ['oldSidebar']], 'footer' => [...$area, 'aliases' => ['oldSidebar']]],
            ['mainSidebar' => [...$area, 'aliases' => ['footer']], 'footer' => $area],
            ['mainSidebar' => [...$area, 'aliases' => ['footer']], 'footer' => [...$area, 'aliases' => ['mainSidebar']]],
        ] as $definitions) {
            try {
                ThemeAreaConfiguration::definitions($definitions);
                self::fail('Ambiguous area aliases must be rejected.');
            } catch (ThemeInvalid $error) {
                self::assertStringContainsString('area', $error->getMessage());
            }
        }
    }

    private function theme(string $id = 'evergreen', ?array $areas = null, array $translations = []): Theme
    {
        return new Theme($id, ucfirst($id), '1.0.0', '', '', true, 'test', '', [], [], ThemeDesign::defaults(), null, $areas ?? [
            'sidebar' => ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3, 'defaults' => [$this->placement('1', ['title' => 'About this site'])]],
        ], [] === $translations ? null : ['area' => 'sidebar', 'allowNone' => true, 'allowVariations' => true], translations: $translations);
    }

    private function placement(string $digit, array $settings = []): array
    {
        return ['id' => str_repeat($digit, 32), 'type' => 'test.widget', 'settings' => $settings];
    }
}

final class AreaLanguageTestBlockType implements SidebarBlockType, SidebarLanguageDefaults
{
    public function name(): string
    {
        return 'test.latest';
    }

    public function label(): string
    {
        return 'Latest';
    }

    public function fields(): array
    {
        return ['title' => ['type' => 'text', 'label' => 'Title']];
    }

    public function defaults(): array
    {
        return $this->defaultsIn('en');
    }

    public function defaultsIn(string $language): array
    {
        return ['title' => 'fr' === $language ? 'Derniers' : 'Latest'];
    }

    public function normalize(array $settings): array
    {
        if ([] !== array_diff(array_keys($settings), ['title']) || !is_string($settings['title'] ?? '')) {
            throw new ThemeInvalid('Invalid test block settings.');
        }

        return ['title' => trim($settings['title'] ?? $this->defaults()['title'])];
    }

    public function imageIds(array $settings): array
    {
        return [];
    }
}

final class AreaTestBlockType implements SidebarBlockType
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
        return ['title' => ['type' => 'text', 'label' => 'Title']];
    }

    public function defaults(): array
    {
        return ['title' => '', 'image' => ''];
    }

    public function normalize(array $settings): array
    {
        if ([] !== array_diff(array_keys($settings), ['title', 'image', 'lines']) || !is_string($settings['title'] ?? '') || !is_string($settings['image'] ?? '')
            || mb_strlen(trim($settings['title'] ?? '')) > 80 || !array_is_list($settings['lines'] ?? []) || [] !== array_filter($settings['lines'] ?? [], static fn (mixed $line): bool => !is_string($line))) {
            throw new ThemeInvalid('Invalid test block settings.');
        }

        return ['title' => trim($settings['title'] ?? ''), 'image' => $settings['image'] ?? ''] + (isset($settings['lines']) ? ['lines' => $settings['lines']] : []);
    }

    public function imageIds(array $settings): array
    {
        return '' === ($settings['image'] ?? '') ? [] : [$settings['image']];
    }
}
