<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared;

final class JsonValue
{
    /** JSON objects can be reordered by the database. List positions and scalar types still matter. */
    public static function equals(mixed $left, mixed $right): bool
    {
        if ($left === $right) {
            return true;
        }
        if (!is_array($left) || !is_array($right) || count($left) !== count($right)) {
            return false;
        }
        foreach ($left as $key => $value) {
            if (!array_key_exists($key, $right) || !self::equals($value, $right[$key])) {
                return false;
            }
        }

        return true;
    }
}
