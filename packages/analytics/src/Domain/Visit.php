<?php

declare(strict_types=1);

namespace Cms89\Analytics\Domain;

/** One aggregate per session and transition, including repeated transitions. */
final class Visit
{
    public function __construct(
        public readonly string $sessionId,
        public readonly string $kind,
        public readonly string $contentId,
        public readonly string $origin,
        public readonly string $browserId,
        public readonly string $day,
        public readonly int $repeatVisit,
        public int $lastSeen,
        public int $isLast = 1,
        public int $hits = 1,
    ) {
    }
}
