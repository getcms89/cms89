<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Contracts;

final class MailDelivery
{
    public static function enabled(string $dsn): bool
    {
        return !str_starts_with($dsn, 'null://');
    }

    public static function origin(string $uri): ?string
    {
        $parts = parse_url($uri);
        if (false === $parts || !in_array($parts['scheme'] ?? '', ['https', 'http'], true) || !isset($parts['host'])) {
            return null;
        }

        return $parts['scheme'].'://'.$parts['host'].(isset($parts['port']) ? ':'.$parts['port'] : '');
    }
}
