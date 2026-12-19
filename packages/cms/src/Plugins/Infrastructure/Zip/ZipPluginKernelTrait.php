<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Zip;

use Symfony\Bundle\FrameworkBundle\Kernel\MicroKernelTrait;

trait ZipPluginKernelTrait
{
    use MicroKernelTrait {
        getBundlesDefinition as private composerBundles;
        getContainerClass as private baseContainerClass;
        getCacheDir as private baseCacheDir;
        getBuildDir as private baseBuildDir;
    }

    private ?ZipRegistry $zipRegistry = null;

    public function zipPlugins(): ZipRegistry
    {
        return $this->zipRegistry ??= new ZipRegistry($this->getProjectDir().('test' === $this->environment ? '/var/test-plugins' : '/plugins'));
    }

    /** @return array<string, array<string, bool>> */
    private function getBundlesDefinition(): array
    {
        $bundles = $this->composerBundles();
        foreach ($this->zipPlugins()->entries as $entry) {
            $bundles[$entry['bundle']] ??= ['all' => true];
        }

        return $bundles;
    }

    public function getCacheDir(): string
    {
        return $this->baseCacheDir().$this->zipPlugins()->suffix;
    }

    public function getBuildDir(): string
    {
        // With no explicit build directory Symfony already delegates to getCacheDir().
        return isset($_SERVER['APP_BUILD_DIR']) ? $this->baseBuildDir().$this->zipPlugins()->suffix : $this->getCacheDir();
    }

    protected function getContainerClass(): string
    {
        return $this->baseContainerClass().$this->zipPlugins()->suffix;
    }
}
