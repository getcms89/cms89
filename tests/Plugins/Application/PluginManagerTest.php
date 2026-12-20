<?php

declare(strict_types=1);

namespace App\Tests\Plugins\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Plugins\Application\ManagePlugins;
use Cms89\Cms\Plugins\Contracts\ConsentProvider;
use Cms89\Cms\Plugins\Contracts\PluginActivationCheck;
use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Plugins\Contracts\PublicScript;
use Cms89\Cms\Plugins\Contracts\PublicScriptProvider;
use Cms89\Cms\Plugins\Domain\InstalledPackages;
use Cms89\Cms\Plugins\Domain\PluginState;
use Cms89\Cms\Plugins\Infrastructure\Composer\CheckPluginsCommand;
use Cms89\Cms\Plugins\Infrastructure\Composer\ComposerInstalledPackages;
use Cms89\Cms\Plugins\Infrastructure\Persistence\DoctrinePluginStateRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Consent\UI\MigrateConsentCommand;
use Composer\Autoload\ClassLoader;
use Composer\InstalledVersions;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\PreserveGlobalState;
use PHPUnit\Framework\Attributes\RunInSeparateProcess;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Event\ConsoleCommandEvent;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Lock\LockFactory;

final class PluginManagerTest extends KernelTestCase
{
    private string $database;
    private EntityManager $em;

    protected function setUp(): void
    {
        self::bootKernel();
        $database = tempnam(sys_get_temp_dir(), 'cms89-plugins-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create the isolated plugin test database.');
        }
        $this->database = $database;
        $this->em = new EntityManager(
            TestDatabase::isolatedSqlite($database),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
        (new SchemaTool($this->em))->createSchema([$this->em->getClassMetadata(PluginState::class)]);
    }

    protected function tearDown(): void
    {
        if (isset($this->em)) {
            $this->em->close();
            $this->em->getConnection()->close();
        }
        if (isset($this->database)) {
            unlink($this->database);
        }
        parent::tearDown();
    }

    public function testEnableDisableAndReenablePreserveSettingsAcrossReloads(): void
    {
        $manager = $this->manager($this->provider('sample'));
        self::assertFalse($manager->isEnabled('sample'));
        self::assertSame(0, $manager->get('sample')->version);
        self::assertSame(['message' => 'Default'], $manager->settings('sample'));

        $configured = $manager->configure('sample', 0, ['message' => 'A saved message']);
        $enabled = $manager->enable('sample', $configured->version);
        self::assertTrue($manager->isEnabled('sample'));
        $disabled = $manager->disable('sample', $enabled->version);
        self::assertFalse($manager->isEnabled('sample'));
        $this->em->clear();
        $manager = $this->manager($this->provider('sample'));
        self::assertSame(['message' => 'A saved message'], $manager->get('sample')->settings);
        self::assertSame($disabled->version, $manager->get('sample')->version);
        $manager->enable('sample', $disabled->version);
        self::assertTrue($manager->isEnabled('sample'));
        self::assertSame(['message' => 'A saved message'], $manager->settings('sample'));
    }

    public function testStaleStateChangesCannotReplaceCurrentSettingsOrActivation(): void
    {
        $manager = $this->manager($this->provider('sample'));
        $saved = $manager->configure('sample', 0, ['message' => 'Current']);
        $enabled = $manager->enable('sample', $saved->version);
        try {
            $manager->configure('sample', $saved->version, ['message' => 'Stale']);
            self::fail('Stale settings must be rejected.');
        } catch (PluginConflict) {
            self::assertSame(['message' => 'Current'], $manager->settings('sample'));
            self::assertSame($enabled->version, $manager->get('sample')->version);
        }
        $this->expectException(PluginConflict::class);
        $manager->disable('sample', $saved->version);
    }

