<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Application;

use Cms89\Cms\Content\Contracts\ImageAsset;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Media\Contracts\MediaUsageLookup;

final readonly class ReadImage
{
    public function __construct(private MediaLibrary $media, private MediaUsageLookup $usage)
    {
    }

    public function __invoke(string $id, bool $administrator): ?ImageAsset
    {
        $file = $this->media->binary($id);
        if (null === $file || !in_array($file->mimeType, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return null;
        }

        if (!$administrator && !$this->usage->isPublished($id)) {
            return null;
        }

        return new ImageAsset($file->id, $file->path, $file->mimeType, $file->width, $file->height);
    }
}
