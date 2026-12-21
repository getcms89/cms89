<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Application;

use Cms89\Cms\Content\Contracts\ImageAsset;

interface ImageLibrary
{
    public function find(string $id): ?ImageAsset;
}