    public function testDependenciesMustBeEnabledAndCannotBeDisabledWhileInUse(): void
    {
        $manager = $this->manager($this->provider('base'), $this->provider('dependent', ['base']));
        self::assertFalse($manager->get('dependent')->compatible);
        try {
            $manager->enable('dependent', 0);
            self::fail('A required plugin must be enabled first.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('base', $error->getMessage());
        }
        $base = $manager->enable('base', 0);
        self::assertTrue($manager->get('dependent')->compatible);
        $dependent = $manager->enable('dependent', 0);
        try {
            $manager->disable('base', $base->version);
            self::fail('A plugin in use cannot be disabled.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('dependent', $error->getMessage());
            self::assertTrue($manager->isEnabled('base'));
        }
        $manager->disable('dependent', $dependent->version);
        $manager->disable('base', $base->version);
        self::assertFalse($manager->isEnabled('base'));
    }

    public function testMissingIncompatibleAndCircularDependenciesRemainUnavailable(): void
    {
        $manager = $this->manager(
            $this->provider('missing', ['absent']),
            $this->provider('future', [], 5),
            $this->provider('cycle-a', ['cycle-b']),
            $this->provider('cycle-b', ['cycle-a']),
        );
        self::assertSame('Circular plugin dependency: cycle-a -> cycle-b -> cycle-a.', $manager->get('cycle-b')->reason);
        self::assertFalse($manager->isEnabled('absent'));
        foreach (['missing', 'future', 'cycle-a', 'cycle-b'] as $id) {
            self::assertFalse($manager->get($id)->compatible);
            self::assertNotNull($manager->get($id)->reason);
            try {
                $manager->enable($id, 0);
                self::fail('An unavailable plugin cannot be enabled.');
            } catch (UserFacingError) {
                self::assertFalse($manager->isEnabled($id));
            }
        }
    }

    public function testRuntimeStopsDependentFeaturesWhenRequiredPackageIsMissing(): void
    {
        $manager = $this->manager($this->provider('base'), $this->provider('dependent', ['base']));
        $manager->enable('base', 0);
        $manager->enable('dependent', 0);
        self::assertTrue($manager->isEnabled('dependent'));

        $withoutBase = $this->manager($this->provider('dependent', ['base']));
        self::assertFalse($withoutBase->isEnabled('dependent'));
        self::assertTrue($withoutBase->get('dependent')->enabled);
        self::assertFalse($withoutBase->get('dependent')->compatible);
        self::assertSame(['message' => 'Default'], $withoutBase->get('dependent')->settings);
    }

    public function testIncompatiblePluginsCanBeListedWithoutExecutingTheirSettingsValidator(): void
    {
        $provider = new class implements PluginProvider {
            public function definition(): PluginDefinition
            {
                return new PluginDefinition('future', 'Future plugin', 'acme/future', 'Uses a future API.', apiVersion: 5);
            }

            public function normalizeSettings(array $settings): array
            {
                throw new \LogicException('Incompatible settings code must not execute.');
            }
        };
        $manager = $this->manager($provider);
        self::assertCount(1, $manager->all());
        self::assertFalse($manager->get('future')->compatible);
        self::assertSame([], $manager->get('future')->settings);
        $this->expectException(UserFacingError::class);
        $manager->configure('future', 0, []);
    }

    public function testPluginsBuiltForPluginApi2AreListedButCannotBeEnabled(): void
    {
        $manager = $this->manager($this->provider('legacy', api: 2));
        $plugin = $manager->get('legacy');
        self::assertFalse($plugin->compatible);
        self::assertSame('This plugin requires CMS89 plugin API 2. This installation supports API 4.', $plugin->reason);
        $this->expectException(UserFacingError::class);
        $manager->enable('legacy', 0);
    }

    public function testStylesheetMetadataIsOptionalAndPassedToTheHost(): void
    {
        $stylesheets = ['bundles/sample/contact-form.css', 'bundles/sample/parts/cards.css'];
        $manager = $this->manager($this->provider('styled', stylesheets: $stylesheets), $this->provider('plain'));
        self::assertSame($stylesheets, $manager->get('styled')->stylesheets);
        self::assertSame([], $manager->get('plain')->stylesheets);
    }

    #[DataProvider('invalidStylesheets')]
    public function testStylesheetsAcceptOnlyUniqueInstalledCssAssetPaths(array $stylesheets): void
    {
        $this->expectException(\InvalidArgumentException::class);
        new PluginDefinition('sample', 'Sample', 'acme/sample', 'A plugin.', stylesheets: $stylesheets);
    }

    public static function invalidStylesheets(): iterable
    {
        yield 'remote URL' => [['https://example.test/style.css']];
        yield 'absolute path' => [['/bundles/sample/style.css']];
        yield 'directory traversal' => [['bundles/sample/../style.css']];
        yield 'JavaScript' => [['bundles/sample/script.js']];
        yield 'query string' => [['bundles/sample/style.css?script=1']];
        yield 'empty filename' => [['bundles/sample/.css']];
        yield 'empty path segment' => [['bundles/sample//style.css']];
        yield 'duplicate' => [['bundles/sample/style.css', 'bundles/sample/style.css']];
        yield 'associative map' => [['style' => 'bundles/sample/style.css']];
        yield 'invalid value' => [[false]];
    }

    public function testConsentSettingsRespectTheActiveProvider(): void
    {
        $manager = $this->manager($this->consentProvider('other', ['analytics']), $this->consentProvider('consent', []));
        $manager->enable('other', 0);
        self::assertTrue($manager->allows('analytics'));
        $notice = self::getContainer()->get('twig')->render('@Cms89Consent/_status.html.twig', ['plugin' => $manager->get('consent')]);
        self::assertStringContainsString('Disable other before enabling another consent provider.', $notice);
        self::assertStringNotContainsString('Optional tools are blocked', $notice);
        self::assertStringNotContainsString('Enable Consent Manager in Plugins', $notice);
    }

    public function testOnlyOneConsentProviderCanBeActiveAndMigrationRespectsIt(): void
    {
        $other = $this->consentProvider('other', []);
        $bundled = $this->consentProvider('consent', ['analytics']);
        $scripts = $this->createStub(PublicScriptProvider::class);
        $scripts->method('definition')->willReturn($this->provider('scripts')->definition());
        $scripts->method('scripts')->willReturn([new PublicScript('Example', 'analytics', javascript: 'example()')]);
        $manager = $this->manager($other, $bundled, $scripts);
        $manager->enable('scripts', 0);
        $first = $manager->enable('other', 0);
        self::assertFalse($manager->get('consent')->compatible);
        $migrate = new MigrateConsentCommand($manager, [$scripts]);
        self::assertSame(0, $migrate(new SymfonyStyle(new ArrayInput([]), new BufferedOutput())));
        self::assertSame(0, $manager->get('consent')->version);
        try {
            $manager->enable('consent', 0);
            self::fail('Enabling a second consent provider must be rejected.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('other', $error->getMessage());
        }
        self::assertSame($other, $manager->consentProvider());
        self::assertFalse($manager->allows('analytics'));
        $manager->disable('other', $first->version);
        $manager->enable('consent', 0);
        self::assertTrue($manager->allows('analytics'));
    }

    public function testConflictingRestoredProvidersBlockOptionalToolsRegardlessOfRegistrationOrder(): void
    {
        $first = $this->consentProvider('first', ['analytics']);
        $second = $this->consentProvider('second', []);
        foreach ([$first, $second] as $provider) {
            $state = new PluginState($provider->definition()->id);
            $state->setEnabled(true);
            $this->em->persist($state);
        }
        $this->em->flush();
        foreach ([[$first, $second], [$second, $first]] as $providers) {
            $manager = $this->manager(...$providers);
            self::assertNull($manager->consentProvider());
            self::assertFalse($manager->allows('analytics'));
            self::assertTrue($manager->allows('essential'));
        }
    }

    /** @param list<string> $categories */
    private function consentProvider(string $id, array $categories): ConsentProvider
    {
        $provider = $this->createStub(ConsentProvider::class);
        $provider->method('definition')->willReturn($this->provider($id)->definition());
        $provider->method('presentation')->willReturn(['categories' => $categories, 'head' => '', 'banner' => '', 'options' => []]);

        return $provider;
    }

    public function testDuplicateInstalledPluginIdsAreRejected(): void
    {
        $this->expectException(\LogicException::class);
        $this->manager($this->provider('same'), $this->provider('same'));
    }

    public function testActivationReadinessPreventsIncompleteEnableAndRemovingRequiredSettingsWhileActive(): void
    {
        $provider = new class implements PluginProvider, PluginActivationCheck {
            public function definition(): PluginDefinition
            {
                return new PluginDefinition('needs-setup', 'Needs setup', 'acme/needs-setup', 'A configured integration.', apiVersion: 4);
            }

            public function normalizeSettings(array $settings): array
            {
                return ['configured' => $settings['configured'] ?? false];
            }

            public function enableProblem(array $settings): ?string
            {
                return $settings['configured'] ? null : 'Configure this integration first.';
            }
        };
        $manager = $this->manager($provider);
        self::assertFalse($manager->get('needs-setup')->compatible);
        self::assertStringContainsString('Configure', $manager->get('needs-setup')->reason);
        try {
            $manager->enable('needs-setup', 0);
            self::fail('An incomplete integration cannot be enabled.');
        } catch (UserFacingError) {
            self::assertFalse($manager->isEnabled('needs-setup'));
        }
        $configured = $manager->configure('needs-setup', 0, ['configured' => true]);
        $enabled = $manager->enable('needs-setup', $configured->version);
        self::assertTrue($manager->isEnabled('needs-setup'));
        try {
            $manager->configure('needs-setup', $enabled->version, ['configured' => false]);
            self::fail('An active integration cannot lose its required settings.');
        } catch (UserFacingError) {
            self::assertSame(['configured' => true], $manager->settings('needs-setup'));
            self::assertTrue($manager->isEnabled('needs-setup'));
        }
        $disabled = $manager->disable('needs-setup', $enabled->version);
        $saved = $manager->configure('needs-setup', $disabled->version, ['configured' => false]);
        self::assertFalse($saved->compatible);
        self::assertFalse($manager->isEnabled('needs-setup'));
    }

    public function testComposerCheckAndMigrationGuardRejectIndirectCyclesButAcceptSharedDependencies(): void
    {
        $output = new BufferedOutput();
        $providers = [$this->provider('a', ['b', 'c']), $this->provider('b', ['c'])];
        $valid = new CheckPluginsCommand([...$providers, $this->provider('c', ['missing'])], new ComposerInstalledPackages());
        self::assertSame(0, $valid($output));
        $duplicate = new CheckPluginsCommand([...$providers, $this->provider('a')], new ComposerInstalledPackages());
        self::assertSame(1, $duplicate($output));
        self::assertStringContainsString('Duplicate plugin ID: a', $output->fetch());
        $invalid = new CheckPluginsCommand([...$providers, $this->provider('c', ['a'])], new ComposerInstalledPackages());
        $event = new ConsoleCommandEvent(
            new Command('doctrine:migrations:migrate'),
            new ArrayInput([]), $output,
        );
        $invalid->beforeMigrations($event);
        self::assertFalse($event->commandShouldRun());
        self::assertStringContainsString('a -> b -> c -> a', $output->fetch());
    }

    #[RunInSeparateProcess]
    #[PreserveGlobalState(false)]
    public function testMissingManifestStillClosesCycleUsingInstalledComposerMetadata(): void
    {
        $vendor = $this->database.'.vendor';
        $fs = new Filesystem();
        $loader = new ClassLoader($vendor);
        try {
            $fs->mkdir($vendor.'/acme/b');
            $fs->dumpFile($vendor.'/composer/installed.json', json_encode(['packages' => [
                ['name' => 'acme/b', 'require' => ['acme/a' => '^1']],
            ]]));
            $data = InstalledVersions::getAllRawData()[0];
            $data['versions']['acme/b'] = ['install_path' => $vendor.'/acme/b', 'dev_requirement' => false];
            InstalledVersions::reload($data);
            $loader->register();
            $packages = new ComposerInstalledPackages();
            $providers = [$this->provider('a', ['b']), $this->provider('b')];
            $output = new BufferedOutput();
            self::assertSame(1, (new CheckPluginsCommand($providers, $packages))($output));
            self::assertStringContainsString('a -> b -> a', $output->fetch());
            self::assertTrue($this->manager(...$providers)->get('b')->blockedByCycle);

            // A live manifest takes precedence for path repositories.
            $fs->dumpFile($vendor.'/acme/b/composer.json', '{"name":"acme/b","require":{}}');
            self::assertSame(0, (new CheckPluginsCommand($providers, $packages))($output));
            self::assertFalse($this->manager(...$providers)->get('b')->blockedByCycle);
        } finally {
            $loader->unregister();
            $fs->remove($vendor);
        }
    }

    public function testPackageRequirementCanCloseACycleAndExistingCyclesCanBeDisabled(): void
    {
        $packages = $this->createStub(InstalledPackages::class);
        $packages->method('requirements')->willReturnMap([['acme/a', []], ['acme/b', ['acme/a']]]);
        $providers = [$this->provider('a', ['b']), $this->provider('b')];
        $output = new BufferedOutput();
        self::assertSame(1, (new CheckPluginsCommand($providers, $packages))($output));
        self::assertStringContainsString('a -> b -> a', $output->fetch());

        $manager = $this->manager(...$providers);
        $manager->enable('b', 0);
        $manager->enable('a', 0);
        $packages->method('isCurrent')->willReturn(true);
        $mixed = new ManagePlugins($providers, new DoctrinePluginStateRepository($this->em), self::getContainer()->get(LockFactory::class), $packages);
        foreach (['a', 'b'] as $id) {
            $plugin = $mixed->get($id);
            self::assertTrue($plugin->enabled);
            self::assertTrue($plugin->blockedByCycle);
            self::assertFalse($plugin->compatible);
            self::assertFalse($mixed->isEnabled($id));
        }
        $disabled = $mixed->disable('b', $mixed->get('b')->version);
        self::assertFalse($disabled->enabled);
        $manager->enable('b', $disabled->version);

        $changed = $this->manager($this->provider('a', ['b']), $this->provider('b', ['a']), $this->provider('self', ['self']));
        self::assertSame('Circular plugin dependency: self -> self.', $changed->get('self')->reason);
        self::assertFalse($changed->disable('a', $changed->get('a')->version)->enabled);
    }

    private function manager(PluginProvider ...$providers): ManagePlugins
    {
        return new ManagePlugins($providers, new DoctrinePluginStateRepository($this->em), self::getContainer()->get(LockFactory::class), new ComposerInstalledPackages());
    }

    private function provider(string $id, array $requires = [], int $api = 4, array $stylesheets = []): PluginProvider
    {
        return new class($id, $requires, $api, $stylesheets) implements PluginProvider {
            public function __construct(private readonly string $id, private readonly array $requires, private readonly int $api, private readonly array $stylesheets)
            {
            }

            public function definition(): PluginDefinition
            {
                return new PluginDefinition($this->id, $this->id, 'acme/'.$this->id, 'A test plugin.', $this->api, $this->requires, stylesheets: $this->stylesheets);
            }

            public function normalizeSettings(array $settings): array
            {
                $message = $settings['message'] ?? 'Default';
                if (!is_string($message) || strlen($message) > 200) {
                    throw new UserFacingError('Enter a shorter message.');
                }

                return ['message' => trim($message)];
            }
        };
    }
}
