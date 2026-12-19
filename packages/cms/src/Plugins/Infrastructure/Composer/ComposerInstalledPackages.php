<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Composer;

use Cms89\Cms\Plugins\Domain\InstalledPackages;
use Cms89\Cms\Plugins\Infrastructure\Zip\PluginArchive;
use Cms89\Cms\Plugins\Infrastructure\Zip\ZipPluginHost;
use Cms89\Cms\Plugins\Infrastructure\Zip\ZipRegistry;
use Composer\InstalledVersions;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\AutowireServiceClosure;

#[AsAlias(InstalledPackages::class)]
final class ComposerInstalledPackages implements InstalledPackages
{
    private ?ZipRegistry $registry = null;

    public function __construct(
        #[AutowireServiceClosure('kernel')] private readonly ?\Closure $kernel = null,
        private readonly PluginArchive $archive = new PluginArchive(),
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
        if (!$path || !is_file($path.'/composer.json')) {
            return [];
        }
        $manifest = json_decode(file_get_contents($path.'/composer.json'), true, flags: JSON_THROW_ON_ERROR);

        return array_keys($manifest['require'] ?? []);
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
