<?php

declare(strict_types=1);

namespace Cms89\Analytics\Domain;

final class DailyMetric
{
    public function __construct(
        public readonly string $kind,
        public readonly string $contentId,
        public readonly string $day,
        public readonly string $metric,
        public readonly string $bucket,
        public int $hits = 1,
    ) {
    }
}
