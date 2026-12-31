<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Application;

use Cms89\Cms\Media\Contracts\MediaLibrary;

final readonly class RevisionGalleries
{
    public function __construct(private MediaLibrary $media)
    {
    }

    /**
     * Linked galleries retain their current members only. Check each historical file once,
     * and defer storage access until the author opens the full preview.
     *
     * @param array<string, mixed> $document
     *
     * @return array<string, bool> availability by saved image URL
     */
    public function linkedImages(array $document, bool $preview): array
    {
        $images = [];
        $visit = function (array $node) use (&$visit, &$images, $preview): void {
            if ('gallery' === $node['type'] && isset($node['attrs']['galleryId'])) {
                foreach ($node['attrs']['images'] as $image) {
                    $src = $image['src'];
                    $images[$src] ??= $preview && null !== $this->media->binary(basename($src));
                }
            }
            foreach ($node['content'] ?? [] as $child) {
                $visit($child);
            }
        };
        $visit($document);

        return $images;
    }
}
