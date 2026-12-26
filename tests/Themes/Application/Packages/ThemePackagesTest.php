<?php

declare(strict_types=1);

namespace App\Tests\Themes\Application\Packages;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Themes\Application\ManageThemes;
use Cms89\Cms\Themes\Application\RegisteredSidebarBlockTypes;
use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeSidebarAssignments;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Application\ThemeTemplateValidator;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeConflict;
use Cms89\Cms\Themes\Contracts\ThemeDesign;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Cms89\Cms\Themes\Contracts\ThemeMissing;
use Cms89\Cms\Themes\Domain\ThemeSettings;
use Cms89\Cms\Themes\Infrastructure\Backups\ThemeBackupFiles;
use Cms89\Cms\Themes\Infrastructure\Packages\DirectoryThemeCatalog;
use Cms89\Cms\Themes\Infrastructure\Packages\ThemeDirectories;
use Cms89\Cms\Themes\Infrastructure\Packages\ThemeManifest;
use Cms89\Cms\Themes\Infrastructure\Packages\ZipThemePackages;
use Cms89\Cms\Themes\Infrastructure\Persistence\DoctrineRemovedThemes;
use Cms89\Cms\Themes\Infrastructure\Persistence\DoctrineThemeSettingsRepository;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;

final class ThemePackagesTest extends KernelTestCase
{
    private string $directory;
    private ThemeDirectories $paths;
    private Filesystem $files;
    private EntityManager $em;
    private DirectoryThemeCatalog $catalog;
    private ZipThemePackages $packages;
    private ManageThemes $manager;
    private ThemeAreaConfiguration $areas;
    private ThemeSidebarConfiguration $sidebars;
    private LockFactory $locks;
    private ThemeTemplateValidator $validator;

    protected function setUp(): void
    {
        $this->directory = sys_get_temp_dir().'/cms89-theme-test-'.bin2hex(random_bytes(8));
        $this->files = new Filesystem();
        $this->paths = new ThemeDirectories($this->directory.'/bundled', $this->directory.'/installed', $this->directory.'/public/themes');
        $this->files->mkdir([$this->paths->bundled, $this->paths->installed]);
        foreach (['evergreen', 'mosaic'] as $id) {
            foreach ($this->package($id) as $name => $content) {
                $this->files->dumpFile($this->paths->bundled.'/'.$id.'/'.$name, $content);
            }
        }
        $this->em = $this->entityManager();
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $this->catalog = new DirectoryThemeCatalog($this->paths, new ThemeManifest());
        $this->validator = new class implements ThemeTemplateValidator {
            public function validate(Theme $theme): void
            {
                foreach ($theme->templates as $path) {
                    if (str_contains(file_get_contents($theme->directory.'/'.$path), 'forbidden_function')) {
                        throw new ThemeInvalid('Unsupported template capability.');
                    }
                }
            }
        };
        $this->packages = new ZipThemePackages($this->paths, new ThemeManifest(), $this->catalog, $this->validator, $this->files);
        $this->locks = new LockFactory(new InMemoryStore());
        $this->areas = new ThemeAreaConfiguration(new RegisteredSidebarBlockTypes([]));
        $this->sidebars = new ThemeSidebarConfiguration($this->areas);
        $this->manager = $this->manager($this->em);
    }

    protected function tearDown(): void
    {
        if (isset($this->em)) {
            $this->em->close();
            $this->em->getConnection()->close();
        }
        if (isset($this->directory)) {
            $this->files->remove($this->directory);
        }
        parent::tearDown();
    }

    public function testBundledThemesAndDefaultStateAreAvailableWithoutWritingSettings(): void
    {
        self::assertCount(2, $this->catalog->installed());
        self::assertTrue($this->catalog->get('evergreen')->bundled);
        $state = $this->manager->state();
        self::assertSame('evergreen', $state->activeId);
        self::assertSame(0, $state->version);
        self::assertSame([], $state->settingsById);
        self::assertSame([], $state->activeSettings);
        self::assertSame(0, (int) $this->em->getConnection()->fetchOne('SELECT COUNT(*) FROM theme_settings'));
    }

    public function testRootOrWrappedZipInstallsImmutableThemeWithReproducibleFingerprint(): void
    {
        foreach (['root-theme' => '', 'wrapped-theme' => 'downloaded-theme/'] as $id => $prefix) {
            $theme = $this->manager->install($this->zip($this->package($id), $prefix));
            self::assertSame($id, $theme->id);
            self::assertFalse($theme->bundled);
            self::assertSame($this->paths->installed.'/'.$id.'/1.0.0', $theme->directory);
            self::assertSame(['assets/theme.css'], $theme->styles);
            self::assertSame(['page' => 'templates/page.html.twig'], $theme->templates);
            self::assertSame(ThemeDesign::defaults(), $theme->defaults);
            self::assertSame($theme->fingerprint, (new DirectoryThemeCatalog($this->paths, new ThemeManifest()))->get($id)->fingerprint);
            self::assertFileExists($theme->directory.'/assets/theme.css');
        }
        self::assertCount(4, $this->catalog->installed());
        self::assertSame([], glob($this->paths->installed.'/.staging-*'));
        self::assertSame(0, $this->manager->state()->version, 'Installing does not activate or change live design.');
    }

