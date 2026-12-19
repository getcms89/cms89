<?php

namespace App;

use Cms89\Cms\Plugins\Infrastructure\Zip\ZipPluginHost;
use Cms89\Cms\Plugins\Infrastructure\Zip\ZipPluginKernelTrait;
use Symfony\Component\HttpKernel\Kernel as BaseKernel;

class Kernel extends BaseKernel implements ZipPluginHost
{
    use ZipPluginKernelTrait { getCacheDir as private pluginCacheDir; }

    /**
     * Tests that boot without debug (to see production error pages) get their own cache:
     * a non-debug container is never rebuilt, so sharing the debug one would go stale.
     */
    public function getCacheDir(): string
    {
        return $this->pluginCacheDir().('test' === $this->environment && !$this->debug ? '_production' : '');
    }

    /**
     * @return list<string> An array of allowed values for APP_ENV
     */
    private function getAllowedEnvs(): array
    {
        return ['prod', 'dev', 'test'];
    }
}
