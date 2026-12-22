<?php

declare(strict_types=1);

namespace App\Tests\Themes\Application\Packages;

use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Cms89\Cms\Themes\Infrastructure\Packages\DirectoryThemeCatalog;
use Cms89\Cms\Themes\Infrastructure\Packages\DirectoryThemeDeveloperTools;
use Cms89\Cms\Themes\Infrastructure\Packages\ThemeDirectories;
use Cms89\Cms\Themes\Infrastructure\Packages\ThemeManifest;
use Cms89\Cms\Themes\Infrastructure\Packages\ZipThemePackages;
use Cms89\Cms\Themes\Infrastructure\Rendering\ThemeAssets;
use Cms89\Cms\Themes\Infrastructure\Rendering\ThemeSandboxFactory;
use Cms89\Cms\Themes\Infrastructure\Rendering\ValidatedThemeTemplates;
use Cms89\Cms\Themes\UI\Console\PackThemeCommand;
use Cms89\Cms\Themes\UI\Console\ValidateThemeCommand;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Tester\CommandTester;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;
use Symfony\Component\Routing\Generator\UrlGenerator;
use Symfony\Component\Routing\RequestContext;
use Symfony\Component\Routing\Route;
use Symfony\Component\Routing\RouteCollection;

final class ThemeDeveloperToolsTest extends KernelTestCase
{
    private string $directory;
    private string $source;
    private Filesystem $files;
    private DirectoryThemeDeveloperTools $tools;
    private ValidatedThemeTemplates $validator;
    private LockFactory $locks;

    protected function setUp(): void
    {
        $this->directory = sys_get_temp_dir().'/cms89-theme-tools-'.bin2hex(random_bytes(8));
        $this->source = $this->directory.'/source';
        $this->files = new Filesystem();
        $routes = new RouteCollection();
        $routes->add('theme_asset', new Route('/themes/{id}/{fingerprint}/{path}'));
        $this->validator = new ValidatedThemeTemplates(new ThemeSandboxFactory(new ThemeAssets(new UrlGenerator($routes, new RequestContext())), $this->directory.'/cache'), self::getContainer()->get(ThemeAreaConfiguration::class));
        $this->locks = new LockFactory(new InMemoryStore());
        $this->tools = new DirectoryThemeDeveloperTools(new ThemeManifest(), $this->validator, $this->files, $this->locks);
        $this->fixture($this->source);
    }

    protected function tearDown(): void
    {
        if (isset($this->directory)) {
            $this->files->remove($this->directory);
        }
        parent::tearDown();
    }

    public function testValidateCommandChecksDirectoryAndActualSandboxCapabilities(): void
    {
        $command = new CommandTester(new ValidateThemeCommand($this->tools));
        self::assertSame(Command::SUCCESS, $command->execute(['source' => $this->source], ['interactive' => false]));
        self::assertStringContainsString('Developer Sample', $command->getDisplay());
        self::assertStringContainsString('valid for theme API 1', $command->getDisplay());
        $this->files->dumpFile($this->source.'/templates/page.html.twig', '{{ constant("PHP_VERSION") }}');
        self::assertSame(Command::FAILURE, $command->execute(['source' => $this->source], ['interactive' => false]));
        self::assertStringContainsString('not allowed', $command->getDisplay());
    }

    public function testValidatorRejectsUnavailableAreaBlocks(): void
    {
        $path = $this->source.'/theme.json';
        $manifest = json_decode(file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);
        $manifest['areas']['sidebar'] = ['label' => 'Sidebar', 'allowedBlocks' => ['missing.block'], 'maxBlocks' => 1];
        $this->files->dumpFile($path, json_encode($manifest, JSON_THROW_ON_ERROR));

        $command = new CommandTester(new ValidateThemeCommand($this->tools));
        self::assertSame(Command::FAILURE, $command->execute(['source' => $this->source]));
        self::assertStringContainsString('block is not available', $command->getDisplay());
    }

