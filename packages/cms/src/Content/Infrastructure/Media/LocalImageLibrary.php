<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Infrastructure\Media;

use Cms89\Cms\Content\Application\ImageLibrary;
use Cms89\Cms\Content\Contracts\ImageAsset;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

/** Compatibility boundary for existing content image references. */
#[AsAlias(ImageLibrary::class)]
final readonly class LocalImageLibrary implements ImageLibrary
{
    public function __construct(private MediaLibrary $media)
    {
    }

    public function find(string $id): ?ImageAsset
    {
        $file = $this->media->binary($id);

        return null === $file || !in_array($file->mimeType, ['image/jpeg', 'image/png', 'image/webp'], true) ? null : new ImageAsset($file->id, $file->path, $file->mimeType, $file->width, $file->height);
    }
}
