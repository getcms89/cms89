<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Contracts;

final readonly class MediaPage
{
    /**
     * @param list<MediaItem>                                                                  $items
     * @param array{active:int,unfiled:int,unused:int,history:int,archived:int,bytes:int}|null $summary
     */
    public function __construct(
        public array $items,
        public int $total,
        public int $offset,
        public int $limit,
        public ?array $summary = null,
    ) {
    }
}
