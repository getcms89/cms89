<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Zip;

interface ZipPluginHost
{
    public function zipPlugins(): ZipRegistry;
}
