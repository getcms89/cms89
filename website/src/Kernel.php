<?php

namespace App;

use Cms89\Cms\Plugins\Infrastructure\Zip\ZipPluginHost;
use Cms89\Cms\Plugins\Infrastructure\Zip\ZipPluginKernelTrait;
use Symfony\Component\HttpKernel\Kernel as BaseKernel;

class Kernel extends BaseKernel implements ZipPluginHost
{
    use ZipPluginKernelTrait;
}
