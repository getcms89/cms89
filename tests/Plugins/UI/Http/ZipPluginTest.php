<?php

declare(strict_types=1);

namespace App\Tests\Plugins\UI\Http;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Identity\Infrastructure\Security\SecurityUser;
use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Infrastructure\Zip\ZipRegistry;
use Composer\Autoload\ClassLoader;
use Composer\InstalledVersions;
use Doctrine\Migrations\Version\Direction;
use Doctrine\Migrations\Version\ExecutionResult;
use Doctrine\Migrations\Version\Version;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\PreserveGlobalState;
use PHPUnit\Framework\Attributes\RunInSeparateProcess;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Process\Process;

final class ZipPluginTest extends WebTestCase
{
    private KernelBrowser $client;
    private string $path;
    private string $root;
    private string $assets;
    private array $caches = [];

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $project = self::$kernel->getProjectDir();
        $this->root = $project.'/var/test-plugins';
        $this->assets = $project.'/public/bundles/samplezip';
        self::assertFileDoesNotExist($this->root.'/installed.json');
        self::assertFileDoesNotExist($this->root.'/.pending-sample-zip.json');
        self::assertDirectoryDoesNotExist($this->assets);
        $this->path = $project.'/var/'.bin2hex(random_bytes(6)).'.zip';
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
    }

    protected function tearDown(): void
    {
        if (isset($this->path)) {
            $fs = new Filesystem();
            $fs->remove([$this->assets, $this->root.'/.assets-sample-zip', $this->path, $this->path.'.build', $this->root.'/.pending-sample-zip.json']);
            $storage = self::getContainer()->get('doctrine.migrations.dependency_factory')->getMetadataStorage();
            foreach (['20991231123456', '20991231123457'] as $number) {
                $version = new Version('Sample\\Migrations\\Version'.$number);
                if ($storage->getExecutedMigrations()->hasMigration($version)) {
                    $storage->complete(new ExecutionResult($version, Direction::DOWN));
                }
            }
            if (is_file($this->root.'/installed.json')) {
                if (null !== $directory = $this->installedDirectory()) {
                    $fs->remove($directory);
                }
                $fs->remove($this->root.'/installed.json');
            }
            $fs->remove([$this->root.'/.removed-sample-zip.json', ...$this->caches]);
        }
        parent::tearDown();
    }

    #[RunInSeparateProcess]
    #[PreserveGlobalState(false)]
    public function testInstallBootEnableAndRejectReplacement(): void
    {
        $user = $this->login();
        $this->archive();
        $this->matchRoute('/admin/plugins', 'admin_plugins');
        $this->submit();
        self::assertResponseRedirects('/admin/plugins#plugin-sample-zip', 303);
        self::assertFileExists($this->assets.'/sample.css');
        $storage = self::getContainer()->get('doctrine.migrations.dependency_factory')->getMetadataStorage();
        $version = new Version('Sample\\Migrations\\Version20991231123456');
        self::assertTrue($storage->getExecutedMigrations()->hasMigration($version));
        $this->matchRoute('/sample-zip', 'sample_home');
        self::ensureKernelShutdown();
        $this->client = self::createClient();
        $this->client->loginUser($user);
        $page = $this->client->request('GET', '/admin/plugins');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('#plugin-sample-zip', 'Version 1.2.3');
        self::assertSelectorTextContains('#plugin-sample-zip', 'Disabled');
        self::assertSelectorExists('#plugin-contact-form');
        $this->client->submit($page->filter('#plugin-sample-zip form')->form());
        self::assertResponseRedirects('/admin/plugins', 303);
        self::assertTrue(self::getContainer()->get(PluginManager::class)->isEnabled('sample-zip'));
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.plugin-upload', 'already installed');

        // A route variable named "plugins" must not consume the library's filter array.
        $_ENV['CMS89_TEST_FILTER_ROUTE'] = '1';
        try {
            $this->client->request('GET', '/admin/plugins?q=sample-zip');
            self::assertResponseIsSuccessful();
            $url = '/sample-zip/settings?'.http_build_query(['plugins' => ['q' => 'sample-zip']]);
            self::assertSelectorExists('#plugin-sample-zip a[href="'.$url.'"]');
            self::assertSelectorExists('.sidebar-subitems a[href="'.$url.'"]');
        } finally {
            unset($_ENV['CMS89_TEST_FILTER_ROUTE']);
        }

        // A later deployment can invalidate a previously usable settings link.
        $_ENV['CMS89_TEST_BAD_ROUTE'] = '1';
        try {
            $this->client->request('GET', '/admin/plugins');
            self::assertResponseIsSuccessful();
            self::assertSelectorExists('#plugin-sample-zip');
            self::assertSelectorNotExists('#plugin-sample-zip a[aria-label="Settings for Sample ZIP"]');
            $this->client->request('GET', '/admin/ai');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('main', 'Sample ZIP usage');
            self::assertSelectorNotExists('a[aria-label="Settings for Sample ZIP"]');
            $this->client->request('GET', '/account');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('.site-account-menu', 'Sample link');
            self::assertSelectorTextNotContains('.site-account-menu', 'Broken link');
        } finally {
            unset($_ENV['CMS89_TEST_BAD_ROUTE']);
        }

        // A deployment may have introduced a cycle after activation.
        $_ENV['CMS89_TEST_CYCLE'] = '1';
        try {
            $page = $this->client->request('GET', '/admin/plugins');
            self::assertSelectorTextContains('#plugin-sample-zip', 'Circular plugin dependency: sample-zip -> sample-zip.');
            self::assertSelectorExists('#plugin-sample-zip button[aria-label="Disable Sample ZIP"]:not([disabled])');
            $this->client->submit($page->filter('#plugin-sample-zip form')->form());
            self::assertResponseRedirects('/admin/plugins', 303);
            self::assertFalse(self::getContainer()->get(PluginManager::class)->get('sample-zip')->enabled);
        } finally {
            unset($_ENV['CMS89_TEST_CYCLE']);
        }
    }

    private function checkRetirement(string $path): void
    {
        $command = [PHP_BINARY, 'bin/console', 'cms89:plugins:cleanup', '--env=test'];
        $list = new Process($command, self::$kernel->getProjectDir(), ['APP_ENV' => 'test']);
        self::assertStringContainsString(basename($path), $list->mustRun()->getOutput());
        self::assertFileExists($path.'/src/SampleZipBundle.php');
        (new Process([...$command, '--drained'], self::$kernel->getProjectDir(), ['APP_ENV' => 'test']))->mustRun();
        self::assertDirectoryDoesNotExist($path);
    }

    private function installedDirectory(): ?string
    {
        $entries = json_decode(file_get_contents($this->root.'/installed.json'), true);
        if (!ZipRegistry::suffix($entries)) {
            return null;
        }
        $cache = dirname($this->root).'/cache/test'.ZipRegistry::suffix($entries);
        $this->caches[] = $cache;
        $this->caches[] = $cache.'_production';

        return isset($entries['sample-zip']) ? $this->root.'/'.$entries['sample-zip']['directory'] : null;
    }

    private function restart(SecurityUser $user): void
    {
        self::ensureKernelShutdown();
        $this->client = self::createClient();
        $this->client->loginUser($user);
    }

    private function updateZip(): void
    {
        $page = $this->client->request('GET', '/admin/plugins/sample-zip/zip/update');
        self::assertResponseIsSuccessful();
        $form = $page->selectButton('Update plugin')->form();
        $form['plugin_upload[archive]']->upload($this->path);
        $form['plugin_upload[trusted]']->tick();
        $this->client->submit($form);
    }

    public function testUpdatePreservesStateAndRejectsBrokenReleases(): void
    {
        $user = $this->login();
        $this->archive();
        $this->submit();
        self::assertResponseStatusCodeSame(303);
        $first = $this->installedDirectory();
        $this->restart($user);
        $this->client->request('GET', '/admin/plugins');
        self::assertSelectorExists('#plugin-sample-zip a[href$="/zip/update"]');
        self::assertSelectorNotExists('#plugin-contact-form a[href*="/zip/"]');
        $remove = $this->client->request('GET', '/admin/plugins/sample-zip/zip/uninstall')->selectButton('Uninstall plugin')->form();
        $remove['form[confirm]']->tick();
        $manager = self::getContainer()->get(PluginManager::class);
        $manager->configure('sample-zip', 0, ['label' => 'Keep me']);
        $manager->enable('sample-zip', $manager->get('sample-zip')->version);
        $this->client->submit($remove);
        self::assertResponseStatusCodeSame(422);

        $this->updateZip();
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'newer release');
        $this->archive('', '1.0.0');
        $this->updateZip();
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'newer release');
        $this->archive('other', '1.3.0');
        $this->updateZip();
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'match the original plugin');
        $this->archive('', '1.3.0');
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($this->path));
        $zip->deleteName('sample/migrations/Version20991231123456.php');
        $zip->close();
        $this->updateZip();
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'previous migration');
        $this->archive('broken', '1.3.0');
        $this->updateZip();
        self::assertResponseStatusCodeSame(422);
        self::assertSame($first, $this->installedDirectory());
        self::assertSame('body {}', file_get_contents($this->assets.'/sample.css'));
        $this->archive('', '1.3.0');
        $this->updateZip();
        self::assertResponseRedirects('/admin/plugins#plugin-sample-zip', 303);
        $this->checkRetirement($first);
        self::assertSame('body {color: blue}', file_get_contents($this->assets.'/sample.css'));
        $this->installedDirectory();
        $storage = self::getContainer()->get('doctrine.migrations.dependency_factory')->getMetadataStorage();
        self::assertTrue($storage->getExecutedMigrations()->hasMigration(new Version('Sample\\Migrations\\Version20991231123457')));
        $this->assertInstalledRelease('1.3.0', true);
    }

    private function assertInstalledRelease(string $version, bool $enabled): void
    {
        $script = <<<'PHP'
            require 'tests/bootstrap.php';
            $kernel = new App\Kernel('test', true);
            $kernel->boot();
            $services = $kernel->getContainer()->get('test.service_container');
            $plugin = $services->get(Cms89\Cms\Plugins\Contracts\PluginManager::class)->get('sample-zip');
            echo json_encode([$plugin->pluginVersion, $plugin->enabled, $plugin->settings['label']]);
            PHP;
        $check = new Process([PHP_BINARY, '-r', $script], self::$kernel->getProjectDir(), ['APP_ENV' => 'test']);
        $check->mustRun();
        self::assertSame([$version, $enabled, 'Keep me'], json_decode($check->getOutput(), true));
    }

    #[RunInSeparateProcess]
    #[PreserveGlobalState(false)]
    public function testUninstallAndRestore(): void
    {
        $user = $this->login();
        $this->archive();
        $this->submit();
        self::assertResponseStatusCodeSame(303);
        $second = $this->installedDirectory();
        $this->restart($user);
        $manager = self::getContainer()->get(PluginManager::class);
        $manager->configure('sample-zip', 0, ['label' => 'Keep me']);
        $page = $this->client->request('GET', '/admin/plugins/sample-zip/zip/uninstall');
        $form = $page->selectButton('Uninstall plugin')->form();
        $this->client->submit($form);
        self::assertResponseStatusCodeSame(422);
        $form['form[confirm]']->tick();
        $invalid = $page->selectButton('Uninstall plugin')->form();
        $invalid['form[confirm]']->tick();
        $invalid['form[_token]'] = 'wrong';
        $this->client->submit($invalid);
        self::assertResponseStatusCodeSame(422);
        $fs = new Filesystem();
        // Simulate interruption just after the registry swap and before marker cleanup.
        $token = bin2hex(random_bytes(16));
        $fs->dumpFile($this->assets.'/.cms89-install', $token);
        $fs->dumpFile($this->root.'/.assets-sample-zip', hash_file('sha256', $this->path).':'.$token);
        $fs->dumpFile($this->assets.'/extra.txt', 'Keep this file');
        $this->client->submit($form);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'modified files');
        self::assertFileExists($this->assets.'/extra.txt');
        $fs->remove($this->assets.'/extra.txt');
        $this->client->submit($form);
        self::assertResponseRedirects('/admin/plugins', 303);
        self::assertNull($this->installedDirectory());
        self::assertDirectoryDoesNotExist($this->assets);
        self::assertNotSame('', ZipRegistry::suffix(json_decode(file_get_contents($this->root.'/installed.json'), true)));
        self::assertFileDoesNotExist($this->root.'/.assets-sample-zip');
        $this->checkRetirement($second);
        $stale = self::getContainer()->get(PluginManager::class);
        try {
            $stale->enable('sample-zip', $stale->get('sample-zip')->version);
            self::fail('A request using the previous kernel cannot enable a removed plugin.');
        } catch (PluginConflict) {
            self::assertFalse($stale->isEnabled('sample-zip'));
        }
        try {
            $stale->enable('contact-form', $stale->get('contact-form')->version);
            self::fail('A stale request must also recheck ZIP dependencies before changing a Composer plugin.');
        } catch (PluginConflict) {
            self::assertFalse($stale->isEnabled('contact-form'));
        }
        $this->restart($user);
        $this->client->request('GET', '/admin/plugins');
        self::assertSelectorNotExists('#plugin-sample-zip');
        self::assertSelectorExists('#plugin-contact-form');
        $this->submit();
        self::assertResponseStatusCodeSame(303);
        $this->assertInstalledRelease('1.2.3', false);
    }

    public function testComposerPluginsCannotBeManagedAsZip(): void
    {
        $this->login();
        foreach (['update', 'uninstall'] as $action) {
            $this->client->request('POST', '/admin/plugins/contact-form/zip/'.$action);
            self::assertResponseStatusCodeSame(404);
        }
    }

    private function matchRoute(string $path, string $expected): void
    {
        // router:match builds a fresh matcher and would miss stale compiled routes.
        $script = <<<'PHP'
            require 'tests/bootstrap.php';
            $kernel = new App\Kernel('test', false);
            $kernel->boot();
            $router = $kernel->getContainer()->get('router');
            echo $router->match($argv[1])['_route']."\n".$router->generate($argv[2]);
            PHP;
        $check = new Process([PHP_BINARY, '-r', $script, $path, $expected], self::$kernel->getProjectDir(), [
            'APP_ENV' => 'test',
            'APP_DEBUG' => '0',
            'APP_BUILD_DIR' => $this->path.'.build',
        ]);
        $check->mustRun();
        self::assertSame($expected."\n".$path, $check->getOutput());
    }

    public function testOriginalArchiveUpgradesALegacyReceiptEvenWhenActivationStillFails(): void
    {
        $this->login();
        $this->archive();
        $path = $this->root.'/.pending-sample-zip.json';
        $_ENV['CMS89_TEST_FAIL_ACTIVATION'] = '1';
        try {
            $this->submit();
            self::assertResponseStatusCodeSame(422);
            $record = json_decode(file_get_contents($path), true);
            self::assertSame('example/sample-zip', $record['package']);
            self::assertNotEmpty($record['hashes']);
            file_put_contents($path, json_encode(['sha256' => hash_file('sha256', $this->path), 'versions' => $record['versions']]));
            $this->submit();
            self::assertResponseStatusCodeSame(422);
            self::assertSame($record, json_decode(file_get_contents($path), true));
        } finally {
            unset($_ENV['CMS89_TEST_FAIL_ACTIVATION']);
        }
        $this->archive('', '1.3.0');
        $this->submit();
        self::assertResponseStatusCodeSame(303);
        self::assertFileDoesNotExist($path);
        $storage = self::getContainer()->get('doctrine.migrations.dependency_factory')->getMetadataStorage();
        self::assertTrue($storage->getExecutedMigrations()->hasMigration(new Version('Sample\\Migrations\\Version20991231123457')));
    }

    public function testRetryAllowsCorrectedCodeButProtectsCommittedMigrations(): void
    {
        $this->login();
        $this->archive();
        $original = file_get_contents($this->path);
        $_ENV['CMS89_TEST_FAIL_ACTIVATION'] = '1';
        try {
            $this->submit();
            self::assertResponseStatusCodeSame(422);
        } finally {
            unset($_ENV['CMS89_TEST_FAIL_ACTIVATION']);
        }
        $storage = self::getContainer()->get('doctrine.migrations.dependency_factory')->getMetadataStorage();
        self::assertTrue($storage->getExecutedMigrations()->hasMigration(new Version('Sample\\Migrations\\Version20991231123456')));
        self::assertFileExists($this->root.'/.pending-sample-zip.json');
        self::assertFileDoesNotExist($this->root.'/installed.json');
        self::assertDirectoryDoesNotExist($this->assets);

        $zip = new \ZipArchive();
        self::assertTrue($zip->open($this->path));
        $file = 'sample/migrations/Version20991231123456.php';
        $zip->addFromString($file, $zip->getFromName($file)."\n// Changed migration");
        $zip->close();
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertFileDoesNotExist($this->root.'/installed.json');

        file_put_contents($this->path, $original);
        self::assertTrue($zip->open($this->path));
        $file = 'sample/src/SampleZipBundle.php';
        $zip->addFromString($file, $zip->getFromName($file)."\n// Corrected activation code");
        $zip->close();
        self::assertNotSame(hash('sha256', $original), hash_file('sha256', $this->path));
        // A process can die between the public directory rename and the registry rename.
        $fs = new Filesystem();
        $fs->dumpFile($this->assets.'/sample.css', 'body {}');
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertFileExists($this->assets.'/sample.css');
        $token = bin2hex(random_bytes(16));
        $fs->dumpFile($this->assets.'/.cms89-install', $token);
        $fs->dumpFile($this->root.'/.assets-sample-zip', hash('sha256', $original).':'.$token);
        $fs->dumpFile($this->assets.'/sample.css', 'foreign content');
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertSame('foreign content', file_get_contents($this->assets.'/sample.css'));
        $fs->dumpFile($this->assets.'/sample.css', 'body {}');
        $this->submit();
        self::assertResponseRedirects('/admin/plugins#plugin-sample-zip', 303);
        self::assertFileDoesNotExist($this->root.'/.pending-sample-zip.json');
        self::assertFileExists($this->assets.'/sample.css');
        self::assertFileDoesNotExist($this->assets.'/.cms89-install');
        self::assertFileDoesNotExist($this->root.'/.assets-sample-zip');
    }

    #[RunInSeparateProcess]
    #[PreserveGlobalState(false)]
    public function testInterruptedFirstAssetPublicationMustBeResumedBeforeUninstall(): void
    {
        $user = $this->login();
        $this->archive('no-assets');
        $this->submit();
        self::assertResponseStatusCodeSame(303);
        self::assertDirectoryDoesNotExist($this->assets);
        $previous = $this->installedDirectory();
        $this->restart($user);

        $this->archive('', '1.3.0');
        $token = bin2hex(random_bytes(16));
        $fs = new Filesystem();
        $fs->dumpFile($this->assets.'/sample.css', 'body {color: blue}');
        $fs->dumpFile($this->assets.'/.cms89-install', $token);
        $fs->dumpFile($this->root.'/.assets-sample-zip', hash_file('sha256', $this->path).':'.$token);

        $page = $this->client->request('GET', '/admin/plugins/sample-zip/zip/uninstall');
        $form = $page->selectButton('Uninstall plugin')->form();
        $form['form[confirm]']->tick();
        $this->client->submit($form);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'interrupted');
        self::assertSame($previous, $this->installedDirectory());
        self::assertFileExists($this->assets.'/sample.css');

        $this->updateZip();
        self::assertResponseRedirects('/admin/plugins#plugin-sample-zip', 303);
        self::assertFileDoesNotExist($this->root.'/.assets-sample-zip');
        $this->checkRetirement($previous);
        self::assertNotSame($previous, $this->installedDirectory());
        self::assertSame('body {color: blue}', file_get_contents($this->assets.'/sample.css'));
    }

    #[RunInSeparateProcess]
    #[PreserveGlobalState(false)]
    public function testRetryUpdateReusesPublishedAssetsFromARepackedArchive(): void
    {
        $user = $this->login();
        $this->archive();
        $this->submit();
        self::assertResponseStatusCodeSame(303);
        $previous = $this->installedDirectory();
        $this->restart($user);
        $this->archive('', '1.3.0');
        $token = bin2hex(random_bytes(16));
        file_put_contents($this->assets.'/sample.css', 'body {color: blue}');
        file_put_contents($this->assets.'/.cms89-install', $token);
        file_put_contents($this->root.'/.assets-sample-zip', hash_file('sha256', $this->path).':'.$token);
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($this->path));
        $zip->addFromString('sample/README.md', 'Repacked');
        $zip->close();
        $this->updateZip();
        self::assertResponseRedirects('/admin/plugins#plugin-sample-zip', 303);
        self::assertSame('body {color: blue}', file_get_contents($this->assets.'/sample.css'));
        self::assertFileDoesNotExist($this->assets.'/.cms89-install');
        self::assertFileDoesNotExist($this->root.'/.assets-sample-zip');
        $this->checkRetirement($previous);
    }

    #[RunInSeparateProcess]
    #[PreserveGlobalState(false)]
    public function testRootAndLibraryConflictsRejectZipUploads(): void
    {
        $this->login();
        $this->archive();
        $data = InstalledVersions::getAllRawData()[0];
        $fs = new Filesystem();
        foreach (['project', 'library'] as $type) {
            $path = $this->path.'.build/'.$type;
            $name = 'example/'.$type;
            $fs->dumpFile($path.'/composer.json', json_encode(['name' => $name, 'conflict' => ['example/sample-zip' => '<2']]));
            $entry = ['name' => $name, 'type' => $type, 'install_path' => $path] + $data['root'];
            InstalledVersions::reload(['root' => 'project' === $type ? $entry : $data['root'], 'versions' => [$name => $entry + ['dev_requirement' => false]]]);
            $this->submit();
            self::assertResponseStatusCodeSame(422);
            self::assertSelectorTextContains('.form-errors', 'conflicts with '.$name);
            self::assertFileDoesNotExist($this->root.'/installed.json');
        }
    }

    #[RunInSeparateProcess]
    #[PreserveGlobalState(false)]
    public function testMetapackageConflictsRejectZipUploadsWithoutAnInstallPath(): void
    {
        $this->login();
        $this->archive();
        $vendor = $this->path.'.build';
        (new Filesystem())->dumpFile($vendor.'/composer/installed.json', json_encode(['packages' => [
            ['name' => 'example/advisories', 'type' => 'metapackage', 'conflict' => ['example/sample-zip' => '<2']],
        ]]));
        $loader = new ClassLoader($vendor);
        $loader->register();
        try {
            $this->submit();
            self::assertResponseStatusCodeSame(422);
            self::assertSelectorTextContains('.form-errors', 'conflicts with example/advisories');
            self::assertFileDoesNotExist($this->root.'/installed.json');
        } finally {
            $loader->unregister();
        }
    }

    public function testComposerChecksInstalledZipRequirementsAfterVendorChanges(): void
    {
        $this->login();
        $this->archive();
        $this->submit();
        self::assertResponseStatusCodeSame(303);
        $path = $this->installedDirectory().'/composer.json';
        $manifest = json_decode(file_get_contents($path), true);
        $manifest['require']['example/no-longer-installed'] = '^1.0';
        file_put_contents($path, json_encode($manifest));
        $check = new Process([PHP_BINARY, 'bin/console', 'cms89:plugins:check'], self::$kernel->getProjectDir(), ['APP_ENV' => 'test']);
        self::assertSame(1, $check->run());
        self::assertStringContainsString('example/no-longer-installed', $check->getOutput());
    }

    public function testRegisteredMigrationOutsideTheSupportedDirectoryStopsPublication(): void
    {
        $this->login();
        $this->archive();
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($this->path));
        $migration = 'Version20991231123456.php';
        $zip->renameName('sample/migrations/'.$migration, 'sample/src/Migrations/'.$migration);
        $bundle = 'sample/src/SampleZipBundle.php';
        // The installer itself must detect the missing schema, even without an activation check.
        $zip->addFromString($bundle, str_replace(
            ["'/migrations'", 'PluginActivationCheck'],
            ["'/src/Migrations'", 'PluginProvider'],
            $zip->getFromName($bundle),
        ));
        $zip->close();
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.plugin-upload', 'directly under migrations/');
        self::assertFileDoesNotExist($this->root.'/installed.json');
        self::assertFileDoesNotExist($this->root.'/.pending-sample-zip.json');
        self::assertDirectoryDoesNotExist($this->assets);
    }

    public function testSkippedMigrationCannotPublishAnUnupgradableRelease(): void
    {
        $this->login();
        $this->archive('', '1.3.0');
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($this->path));
        $file = 'sample/migrations/Version20991231123457.php';
        $zip->addFromString($file, str_replace('void {}', 'void { $this->skipIf(true, "Not applicable"); }', $zip->getFromName($file)));
        $zip->close();
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertFileDoesNotExist($this->root.'/installed.json');
        self::assertFileExists($this->root.'/.pending-sample-zip.json');
        $this->archive('', '1.3.0');
        $this->submit();
        self::assertResponseStatusCodeSame(303);
    }

    public function testUnusableSettingsRouteStopsPublicationBeforeMigrations(): void
    {
        $this->login();
        $this->archive();
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($this->path));
        $bundle = 'sample/src/SampleZipBundle.php';
        $zip->addFromString($bundle, str_replace("'Test plugin', 1", "'Test plugin', 1, settingsRoute: 'sample_home'", $zip->getFromName($bundle)));
        $routes = 'sample/config/routes.php';
        $zip->addFromString($routes, str_replace('/sample-zip', '/sample-zip/{id}', $zip->getFromName($routes)));
        $zip->close();
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'settings route');
        self::assertFileDoesNotExist($this->root.'/.pending-sample-zip.json');
        self::assertFileDoesNotExist($this->root.'/installed.json');
        self::assertDirectoryDoesNotExist($this->assets);
        $storage = self::getContainer()->get('doctrine.migrations.dependency_factory')->getMetadataStorage();
        self::assertFalse($storage->getExecutedMigrations()->hasMigration(new Version('Sample\\Migrations\\Version20991231123456')));
    }

    public function testCycleIsReportedBeforeAnyMigration(): void
    {
        $this->login();
        $this->archive();
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($this->path));
        $file = 'sample/src/SampleZipBundle.php';
        $source = str_replace("'Test plugin', 1", "'Test plugin', 1, ['other']", $zip->getFromName($file));
        $source = str_replace('->set(self::class)', "->set(Other::class)->tag('cms89.plugin'); \$configurator->services()->set(self::class)", $source);
        $zip->addFromString($file, $source.<<<'PHP'

            final class Other implements \Cms89\Cms\Plugins\Contracts\PluginProvider {
                public function definition(): PluginDefinition { return new PluginDefinition('other', 'Other', 'example/other', '', 1, ['sample-zip']); }
                public function normalizeSettings(array $settings): array { return $settings; }
            }
            PHP);
        $zip->close();
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('body', 'Circular plugin dependency: other -> sample-zip -> other.');
        // Removing the cycle still leaves an undeclared second plugin.
        self::assertTrue($zip->open($this->path));
        $zip->addFromString($file, str_replace("'Test plugin', 1, ['other']", "'Test plugin', 1", $zip->getFromName($file)));
        $zip->close();
        $this->submit();
        self::assertResponseStatusCodeSame(422);
        self::assertFileDoesNotExist($this->root.'/.pending-sample-zip.json');
        self::assertFileDoesNotExist($this->root.'/installed.json');
        $storage = self::getContainer()->get('doctrine.migrations.dependency_factory')->getMetadataStorage();
        self::assertFalse($storage->getExecutedMigrations()->hasMigration(new Version('Sample\\Migrations\\Version20991231123456')));
    }

    public function testInvalidArchivesAndFailedBootLeaveNoPlugin(): void
    {
        $this->login();
        foreach (['traversal', 'symlink', 'api', 'api4', 'composer', 'broken'] as $problem) {
            $this->archive($problem);
            $this->submit();
            self::assertResponseStatusCodeSame(422);
            self::assertFileDoesNotExist($this->root.'/installed.json');
            self::assertDirectoryDoesNotExist($this->assets);
            self::assertSame([], glob($this->root.'/*'));
        }
    }

    public function testOperatorCanDisableUploads(): void
    {
        $this->login();
        $previous = $_ENV['CMS89_PLUGIN_UPLOADS'];
        try {
            $_ENV['CMS89_PLUGIN_UPLOADS'] = $_SERVER['CMS89_PLUGIN_UPLOADS'] = '0';
            $this->client->request('GET', '/admin/plugins');
            self::assertSelectorNotExists('.plugin-upload');
            $this->client->request('POST', '/admin/plugins/upload');
            self::assertResponseStatusCodeSame(403);
        } finally {
            $_ENV['CMS89_PLUGIN_UPLOADS'] = $_SERVER['CMS89_PLUGIN_UPLOADS'] = $previous;
        }
    }

    public function testEditorCannotUpload(): void
    {
        $this->login('editor');
        foreach (['upload', 'sample-zip/zip/update', 'sample-zip/zip/uninstall'] as $path) {
            $this->client->request('POST', '/admin/plugins/'.$path);
            self::assertResponseStatusCodeSame(403);
        }
    }

    public function testRequiresCsrfAndTrust(): void
    {
        $this->login();
        $this->archive();
        $this->submit(false);
        self::assertResponseStatusCodeSame(422);
        $this->submit(true, false);
        self::assertResponseStatusCodeSame(422);
        self::assertFileDoesNotExist($this->root.'/installed.json');
    }

    private function login(string $role = 'admin'): SecurityUser
    {
        $user = new User('example@example.test', 'unused-hash', $role);
        self::getContainer()->get(UserRepository::class)->save($user);
        $this->client->loginUser($security = new SecurityUser($user));

        return $security;
    }

    private function submit(bool $trusted = true, bool $csrf = true): void
    {
        $page = $this->client->request('GET', '/admin/plugins');
        $form = $page->selectButton('Install plugin')->form();
        $form['plugin_upload[archive]']->upload($this->path);
        if ($trusted) {
            $form['plugin_upload[trusted]']->tick();
        }
        if (!$csrf) {
            $form['plugin_upload[_token]'] = 'wrong';
        }
        $this->client->submit($form);
    }

    private function archive(string $problem = '', string $version = '1.2.3'): void
    {
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($this->path, \ZipArchive::CREATE | \ZipArchive::OVERWRITE));
        $zip->addFromString('sample/plugin.json', json_encode(['id' => 'sample-zip', 'bundle' => 'Sample\\SampleZipBundle', 'version' => $version]));
        $zip->addFromString('sample/composer.json', json_encode([
            'name' => match ($problem) {
                'composer' => 'cms89/contact-form', 'other' => 'example/other', default => 'example/sample-zip',
            },
            'type' => 'symfony-bundle',
            'require' => ['cms89/plugin-api' => match ($problem) {
                'api' => '^99', 'api4' => '^4.0', default => '^1.0',
            }],
            'autoload' => ['psr-4' => ['Sample\\' => 'src/']],
        ]));
        $zip->addFromString('sample/migrations/Version20991231123456.php', <<<'MIGRATION'
            <?php
            namespace Sample\Migrations;
            final class Version20991231123456 extends \Doctrine\Migrations\AbstractMigration {
                public function up(\Doctrine\DBAL\Schema\Schema $schema): void {}
            }
            MIGRATION);
        $zip->addFromString('sample/config/routes.php', <<<'ROUTES'
            <?php
            use Symfony\Component\Routing\Loader\Configurator\RoutingConfigurator;
            return static function (RoutingConfigurator $routes): void {
                $routes->add('sample_home', '/sample-zip');
                $routes->add('sample_settings', '/sample-zip/settings/{plugins}')->defaults(['plugins' => 'main']);
            };
            ROUTES);
        if ('1.2.3' !== $version) {
            $zip->addFromString('sample/migrations/Version20991231123457.php', <<<'MIGRATION'
                <?php
                namespace Sample\Migrations;
                final class Version20991231123457 extends \Doctrine\Migrations\AbstractMigration {
                    public function up(\Doctrine\DBAL\Schema\Schema $schema): void {}
                }
                MIGRATION);
        }
        if ('no-assets' !== $problem) {
            $zip->addFromString('sample/public/sample.css', '1.2.3' === $version ? 'body {}' : 'body {color: blue}');
        }
        if ('traversal' === $problem) {
            $zip->addFromString('sample/../escape.php', '');
        }
        if ('symlink' === $problem) {
            $zip->setExternalAttributesName('sample/public/sample.css', \ZipArchive::OPSYS_UNIX, 0120777 << 16);
        }
        $zip->addFromString('sample/src/SampleZipBundle.php', 'broken' === $problem ? '<?php invalid syntax' : <<<'BUNDLE'
            <?php
            namespace Sample;
            use Cms89\Cms\Ai\Contracts\{AiUsageDefinition,AiUsageProvider};
            use Cms89\Cms\Identity\Contracts\MemberNavigationProvider;
            use Cms89\Cms\Plugins\Contracts\{PluginBundle,PluginDefinition,PluginActivationCheck};
            use Doctrine\Migrations\DependencyFactory;
            use Doctrine\Migrations\Version\Version;
            use function Symfony\Component\DependencyInjection\Loader\Configurator\service;
            use Symfony\Component\DependencyInjection\ContainerBuilder;
            use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
            use Symfony\Component\HttpKernel\Bundle\AbstractBundle;
            final class SampleZipBundle extends AbstractBundle implements PluginBundle, PluginActivationCheck, AiUsageProvider, MemberNavigationProvider {
                private DependencyFactory $migrations;
                public function setMigrations(DependencyFactory $migrations): void { $this->migrations = $migrations; }
                public function enableProblem(array $settings): ?string {
                    $storage = $this->migrations->getMetadataStorage();
                    if (!$storage->getExecutedMigrations()->hasMigration(new Version('Sample\\Migrations\\Version20991231123456'))) {
                        throw new \LogicException('The activation check ran before migration.');
                    }
                    if (getenv('CMS89_TEST_FAIL_ACTIVATION')) {
                        throw new \LogicException('Simulated failure after commit.');
                    }

                    return null;
                }
                public function pluginId(): string { return 'sample-zip'; }
                public function prependExtension(ContainerConfigurator $configurator, ContainerBuilder $container): void {
                    $container->prependExtensionConfig('doctrine_migrations', ['migrations_paths' => [
                        'Sample\\Migrations' => $this->getPath().'/migrations',
                    ]]);
                }
                public function loadExtension(array $config, ContainerConfigurator $configurator, ContainerBuilder $container): void {
                    $configurator->services()->set(self::class)->tag('cms89.plugin')
                        ->tag('app.plugin_ai_usage')->tag('app.member_navigation')
                        ->call('setMigrations', [service('doctrine.migrations.dependency_factory')]);
                }
                public function aiUsage(): AiUsageDefinition { return new AiUsageDefinition('sample-zip', 'Sample ZIP usage'); }
                public function links(): array {
                    return isset($_ENV['CMS89_TEST_BAD_ROUTE']) ? [
                        ['label' => 'Broken link', 'route' => 'admin_plugin_zip'],
                        ['label' => 'Sample link', 'route' => 'sample_home'],
                    ] : [];
                }
                public function definition(): PluginDefinition {
                    if (isset($_ENV['CMS89_TEST_FILTER_ROUTE'])) {
                        return new PluginDefinition('sample-zip', 'Sample ZIP', 'example/sample-zip', 'Changed', 1, settingsRoute: 'sample_settings');
                    }
                    if (isset($_ENV['CMS89_TEST_BAD_ROUTE'])) {
                        return new PluginDefinition('sample-zip', 'Sample ZIP', 'example/sample-zip', 'Changed', 1, settingsRoute: 'admin_plugin_zip');
                    }
                    if (isset($_ENV['CMS89_TEST_CYCLE'])) {
                        return new PluginDefinition('sample-zip', 'Sample ZIP', 'example/sample-zip', 'Changed', 1, ['sample-zip']);
                    }

                    return new PluginDefinition('sample-zip', 'Sample ZIP', 'example/sample-zip', 'Test plugin', 1);
                }
                public function normalizeSettings(array $settings): array { return $settings; }
            }
            BUNDLE);
        $zip->close();
    }
}
