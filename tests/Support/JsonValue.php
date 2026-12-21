<?php

declare(strict_types=1);

namespace App\Tests\Support;

final class JsonValue
{
    /** MySQL reorders JSON object keys on storage. Preserve list positions and scalar types. */
    public static function canonical(array $data): array
    {
        if (!array_is_list($data)) {
            ksort($data);
        }

        return array_map(static fn ($value) => is_array($value) ? self::canonical($value) : $value, $data);
    }
}