    public function testPackCommandCreatesAnUploadableZipContainingOnlyValidatedThemeFiles(): void
    {
        $output = $this->directory.'/packages/developer-sample.zip';
        $command = new CommandTester(new PackThemeCommand($this->tools));
        self::assertSame(Command::SUCCESS, $command->execute(['source' => $this->source, 'target' => $output], ['interactive' => false]));
        self::assertStringContainsString('Packed Developer Sample 1.0.0', $command->getDisplay());
        self::assertFileExists($output);
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($output));
        self::assertSame(3, $zip->numFiles);
        self::assertNotFalse($zip->getFromName('theme.json'));
        self::assertSame('<article>{{ page.title }}</article>', $zip->getFromName('templates/page.html.twig'));
        $zip->close();
        $paths = new ThemeDirectories($this->directory.'/bundled', $this->directory.'/installed');
        $catalog = new DirectoryThemeCatalog($paths, new ThemeManifest());
        $installed = (new ZipThemePackages($paths, new ThemeManifest(), $catalog, $this->validator, $this->files))->install($output);
        self::assertSame('developer-sample', $installed->id);
        self::assertSame($this->tools->validateDirectory($this->source)->fingerprint, $installed->fingerprint);
        self::assertSame([], glob($this->directory.'/packages/.cms89-theme-*'));
    }

    public function testExistingOutputIsNeverOverwrittenAndFailureReturnsNonzeroExitStatus(): void
    {
        $output = $this->directory.'/existing.zip';
        $this->files->dumpFile($output, 'Keep this file.');
        $command = new CommandTester(new PackThemeCommand($this->tools));
        self::assertSame(Command::FAILURE, $command->execute(['source' => $this->source, 'target' => $output], ['interactive' => false]));
        self::assertSame('Keep this file.', file_get_contents($output));
        self::assertStringContainsString('already exists', $command->getDisplay());
    }

    public function testInvalidSourceFailsBeforeCreatingOutputDirectories(): void
    {
        $this->files->dumpFile($this->source.'/assets/payload.php', '<?php echo 1;');
        $output = $this->directory.'/not-created/output.zip';
        $command = new CommandTester(new PackThemeCommand($this->tools));
        self::assertSame(Command::FAILURE, $command->execute(['source' => $this->source, 'target' => $output], ['interactive' => false]));
        self::assertDirectoryDoesNotExist(dirname($output));
        self::assertFileDoesNotExist($output);
    }

    public function testOutputInsideSourceOrThroughASymlinkIntoSourceIsRejected(): void
    {
        $alias = $this->directory.'/source-alias';
        $this->files->symlink($this->source, $alias);
        foreach ([$this->source.'/theme.zip', $alias.'/theme.zip'] as $output) {
            try {
                $this->tools->pack($this->source, $output);
                self::fail('The output ZIP must not pollute the source directory.');
            } catch (ThemeInvalid $error) {
                self::assertStringContainsString('outside the source', $error->getMessage());
                self::assertFileDoesNotExist($output);
            }
        }
    }

    public function testHighlyCompressibleSourceIsPackedWithinUploadCompressionRules(): void
    {
        $this->files->dumpFile($this->source.'/assets/theme.css', '/*'.str_repeat('a', 200000).'*/');
        $output = $this->directory.'/compressible.zip';
        $this->tools->pack($this->source, $output);
        $paths = new ThemeDirectories($this->directory.'/bundled', $this->directory.'/installed');
        $catalog = new DirectoryThemeCatalog($paths, new ThemeManifest());
        $installed = (new ZipThemePackages($paths, new ThemeManifest(), $catalog, $this->validator, $this->files))->install($output);
        self::assertSame('developer-sample', $installed->id);
        self::assertSame(file_get_contents($this->source.'/assets/theme.css'), file_get_contents($installed->directory.'/assets/theme.css'));
    }

    public function testFingerprintIncludesUnambiguousBinaryFileBoundaries(): void
    {
        $other = $this->directory.'/other-source';
        $this->fixture($other);
        $this->files->dumpFile($this->source.'/assets/a.woff2', 'wOF2A');
        $this->files->dumpFile($this->source.'/assets/b.woff2', 'wOF2B');
        $this->files->dumpFile($other.'/assets/a.woff2', "wOF2Aassets/b.woff2\0wOF2B");
        $manifest = new ThemeManifest();
        self::assertNotSame($manifest->read($this->source, false)->fingerprint, $manifest->read($other, false)->fingerprint);
    }

    public function testMissingSourceAndInvalidTargetHaveReadableErrors(): void
    {
        $command = new CommandTester(new ValidateThemeCommand($this->tools));
        self::assertSame(Command::FAILURE, $command->execute(['source' => $this->directory.'/missing'], ['interactive' => false]));
        self::assertStringContainsString('existing theme directory', $command->getDisplay());
        $command = new CommandTester(new PackThemeCommand($this->tools));
        self::assertSame(Command::FAILURE, $command->execute(['source' => $this->source, 'target' => $this->directory.'/wrong.txt'], ['interactive' => false]));
        self::assertStringContainsString('ending in .zip', $command->getDisplay());
    }

    private function fixture(string $source): void
    {
        $this->files->dumpFile($source.'/theme.json', json_encode(['apiVersion' => 1, 'id' => 'developer-sample', 'name' => 'Developer Sample', 'version' => '1.0.0', 'templates' => ['page' => 'templates/page.html.twig'], 'styles' => ['assets/theme.css']], JSON_THROW_ON_ERROR));
        $this->files->dumpFile($source.'/assets/theme.css', 'body{color:var(--theme-text)}');
        $this->files->dumpFile($source.'/templates/page.html.twig', '<article>{{ page.title }}</article>');
    }
}
