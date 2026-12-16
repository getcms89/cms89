<?php

declare(strict_types=1);

namespace Cms89\Analytics\Domain;

final class DailyViews
{
    public function __construct(
        public readonly string $kind,
        public readonly string $contentId,
        public readonly string $day,
        public int $views = 1,
    ) {
    }
}
