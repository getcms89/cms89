<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Composer;

use Cms89\Cms\Plugins\Domain\InstalledPackages;
use Cms89\Cms\Plugins\Infrastructure\Zip\PluginArchive;
use Cms89\Cms\Plugins\Infrastructure\Zip\ZipPluginHost;
use Cms89\Cms\Plugins\Infrastructure\Zip\ZipRegistry;
use Composer\InstalledVersions;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\DependencyInjection\Attribute\AutowireServiceClosure;
use Symfony\Contracts\Cache\CacheInterface;

#[AsAlias(InstalledPackages::class)]
final class ComposerInstalledPackages implements InstalledPackages
{
    private ?ZipRegistry $registry = null;

    public function __construct(
        #[AutowireServiceClosure('kernel')] private readonly ?\Closure $kernel = null,
        private readonly PluginArchive $archive = new PluginArchive(),
        #[Autowire(service: 'cache.system')] private readonly ?CacheInterface $cache = null,
    ) {
    }

    private function registry(): ?ZipRegistry
    {
        // Resolve lazily, then keep the original snapshot even if Symfony resets its services.
        if (null === $this->registry && $this->kernel && ($host = ($this->kernel)()) instanceof ZipPluginHost) {
            $this->registry = $host->zipPlugins();
        }

        return $this->registry;
    }

    public function checkCompatibility(): void
    {
        if ($registry = $this->registry()) {
            $this->archive->checkInstalled($registry);
        }
    }

    public function requirements(string $package): array
    {
        $path = null;
        if (InstalledVersions::isInstalled($package)) {
            $path = InstalledVersions::getInstallPath($package);
        } elseif ($registry = $this->registry()) {
            $directory = array_column($registry->entries, 'directory', 'package')[$package] ?? null;
            if (null !== $directory) {
                $path = $registry->root.'/'.$directory;
            }
        }
        if ($path && is_file($path.'/composer.json')) {
            return $this->manifestRequirements($path.'/composer.json');
        }
        if (InstalledVersions::isInstalled($package)) {
            foreach (ComposerMetadata::files() as $file) {
                $index = $this->cached($file, static function () use ($file): array {
                    $requirements = [];
                    foreach (ComposerMetadata::packages($file) as $entry) {
                        $requirements[$entry['name']] = array_keys($entry['require'] ?? []);
                    }

                    return $requirements;
                });
                if (isset($index[$package])) {
                    return $index[$package];
                }
            }
        }

        return [];
    }

    /** @return list<string> */
    private function manifestRequirements(string $file): array
    {
        $read = static function () use ($file): array {
            $manifest = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);

            return array_keys($manifest['require'] ?? []);
        };

        return $this->cached($file, $read);
    }

    /**
     * @template T of array
     *
     * @param \Closure(): T $read
     *
     * @return T
     */
    private function cached(string $file, \Closure $read): array
    {
        // ZIP revisions have unique paths. Composer can replace a manifest in place.
        // Avoid caching within the same second as a write on coarse filesystems.
        if (null === $this->cache || filectime($file) >= time()) {
            return $read();
        }
        $key = 'plugin_requirements.'.hash('xxh128', implode('|', [$file, fileinode($file), filectime($file), filemtime($file), filesize($file)]));

        return $this->cache->get($key, $read);
    }

    public function isCurrent(string $package): bool
    {
        return $this->registry()?->isCurrent() ?? true;
    }

    public function version(string $package): ?string
    {
        if (!InstalledVersions::isInstalled($package)) {
            return array_column($this->registry()->entries ?? [], 'version', 'package')[$package] ?? null;
        }
        $version = InstalledVersions::getPrettyVersion($package);

        // Tags are usually written "v1.2.0"; the admin shows "1.2.0".
        return null === $version ? null : (preg_replace('/^v(?=\d)/', '', $version) ?? $version);
    }
}
