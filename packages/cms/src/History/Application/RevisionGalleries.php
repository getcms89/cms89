<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Application;

use Cms89\Cms\Media\Contracts\ImageAvailability;

final readonly class RevisionGalleries
{
    public function __construct(private ImageAvailability $media)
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
        $visit = function (array $node) use (&$visit, &$images): void {
            if ('gallery' === $node['type'] && isset($node['attrs']['galleryId'])) {
                foreach ($node['attrs']['images'] as $image) {
                    $src = $image['src'];
                    $images[$src] = basename($src);
                }
            }
            foreach ($node['content'] ?? [] as $child) {
                $visit($child);
            }
        };
        $visit($document);

        if (!$preview || [] === $images) {
            return array_fill_keys(array_keys($images), false);
        }
        $available = $this->media->availableImages(array_values($images));

        return array_map(static fn (string $id): bool => $available[$id] ?? false, $images);
    }
}