    public function testInstalledThemeCanDeclareIndependentSidebarRegionsWithOneLegacyProjection(): void
    {
        $files = $this->package('two-sidebars');
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $area = ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3];
        $manifest['areas'] = ['left' => [...$area, 'label' => 'Navigation'], 'right' => [...$area, 'label' => 'Related content']];
        $manifest['sidebars'] = [
            'left' => ['allowNone' => true, 'allowVariations' => true, 'contexts' => ['page', 'post']],
            'right' => ['allowNone' => false, 'allowVariations' => false, 'contexts' => ['post']],
        ];
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $theme = $this->manager->install($this->zip($files));

        self::assertSame(['left', 'right'], array_keys($theme->sidebars));
        self::assertSame(['page', 'post'], $theme->sidebars['left']['contexts']);
        self::assertSame(['post'], $theme->sidebars['right']['contexts']);
        self::assertFalse($theme->sidebars['right']['allowNone']);
        self::assertFalse($theme->sidebars['right']['allowVariations']);
        self::assertSame('Related content', $theme->areas['right']['label']);
        self::assertSame(0, $this->manager->state()->version);
    }

    public function testArchiveReportsTheRequiredThemeVersionBeforeParsingAnOldManifest(): void
    {
        $path = $this->directory.'/archive/theme.json';
        $this->files->dumpFile($path, '{"id":"mosaic","version":"0.9.0","pageSidebar":{}}');
        $backups = new ThemeBackupFiles($this->catalog, $this->paths, new ThemeManifest(), $this->validator);

        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('The archive requires mosaic 0.9.0. This site has 1.0.0.');
        $backups->targets(['themes/mosaic/0.9.0/theme.json' => $path], ['theme_settings' => []]);
    }

    public function testLegacySidebarManifestIsRejectedBeforeInstallation(): void
    {
        $files = $this->package('legacy-sidebar');
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $manifest['areas'] = ['sidebar' => ['label' => 'Sidebar', 'allowedBlocks' => ['test.widget'], 'maxBlocks' => 3]];
        $policy = ['allowNone' => true, 'allowVariations' => true];
        $manifest['pageSidebar'] = ['area' => 'sidebar', ...$policy];
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        try {
            $this->manager->install($this->zip($files));
            self::fail('A legacy sidebar manifest must not be installed.');
        } catch (ThemeInvalid $error) {
            self::assertStringContainsString('unsupported theme API or manifest field', $error->getMessage());
            self::assertDirectoryDoesNotExist($this->paths->installed.'/legacy-sidebar');
            self::assertSame([], glob($this->paths->installed.'/.staging-*'));
        }
    }

    public function testInstalledAreaAliasesAreValidatedAndRetained(): void
    {
        $files = $this->package('renamed-areas');
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $manifest['areas'] = ['mainSidebar' => [
            'label' => 'Main sidebar', 'aliases' => ['postSidebar'],
            'allowedBlocks' => ['test.widget'], 'maxBlocks' => 6,
        ]];
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $theme = $this->manager->install($this->zip($files));
        self::assertSame(['postSidebar'], $theme->areas['mainSidebar']['aliases']);
        self::assertSame([], $theme->areas['mainSidebar']['defaults']);

        $manifest['id'] = 'ambiguous-areas';
        $manifest['areas']['mainSidebar']['aliases'] = ['mainSidebar'];
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $this->expectException(ThemeInvalid::class);
        $this->manager->install($this->zip($files));
    }

    public function testCatalogPublishesOnlyStaticAssetsUnderTheCurrentFingerprint(): void
    {
        $theme = $this->manager->install($this->zip($this->package('static-theme') + [
            'assets/fonts/title.woff2' => 'wOF2test',
            'assets/unsafe.php.css' => 'body{}',
        ]));
        $base = $this->directory.'/public/themes/static-theme/';
        $root = $base.$theme->fingerprint;
        self::assertSame('wOF2test', file_get_contents($root.'/assets/fonts/title.woff2'));
        self::assertFileExists($root.'/assets/theme.css');
        self::assertFileDoesNotExist($root.'/assets/unsafe.php.css');
        self::assertFileDoesNotExist($root.'/theme.json');
        self::assertDirectoryDoesNotExist($root.'/templates');

        $unmanaged = $base.str_repeat('a', 24).'/assets/custom.css';
        $this->files->dumpFile($unmanaged, 'keep');
        $next = $this->manager->install($this->zip($this->version('static-theme', '1.1.0', 'body{color:red}')));
        self::assertSame('body{color:red}', file_get_contents($base.$next->fingerprint.'/assets/theme.css'));
        self::assertDirectoryDoesNotExist($root);
        self::assertFileExists($unmanaged);
        $this->manager->remove('static-theme', $this->manager->state()->version);
        self::assertDirectoryDoesNotExist($base.$next->fingerprint);
    }

    public function testAnUnwritableCacheLeavesTheControllerAvailable(): void
    {
        $base = $this->directory.'/public/themes/static-theme';
        $next = $this->manager->install($this->zip($this->package('static-theme')));
        $this->files->remove($base);
        $this->files->dumpFile($base, 'occupied');
        $this->catalog->forget('static-theme');
        self::assertSame($next->fingerprint, $this->catalog->get('static-theme')->fingerprint);
        self::assertSame('occupied', file_get_contents($base));
    }

    public function testUploadingAnInstalledThemeAgainUpdatesItInPlaceAndKeepsItsDesign(): void
    {
        $this->manager->install($this->zip($this->package('custom-theme')));
        $saved = $this->manager->saveSettings('custom-theme', ['radius' => 'round'], 0);
        $active = $this->manager->activate('custom-theme', $saved->version);
        $before = $this->catalog->get('custom-theme');

        $updated = $this->manager->install($this->zip($this->version('custom-theme', '1.1.0', 'body{color:red}')));

        self::assertSame('1.1.0', $updated->version);
        self::assertFalse($updated->bundled);
        self::assertNull($updated->bundledVersion);
        self::assertNotSame($before->fingerprint, $updated->fingerprint);
        self::assertSame($this->paths->installed.'/custom-theme/1.1.0', $updated->directory);
        self::assertSame('body{color:red}', file_get_contents($updated->directory.'/assets/theme.css'));
        self::assertDirectoryDoesNotExist($before->directory);
        self::assertSame($updated->fingerprint, (new DirectoryThemeCatalog($this->paths, new ThemeManifest()))->get('custom-theme')->fingerprint);
        self::assertEquals($active, $this->manager->state(), 'The live choice and saved design survive an update.');
        self::assertSame([], glob($this->paths->installed.'/.*-*'));

        // Any version is accepted, so the previous ZIP rolls the update back.
        $rolledBack = $this->manager->install($this->zip($this->package('custom-theme')));
        self::assertSame('1.0.0', $rolledBack->version);
        self::assertSame($before->fingerprint, $rolledBack->fingerprint);
        self::assertSame('round', $this->manager->state()->activeSettings['radius']);
    }

    public function testAFailedUpdateKeepsTheInstalledVersion(): void
    {
        $installed = $this->manager->install($this->zip($this->package('custom-theme')));
        $files = $this->version('custom-theme', '2.0.0');
        $files['templates/page.html.twig'] = '{{ forbidden_function() }}';

        try {
            $this->manager->install($this->zip($files));
            self::fail('An invalid update must be rejected.');
        } catch (ThemeInvalid) {
        }

        $this->catalog->forget('custom-theme');
        self::assertSame('1.0.0', $this->catalog->get('custom-theme')->version);
        self::assertSame($installed->fingerprint, $this->catalog->get('custom-theme')->fingerprint);
        self::assertSame([], glob($this->paths->installed.'/.*-*'));
    }

    public function testANewerUploadUpdatesAnIncludedThemeUntilTheOwnerGoesBack(): void
    {
        $saved = $this->manager->saveSettings('evergreen', ['accent' => '#aa1122'], 0);
        $active = $this->manager->activate('evergreen', $saved->version);

        $updated = $this->manager->install($this->zip($this->version('evergreen', '1.1.0', 'body{color:blue}')));
        self::assertSame('1.1.0', $updated->version);
        self::assertFalse($updated->bundled);
        self::assertSame('1.0.0', $updated->bundledVersion);
        self::assertSame($updated->fingerprint, $this->catalog->get('evergreen')->fingerprint);
        self::assertCount(2, $this->catalog->installed(), 'The update replaces the included theme instead of adding a second one.');
        self::assertEquals($active, $this->manager->state());

        // A second upload replaces the first update.
        $again = $this->manager->install($this->zip($this->version('evergreen', '1.2.0')));
        self::assertSame('1.2.0', $again->version);
        self::assertSame('1.0.0', $again->bundledVersion);

        // Going back is allowed while live and keeps the saved design.
        $reverted = $this->manager->remove('evergreen', $active->version);
        self::assertSame('evergreen', $reverted->activeId);
        self::assertSame('#aa1122', $reverted->settingsById['evergreen']['accent']);
        self::assertSame('#aa1122', $reverted->activeSettings['accent']);
        $included = $this->catalog->get('evergreen');
        self::assertTrue($included->bundled);
        self::assertSame('1.0.0', $included->version);
        self::assertDirectoryDoesNotExist($this->paths->installed.'/evergreen');
        self::assertDirectoryExists($this->paths->bundled.'/evergreen');
    }

    public function testAnIncludedThemeTakesOverAgainOnceItsBundledCopyIsAsNew(): void
    {
        $this->manager->install($this->zip($this->version('evergreen', '1.1.0')));
        self::assertSame('1.1.0', $this->catalog->get('evergreen')->version);

        $this->files->dumpFile($this->paths->bundled.'/evergreen/theme.json', $this->version('evergreen', '1.1.0')['theme.json']);
        $catalog = new DirectoryThemeCatalog($this->paths, new ThemeManifest());
        self::assertTrue($catalog->get('evergreen')->bundled);
        self::assertSame('1.1.0', $catalog->get('evergreen')->version);
        self::assertCount(2, $catalog->installed());
    }

    public function testAnUploadThatIsNotNewerThanAnIncludedThemeIsRefused(): void
    {
        $included = $this->catalog->get('evergreen');
        $state = $this->manager->state();
        foreach (['1.0.0', '0.9.0'] as $version) {
            try {
                $this->manager->install($this->zip($this->version('evergreen', $version)));
                self::fail('Only a newer version can update an included theme.');
            } catch (ThemeConflict $error) {
                self::assertSame('Evergreen 1.0.0 is already included with CMS89. Upload a newer version to update it.', $error->getMessage());
            }
        }
        $this->catalog->forget('evergreen');
        self::assertSame($included->fingerprint, $this->catalog->get('evergreen')->fingerprint);
        self::assertDirectoryDoesNotExist($this->paths->installed.'/evergreen');
        self::assertEquals($state, $this->manager->state());
        self::assertSame([], glob($this->paths->installed.'/.staging-*'));
    }

    public function testSavingDesignIsDraftOnlyAndActivationSnapshotsItUntilExplicitlyApplied(): void
    {
        $saved = $this->manager->saveSettings('evergreen', ['accent' => '#AA1122'], 0);
        self::assertSame('#aa1122', $saved->settingsById['evergreen']['accent']);
        self::assertSame([], $saved->activeSettings);
        $active = $this->manager->activate('evergreen', $saved->version);
        self::assertSame('#aa1122', $active->activeSettings['accent']);
        $changed = $this->manager->saveSettings('evergreen', ['accent' => '#2244AA', 'font' => 'sans'], $active->version);
        self::assertSame('#2244aa', $changed->settingsById['evergreen']['accent']);
        self::assertSame('#aa1122', $changed->activeSettings['accent']);
        $applied = $this->manager->activate('evergreen', $changed->version);
        self::assertSame('#2244aa', $applied->activeSettings['accent']);
        self::assertSame('sans', $applied->activeSettings['font']);
        $other = $this->manager->activate('mosaic', $applied->version);
        self::assertSame('mosaic', $other->activeId);
        self::assertSame('#2244aa', $other->settingsById['evergreen']['accent']);
        $restored = $this->manager->activate('evergreen', $other->version);
        self::assertSame('#2244aa', $restored->activeSettings['accent']);
        $this->em->clear();
        self::assertEquals($restored, $this->manager->state());
    }

    public function testStaleActionsAndConcurrentWritersCannotOverwriteAppearance(): void
    {
        $first = $this->manager->saveSettings('evergreen', ['font' => 'sans'], 0);
        try {
            $this->manager->activate('mosaic', 0);
            self::fail('Stale actions must conflict.');
        } catch (ThemeConflict) {
            self::assertSame('evergreen', $this->manager->state()->activeId);
        }
        $secondEm = $this->entityManager();
        $second = $this->manager($secondEm);
        self::assertSame($first->version, $second->state()->version);
        $updated = $this->manager->activate('mosaic', $first->version);
        try {
            $second->saveSettings('evergreen', ['accent' => '#111111'], $first->version);
            self::fail('Concurrent updates must conflict.');
        } catch (ThemeConflict) {
            self::assertSame('mosaic', $this->manager->state()->activeId);
            self::assertSame($updated->version, $this->manager->state()->version);
        } finally {
            $secondEm->close();
            $secondEm->getConnection()->close();
        }
    }

    public function testFailedPackageStagingPreservesSavedDesignAndSidebars(): void
    {
        $theme = $this->manager->install($this->zip($this->package('custom-theme')));
        $saved = $this->saveCustomThemePreferences($theme);
        $directory = $this->paths->installed.'/'.$theme->id;
        $unavailable = $this->directory.'/unavailable';
        self::assertTrue(rename($directory, $unavailable));

        try {
            $this->manager->remove($theme->id, $saved->getVersion());
            self::fail('Removing an unavailable package must fail.');
        } catch (ThemeInvalid $error) {
            self::assertSame('The theme installation path is invalid.', $error->getMessage());
        } finally {
            self::assertTrue(rename($unavailable, $directory));
        }

        $this->em->clear();
        $state = $this->manager->state();
        self::assertSame($saved->getVersion(), $state->version);
        self::assertSame($saved->getSettingsById(), $state->settingsById);
        self::assertSame($saved->getAreasById(), $state->areasById);
        self::assertFileExists($theme->directory.'/theme.json');
    }

    public function testFailedSettingsCommitRestoresTheThemePackage(): void
    {
        $theme = $this->manager->install($this->zip($this->package('custom-theme')));
        $saved = $this->saveCustomThemePreferences($theme);
        $savedAreas = $saved->getAreasById();
        $savedDesign = $saved->getSettingsById();
        $savedVersion = $saved->getVersion();
        $connection = $this->em->getConnection();
        $assetId = str_repeat('a', 64).'.png';
        $connection->insert('theme_area_media_references', ['theme_id' => $theme->id, 'asset_id' => $assetId, 'draft' => 1, 'published' => 0]);
        // Fail after the settings flush so stale ORM state would also be exposed.
        $connection->executeStatement("CREATE TRIGGER fail_theme_removal BEFORE DELETE ON theme_area_media_references BEGIN SELECT RAISE(ABORT, 'Settings storage unavailable'); END");
        try {
            $this->manager->remove($theme->id, $savedVersion);
            self::fail('The settings commit must fail.');
        } catch (DriverException $error) {
            self::assertStringContainsString('Settings storage unavailable', $error->getMessage());
        }

        self::assertSame($theme->id, $this->catalog->get($theme->id)->id);
        self::assertFileExists($theme->directory.'/theme.json');
        self::assertSame([], glob($this->paths->installed.'/.removing-*'));
        self::assertSame(1, (int) $connection->fetchOne('SELECT COUNT(*) FROM theme_area_media_references WHERE theme_id = ? AND asset_id = ? AND draft = 1', [$theme->id, $assetId]));
        $state = $this->manager->state();
        self::assertSame($savedDesign, $state->settingsById);
        self::assertSame($savedAreas, $state->areasById);
        self::assertSame($savedVersion, $state->version);
    }

    public function testOnlyInactiveUploadedThemesCanBeRemovedAndTheirPreferencesAreCleared(): void
    {
        $this->manager->install($this->zip($this->package('custom-theme')));
        $saved = $this->manager->saveSettings('custom-theme', ['radius' => 'round'], 0);
        $active = $this->manager->activate('custom-theme', $saved->version);
        foreach (['custom-theme'] as $id) {
            try {
                $this->manager->remove($id, $active->version);
                self::fail('The live theme cannot be removed.');
            } catch (ThemeInvalid) {
                self::assertEquals($active, $this->manager->state());
                self::assertDirectoryExists($this->catalog->get($id)->directory);
            }
        }
        $switched = $this->manager->activate('evergreen', $active->version);
        $removed = $this->manager->remove('custom-theme', $switched->version);
        self::assertArrayNotHasKey('custom-theme', $removed->settingsById);
        self::assertSame('evergreen', $removed->activeId);
        self::assertDirectoryDoesNotExist($this->paths->installed.'/custom-theme');
        $this->expectException(ThemeMissing::class);
        $this->catalog->get('custom-theme');
    }

    public function testRemovingAnIncludedThemeHidesItAndKeepsItsDesignUntilItIsAddedBack(): void
    {
        $saved = $this->manager->saveSettings('mosaic', ['radius' => 'round'], 0);
        try {
            $this->manager->remove('evergreen', $saved->version);
            self::fail('The live theme cannot be removed.');
        } catch (ThemeInvalid) {
            self::assertSame([], $this->manager->state()->hiddenIds);
        }

        $removed = $this->manager->remove('mosaic', $saved->version);
        self::assertSame(['mosaic'], $removed->hiddenIds);
        self::assertSame('round', $removed->settingsById['mosaic']['radius']);
        self::assertDirectoryExists($this->catalog->get('mosaic')->directory);
        try {
            $this->manager->restore('evergreen', $removed->version);
            self::fail('Only removed themes can be added back.');
        } catch (ThemeInvalid) {
            self::assertSame(['mosaic'], $this->manager->state()->hiddenIds);
        }
        $this->expectStaleVersion(fn () => $this->manager->restore('mosaic', $removed->version + 1));

        $restored = $this->manager->restore('mosaic', $removed->version);
        self::assertSame([], $restored->hiddenIds);
        self::assertSame('round', $restored->settingsById['mosaic']['radius']);

        // Activating or uploading a removed theme brings it back as well.
        $hidden = $this->manager->remove('mosaic', $restored->version);
        self::assertSame([], $this->manager->activate('mosaic', $hidden->version)->hiddenIds);
        $hidden = $this->manager->remove('evergreen', $this->manager->state()->version);
        self::assertSame(['evergreen'], $hidden->hiddenIds);
        $this->manager->install($this->zip($this->version('evergreen', '9.0.0')));
        self::assertSame([], $this->manager->state()->hiddenIds);
    }

    private function expectStaleVersion(callable $action): void
    {
        try {
            $action();
            self::fail('A stale version must be refused.');
        } catch (ThemeConflict) {
        }
    }

    public function testUnsupportedTemplateCapabilitiesFailBeforeInstallation(): void
    {
        $files = $this->package('bad-template');
        $files['templates/page.html.twig'] = '{{ forbidden_function() }}';
        $this->expectException(ThemeInvalid::class);
        try {
            $this->manager->install($this->zip($files));
        } finally {
            self::assertDirectoryDoesNotExist($this->paths->installed.'/bad-template');
            self::assertSame([], glob($this->paths->installed.'/.staging-*'));
        }
    }

    #[DataProvider('invalidFiles')]
    public function testHostileArchivePathsAndExecutableFilesAreRejected(string $path, string $content): void
    {
        $files = $this->package('hostile-theme');
        $files[$path] = $content;
        $this->expectException(ThemeInvalid::class);
        try {
            $this->manager->install($this->zip($files));
        } finally {
            self::assertDirectoryDoesNotExist($this->paths->installed.'/hostile-theme');
            self::assertFileDoesNotExist($this->directory.'/escape.php');
        }
    }

    public static function invalidFiles(): iterable
    {
        yield 'parent traversal' => ['../escape.php', '<?php echo 1;'];
        yield 'absolute path' => ['/tmp/cms89-theme-escape.css', 'body{}'];
        yield 'backslash path' => ['assets\\bad.css', 'body{}'];
        yield 'hidden path' => ['.env', 'PASSWORD=no'];
        yield 'PHP' => ['assets/payload.php', '<?php echo 1;'];
        yield 'JavaScript' => ['assets/theme.js', 'alert(1)'];
        yield 'HTML' => ['assets/page.html', '<script>alert(1)</script>'];
        yield 'SVG' => ['assets/logo.svg', '<svg onload="alert(1)"/>'];
        yield 'fake image' => ['assets/logo.png', '<script>alert(1)</script>'];
        yield 'invalid text' => ['assets/bad.css', "body\0{}"];
        yield 'case collision' => ['assets/THEME.css', 'body{}'];
        yield 'oversized file' => ['assets/large.css', str_repeat('x', 2097153)];
        yield 'compression bomb' => ['assets/repeated.css', str_repeat('a', 200000)];
    }

    public function testAnUploadedThemeKeepsItsTranslationsByLanguage(): void
    {
        $theme = $this->manager->install($this->zip($this->package('translated-theme') + [
            'translations/fr.json' => '{"Read more": "Lire la suite", "Read %title%": "Lire « %title% »"}',
            'translations/de.json' => '{}',
        ]));
        self::assertSame(['de' => [], 'fr' => ['Read more' => 'Lire la suite', 'Read %title%' => 'Lire « %title% »']], $theme->translations);
    }

    #[DataProvider('invalidTranslations')]
    public function testMalformedTranslationFilesAreRejectedBeforeInstallation(string $path, string $content): void
    {
        $this->expectException(ThemeInvalid::class);
        try {
            $this->manager->install($this->zip($this->package('mistranslated-theme') + [$path => $content]));
        } finally {
            self::assertDirectoryDoesNotExist($this->paths->installed.'/mistranslated-theme');
        }
    }

    public static function invalidTranslations(): iterable
    {
        yield 'not a language code' => ['translations/french.json', '{}'];
        yield 'English, which the templates already hold' => ['translations/en.json', '{"Read more": "Continue reading"}'];
        yield 'YAML instead of JSON' => ['translations/fr.yaml', 'Read more: Lire la suite'];
        yield 'invalid JSON' => ['translations/fr.json', '{"Read more": '];
        yield 'a list' => ['translations/fr.json', '["Lire la suite"]'];
        yield 'nested texts' => ['translations/fr.json', '{"Read more": {"short": "Lire"}}'];
        yield 'a number' => ['translations/fr.json', '{"Read more": 3}'];
        yield 'too long' => ['translations/fr.json', json_encode(['Read more' => str_repeat('a', 501)])];
        yield 'too many' => ['translations/fr.json', json_encode(array_fill_keys(array_map(static fn (int $index): string => 'Text '.$index, range(1, 501)), 'Texte'))];
    }

    public function testSymbolicLinksAreRejectedWithoutFollowingOrExtractingThem(): void
    {
        $path = $this->zip($this->package('symlink-theme') + ['assets/link.css' => '/etc/passwd']);
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($path));
        self::assertTrue($zip->setExternalAttributesName('assets/link.css', \ZipArchive::OPSYS_UNIX, 0o120777 << 16));
        $zip->close();
        $this->expectException(ThemeInvalid::class);
        $this->manager->install($path);
    }

    #[DataProvider('invalidManifest')]
    public function testInvalidManifestsAreRejectedBeforeTheyBecomeAvailable(string $key, mixed $value): void
    {
        $files = $this->package('bad-manifest');
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $manifest[$key] = $value;
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $this->expectException(ThemeInvalid::class);
        $this->manager->install($this->zip($files));
    }

    public static function invalidManifest(): iterable
    {
        yield 'API version' => ['apiVersion', 2];
        yield 'ID traversal' => ['id', '../escape'];
        yield 'ID too long' => ['id', str_repeat('a', 41)];
        yield 'version traversal' => ['version', '../escape'];
        yield 'empty name' => ['name', ''];
        yield 'missing stylesheet' => ['styles', ['assets/missing.css']];
        yield 'unknown field' => ['functions', 'functions.php'];
        yield 'null controls' => ['settings', null];
        yield 'missing template' => ['templates', ['page' => 'templates/missing.html.twig']];
        yield 'private template slot' => ['templates', ['admin' => 'templates/page.html.twig']];
        yield 'bad design color' => ['defaults', ['accent' => 'red;display:none']];
        yield 'unsupported topics position' => ['defaults', ['postTopicsPosition' => 'center']];
    }

    public function testManagerRejectsInvalidDesignWithoutChangingLiveOrSavedSettings(): void
    {
        $saved = $this->manager->activate('evergreen', 0);
        foreach ([['unknown' => 'value'], ['accent' => 'red'], ['font' => '<script>'], ['postTopicsPosition' => 'center']] as $design) {
            try {
                $this->manager->saveSettings('evergreen', $design, $saved->version);
                self::fail('Unsupported design data must not be saved.');
            } catch (ThemeInvalid) {
                self::assertSame([], $this->manager->state()->settingsById);
                self::assertSame($saved->activeSettings, $this->manager->state()->activeSettings);
            }
        }
    }

    public function testMutationLockPreventsConcurrentPackageAndSettingsWork(): void
    {
        $lock = $this->locks->createLock('cms89.themes.manage', 30);
        self::assertTrue($lock->acquire());
        try {
            $this->expectException(ThemeConflict::class);
            $this->manager->install($this->zip($this->package('busy-theme')));
        } finally {
            $lock->release();
            self::assertDirectoryDoesNotExist($this->paths->installed.'/busy-theme');
        }
    }

    public static function unavailableThemeIds(): iterable
    {
        yield 'relative traversal' => ['../evergreen'];
        yield 'absolute path' => ['/etc/passwd'];
        yield 'unknown valid ID' => ['missing-theme'];
        yield 'ID above the length limit' => [str_repeat('a', 41)];
    }

    #[DataProvider('unavailableThemeIds')]
    public function testMissingThemeIdsCannotReadOutsideTheCatalog(string $id): void
    {
        $this->expectException(ThemeMissing::class);
        $this->catalog->get($id);
    }

    public function testDeclaredSettingsControlWritableValuesAndDraftLiveSnapshots(): void
    {
        $files = $this->package('declared-controls');
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $manifest['settings'] = [
            'accent' => ['type' => 'color', 'label' => 'Accent'],
            'postLayout' => ['type' => 'select', 'label' => 'Post layout', 'group' => 'Posts', 'options' => ['reading' => 'Reading', 'sidebar' => 'Full sidebar']],
            'showDiscussionLink' => ['type' => 'boolean', 'label' => 'Discussion link', 'group' => 'Posts'],
            'sidebarHeading' => ['type' => 'text', 'label' => 'Sidebar heading', 'maxLength' => 40],
        ];
        $manifest['defaults'] = ['background' => '#111820', 'postLayout' => 'reading', 'showDiscussionLink' => true, 'sidebarHeading' => 'About this post'];
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $theme = $this->manager->install($this->zip($files));
        self::assertSame(['accent', 'postLayout', 'showDiscussionLink', 'sidebarHeading'], array_keys(ThemeDesign::controls($theme)));
        $saved = $this->manager->saveSettings($theme->id, ['postLayout' => 'sidebar', 'showDiscussionLink' => false, 'sidebarHeading' => '<Read this>'], 0);
        self::assertSame('evergreen', $saved->activeId);
        self::assertSame([], $saved->activeSettings);
        self::assertSame('sidebar', $saved->settingsById[$theme->id]['postLayout']);
        self::assertFalse($saved->settingsById[$theme->id]['showDiscussionLink']);
        $active = $this->manager->activate($theme->id, $saved->version);
        self::assertSame('sidebar', $active->activeSettings['postLayout']);
        self::assertSame('<Read this>', $active->activeSettings['sidebarHeading']);
        self::assertSame('#111820', $active->activeSettings['background']);
        foreach ([['background' => '#ffffff'], ['postLayout' => 'left'], ['showDiscussionLink' => 'false'], ['sidebarHeading' => str_repeat('a', 41)], ['version' => 10]] as $tampered) {
            try {
                $this->manager->saveSettings($theme->id, $tampered, $active->version);
                self::fail('Unsupported settings must be rejected.');
            } catch (ThemeInvalid) {
                self::assertEquals($active, $this->manager->state());
            }
        }
    }

    public function testPartialSettingsChangesRetainOtherDeclaredPreferences(): void
    {
        $first = $this->manager->saveSettings('evergreen', ['accent' => '#aa1122', 'font' => 'sans'], 0);
        $second = $this->manager->saveSettings('evergreen', ['radius' => 'round'], $first->version);
        self::assertSame('#aa1122', $second->settingsById['evergreen']['accent']);
        self::assertSame('sans', $second->settingsById['evergreen']['font']);
        self::assertSame('round', $second->settingsById['evergreen']['radius']);
        self::assertSame([], $second->activeSettings);
    }

    public function testAThemeCanExposeNoControlsAndOldPreferencesCannotOverrideFixedDefaults(): void
    {
        $files = $this->package('fixed-design');
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $manifest['settings'] = new \stdClass();
        $manifest['defaults'] = ['accent' => '#123456', 'font' => 'sans'];
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $theme = $this->manager->install($this->zip($files));
        self::assertSame([], ThemeDesign::controls($theme));
        self::assertSame('#123456', ThemeDesign::resolve($theme, ['accent' => '#ffffff', 'postTopicsPosition' => 'left'])['accent']);
        self::assertArrayNotHasKey('postTopicsPosition', ThemeDesign::resolve($theme, ['postTopicsPosition' => 'left']));
        $active = $this->manager->activate($theme->id, 0);
        self::assertSame('sans', $active->activeSettings['font']);
        try {
            $this->manager->saveSettings($theme->id, ['accent' => '#abcdef'], $active->version);
            self::fail('Fixed colors must not become editable through a direct service call.');
        } catch (ThemeInvalid) {
            self::assertEquals($active, $this->manager->state());
        }
    }

    public function testRemovedControlsAndChoicesFallBackWithoutRewritingLegacyPreferences(): void
    {
        $files = $this->package('choice-design');
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $manifest['settings'] = ['font' => ['type' => 'select', 'label' => 'Typography', 'options' => ['sans' => 'Sans only']]];
        $manifest['defaults'] = ['font' => 'sans', 'postTopicsPosition' => 'right'];
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $theme = $this->manager->install($this->zip($files));
        $legacy = new ThemeSettings();
        $legacy->saveDesign($theme->id, ['font' => 'serif', 'accent' => '#ffffff', 'postTopicsPosition' => 'left']);
        $legacy->activate($theme->id, $legacy->getSettingsById()[$theme->id]);
        (new DoctrineThemeSettingsRepository($this->em, $this->areas, $this->sidebars))->save($legacy);
        $before = $this->manager->state();
        $resolved = ThemeDesign::resolve($theme, $before->activeSettings);
        self::assertSame('sans', $resolved['font']);
        self::assertSame(ThemeDesign::defaults()['accent'], $resolved['accent']);
        self::assertArrayNotHasKey('postTopicsPosition', $resolved);
        self::assertEquals($before, $this->manager->state());
        self::assertSame('left', $before->activeSettings['postTopicsPosition']);
    }

    #[DataProvider('invalidControlDefinitions')]
    public function testInvalidDeclaredControlsFailBeforeInstallation(array $settings, array $defaults = []): void
    {
        $files = $this->package('bad-controls');
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $manifest['settings'] = $settings;
        $manifest['defaults'] = $defaults;
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $this->expectException(ThemeInvalid::class);
        $this->manager->install($this->zip($files));
    }

    public static function invalidControlDefinitions(): iterable
    {
        yield 'reserved version' => [['version' => ['type' => 'text', 'label' => 'Version']], ['version' => 'x']];
        yield 'retired layout control' => [['postTopicsPosition' => ['type' => 'select', 'label' => 'Position', 'options' => ['left' => 'Left']]], ['postTopicsPosition' => 'left']];
        yield 'unsupported type' => [['layout' => ['type' => 'php', 'label' => 'Layout']], ['layout' => 'x']];
        yield 'missing custom default' => [['postLayout' => ['type' => 'boolean', 'label' => 'Layout']]];
        yield 'bad default type' => [['postLayout' => ['type' => 'boolean', 'label' => 'Layout']], ['postLayout' => 'true']];
        yield 'unknown descriptor field' => [['postLayout' => ['type' => 'boolean', 'label' => 'Layout', 'callback' => 'exec']], ['postLayout' => true]];
        yield 'missing label' => [['postLayout' => ['type' => 'boolean']], ['postLayout' => true]];
        yield 'core type changed' => [['accent' => ['type' => 'text', 'label' => 'Accent']]];
        yield 'core invalid choice' => [['font' => ['type' => 'select', 'label' => 'Font', 'options' => ['script' => 'Script']]]];
        yield 'default outside subset' => [['font' => ['type' => 'select', 'label' => 'Font', 'options' => ['sans' => 'Sans']]]];
        yield 'too many fields' => [array_combine(array_map(static fn (int $n): string => 'setting'.$n, range(1, 21)), array_fill(0, 21, ['type' => 'boolean', 'label' => 'Setting']))];
        yield 'empty select' => [['layout' => ['type' => 'select', 'label' => 'Layout', 'options' => []]], ['layout' => 'reading']];
        yield 'text max too large' => [['heading' => ['type' => 'text', 'label' => 'Heading', 'maxLength' => 201]], ['heading' => '']];
        yield 'nontext max' => [['enabled' => ['type' => 'boolean', 'label' => 'Enabled', 'maxLength' => 10]], ['enabled' => true]];
        yield 'undeclared custom default' => [[], ['sidebarHeading' => 'Hello']];
    }

    private function saveCustomThemePreferences(Theme $theme): ThemeSettings
    {
        $repository = new DoctrineThemeSettingsRepository($this->em, $this->areas, $this->sidebars);
        $saved = new ThemeSettings();
        $saved->saveDesign($theme->id, ['radius' => 'round']);
        $saved->saveAreas($theme->id, ['mainSidebar' => [['type' => 'test.widget']]]);
        $repository->save($saved);

        return $saved;
    }

    private function entityManager(): EntityManager
    {
        $config = ORMSetup::createConfig(true);
        $config->setUseSchemaEditorApi(true);
        $config->enableNativeLazyObjects(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([dirname(__DIR__, 4).'/packages/cms/src/Themes/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Themes\Domain']));

        return new EntityManager(TestDatabase::isolatedSqlite($this->directory.'/data.db'), $config);
    }

    private function manager(EntityManager $em): ManageThemes
    {
        return new ManageThemes(new DoctrineThemeSettingsRepository($em, $this->areas, $this->sidebars), $this->catalog, $this->packages, $this->validator, $this->locks, $this->areas, $this->sidebars, new ThemeSidebarAssignments(), new DoctrineRemovedThemes($em));
    }

    private function package(string $id): array
    {
        return [
            'theme.json' => json_encode(['apiVersion' => 1, 'id' => $id, 'name' => ucwords(str_replace('-', ' ', $id)), 'version' => '1.0.0', 'description' => 'A test theme', 'author' => 'CMS89 tests', 'templates' => ['page' => 'templates/page.html.twig'], 'styles' => ['assets/theme.css']], JSON_THROW_ON_ERROR),
            'assets/theme.css' => 'body{color:var(--theme-text)}',
            'templates/page.html.twig' => '<article>{{ page.title }}</article>',
        ];
    }

    private function version(string $id, string $version, string $css = 'body{color:var(--theme-text)}'): array
    {
        $files = $this->package($id);
        $manifest = json_decode($files['theme.json'], true, flags: JSON_THROW_ON_ERROR);
        $manifest['version'] = $version;
        $files['theme.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);
        $files['assets/theme.css'] = $css;

        return $files;
    }

    private function zip(array $files, string $prefix = ''): string
    {
        $path = $this->directory.'/upload-'.bin2hex(random_bytes(5)).'.zip';
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($path, \ZipArchive::CREATE));
        foreach ($files as $name => $content) {
            self::assertTrue($zip->addFromString($prefix.$name, $content));
        }
        self::assertTrue($zip->close());

        return $path;
    }
}
