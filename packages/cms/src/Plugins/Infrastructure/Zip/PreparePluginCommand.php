<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Zip;

use Cms89\Cms\Plugins\Contracts\PluginBundle;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Plugins\Infrastructure\Composer\CheckPluginsCommand;
use Cms89\Cms\Shared\Http\OptionalRoute;
use Doctrine\Migrations\DependencyFactory;
use Doctrine\Migrations\MigratorConfiguration;
use Doctrine\Migrations\Version\Direction;
use Doctrine\Migrations\Version\Version;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpKernel\KernelInterface;
use Symfony\Component\Routing\RouterInterface;

#[AsCommand(name: 'cms89:plugins:prepare', hidden: true)]
final readonly class PreparePluginCommand
{
    public const SETTINGS_ROUTE_ERROR = 'The plugin settings route must exist and work without required parameters.';
    public const MIGRATION_LAYOUT_ERROR = 'Place all plugin migrations directly under migrations/ in the ZIP.';

    /** @param iterable<PluginProvider> $providers */
    public function __construct(
        private KernelInterface $kernel,
        private PluginManager $plugins,
        private RouterInterface $router,
        private OptionalRoute $routes,
        private CheckPluginsCommand $check,
        #[AutowireIterator('cms89.plugin')]
        private iterable $providers,
        #[Autowire(service: 'doctrine.migrations.dependency_factory')]
        private DependencyFactory $migrations,
    ) {
    }

    public function __invoke(OutputInterface $output): int
    {
        $directory = getenv('CMS89_PLUGIN_CANDIDATE');
        if (!$directory || !$this->kernel instanceof ZipPluginHost) {
            return 1;
        }
        $registry = $this->kernel->zipPlugins();
        if (!preg_match('/^[a-f0-9]{32}$/D', $directory) || !is_file($registry->root.'/'.$directory.'/candidate.json')) {
            return 1;
        }
        if (0 !== ($this->check)($output)) {
            return 1;
        }
        $expected = json_decode((string) getenv('CMS89_PLUGIN_EXPECTED'), true, flags: JSON_THROW_ON_ERROR);
        $actual = [];
        foreach ($this->providers as $provider) {
            $actual[] = $provider->definition()->id;
        }
        sort($expected);
        sort($actual);
        if ($actual !== $expected) {
            throw new \RuntimeException('A ZIP must register exactly the plugin declared in its manifest.');
        }
        $removed = getenv('CMS89_PLUGIN_REMOVE');
        if ($removed) {
            $pending = $registry->pendingFile($removed);
            if (is_file($pending)) {
                $record = json_decode(file_get_contents($pending), true, 16, JSON_THROW_ON_ERROR);
                $known = $registry->history($removed)['migrations'] ?? [];
                $executed = $this->migrations->getMetadataStorage()->getExecutedMigrations();
                foreach (array_diff_key($record['versions'], $known) as $version) {
                    if ($executed->hasMigration(new Version($version))) {
                        throw new \RuntimeException('Finish the interrupted migration before uninstalling.');
                    }
                }
            }
            $this->router->getRouteCollection();
            foreach ($this->plugins->all() as $plugin) {
                if ($plugin->id === $removed || in_array($removed, $plugin->requires, true)) {
                    throw new \RuntimeException('A remaining plugin still needs this bundle.');
                }
            }
            $output->writeln('prepared:'.$directory);

            return 0;
        }
        $id = getenv('CMS89_PLUGIN_ID');
        if (!$id || ($registry->entries[$id]['directory'] ?? null) !== $directory) {
            return 1;
        }
        $entry = $registry->entries[$id];
        $name = substr($entry['bundle'], strlen($entry['namespace']));
        $bundle = $this->kernel->getBundle($name);
        if (!$bundle instanceof PluginBundle || $bundle::class !== $entry['bundle'] || $bundle->pluginId() !== $id) {
            throw new \RuntimeException('The bundle does not match the manifest.');
        }
        $this->router->getRouteCollection();
        foreach ($this->providers as $provider) {
            $definition = $provider->definition();
            if ($definition->id === $id && $definition->package === $entry['package'] && PluginManager::API_VERSION === $definition->apiVersion) {
                if (null !== $definition->settingsRoute && null === $this->routes->generate($definition->settingsRoute)) {
                    $output->writeln(self::SETTINGS_ROUTE_ERROR);

                    return 1;
                }
                $root = $registry->root.'/'.$directory;
                $registered = $this->registeredMigrations($root);
                if (null === $registered) {
                    $output->writeln(self::MIGRATION_LAYOUT_ERROR);

                    return 1;
                }
                $this->migrate($entry['package'], $entry['bundle'], $root.'/migrations', $registry->pendingFile($id), $registry->history($id)['migrations'] ?? [], $registered);
                // Activation checks may query tables created by the plugin.
                foreach ($this->plugins->all() as $plugin) {
                    if ($plugin->id === $id && $plugin->enabled && !$plugin->compatible) {
                        throw new \RuntimeException('The updated plugin is not ready to stay enabled.');
                    }
                }
                $output->writeln('prepared:'.$directory);

                return 0;
            }
        }

        throw new \RuntimeException('No matching provider for the current plugin API.');
    }

    /** @return array<string,Version>|null Null if the ZIP cannot track every migration by filename. */
    private function registeredMigrations(string $root): ?array
    {
        $root = realpath($root) ?: throw new \RuntimeException('Missing plugin directory.');
        $path = $root.\DIRECTORY_SEPARATOR.'migrations';
        $registered = [];
        foreach ($this->migrations->getMigrationPlanCalculator()->getMigrations()->getItems() as $migration) {
            $file = (new \ReflectionClass($migration->getMigration()))->getFileName();
            if (!$file || !str_starts_with($file, $root.\DIRECTORY_SEPARATOR)) {
                continue;
            }
            if (dirname($file) !== $path || isset($registered[basename($file)])) {
                return null;
            }
            $registered[basename($file)] = $migration->getVersion();
        }
        $files = array_map('basename', glob($path.'/*.php') ?: []);
        if (array_diff($files, array_keys($registered))) {
            throw new \RuntimeException('Expected registered Doctrine migrations.');
        }

        return $registered;
    }

    /**
     * @param array<string,string>  $known
     * @param array<string,Version> $registered
     */
    private function migrate(string $package, string $bundle, string $path, string $pending, array $known, array $registered): void
    {
        if (!$registered && !$known && !is_file($pending)) {
            return;
        }
        $calculator = $this->migrations->getMigrationPlanCalculator();
        $storage = $this->migrations->getMetadataStorage();
        $storage->ensureInitialized();
        $executed = $storage->getExecutedMigrations();

        // The parent checked the contents against the previous release before boot.
        foreach ($known as $file => $hash) {
            if (!isset($registered[$file]) || !$executed->hasMigration($registered[$file]) || hash_file('sha256', $path.'/'.$file) !== $hash) {
                throw new \RuntimeException('The installed migration history does not match the database.');
            }
            unset($registered[$file]);
        }

        // A crash after a commit must not let an unrelated package claim old versions.
        $digest = getenv('CMS89_PLUGIN_DIGEST');
        if (!$digest || !preg_match('/^[a-f0-9]{64}$/D', $digest)) {
            throw new \RuntimeException('Missing plugin archive digest.');
        }
        $record = [
            'package' => $package,
            'bundle' => $bundle,
            'versions' => array_map('strval', $registered),
            'hashes' => array_intersect_key(ZipRegistry::migrationHashes(dirname($path)), $registered),
        ];
        $previous = is_file($pending) ? json_decode(file_get_contents($pending), true, 16, JSON_THROW_ON_ERROR) : null;
        $owned = [];
        foreach (array_diff_key($previous['versions'] ?? [], $known) as $file => $name) {
            if (!$executed->hasMigration(new Version($name))) {
                continue;
            }
            $matches = isset($previous['sha256'])
                ? $previous['sha256'] === $digest
                : $previous['package'] === $package && $previous['bundle'] === $bundle
                    && $previous['hashes'][$file] === ($record['hashes'][$file] ?? null);
            if (!$matches || ($record['versions'][$file] ?? null) !== $name) {
                throw new \RuntimeException('Keep the original plugin identity and all committed migrations unchanged.');
            }
            $owned[$file] = true;
        }
        $versions = [];
        foreach ($registered as $file => $version) {
            if (!$executed->hasMigration($version)) {
                $versions[] = $version;
            } elseif (!isset($owned[$file])) {
                throw new \RuntimeException('Migration version already belongs to another installation.');
            }
        }
        // Upgrade legacy receipts even if activation fails again after the original ZIP is verified.
        if ($versions || ($owned && isset($previous['sha256']))) {
            (new Filesystem())->dumpFile($pending, json_encode($record, JSON_THROW_ON_ERROR));
        }
        if ($versions) {
            $plan = $calculator->getPlanForVersions($versions, Direction::UP);
            $transactional = array_all($plan->getItems(), static fn ($item) => $item->getMigration()->isTransactional());
            $this->migrations->getMigrator()->migrate($plan, (new MigratorConfiguration())->setAllOrNothing($transactional));
            // Doctrine can return successfully after skipIf() without recording the version.
            $completed = $storage->getExecutedMigrations();
            foreach ($versions as $version) {
                if (!$completed->hasMigration($version)) {
                    throw new \RuntimeException('Doctrine did not record plugin migration '.$version.'.');
                }
            }
        }
    }
}
