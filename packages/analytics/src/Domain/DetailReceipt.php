<?php

declare(strict_types=1);

namespace Cms89\Analytics\Domain;

/** One consented document can contribute one set of visit details and one reading sample. */
final class DetailReceipt
{
    private function __construct(
        public readonly string $digest,
        public readonly string $day,
        public int $sampled = 0,
    ) {
    }

    public static function forView(string $kind, string $id, string $day, string $event): ?self
    {
        if (!preg_match('/^[a-f0-9]{32}$/D', $event) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $day)) {
            return null;
        }

        return new self(hash('sha256', $kind.':'.$id.':'.$day.':'.$event), $day);
    }
}
