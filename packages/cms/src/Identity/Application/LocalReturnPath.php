<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Application;

/** Return URLs must stay inside this installation. Only editors may return to the workspace. */
final class LocalReturnPath
{
    public static function validate(?string $target, string $basePath = '', bool $allowWorkspace = false): ?string
    {
        if (null === $target || strlen($target) > 2000 || !str_starts_with($target, '/')
            || str_starts_with($target, '//') || preg_match('/[\x00-\x20\x7f\\\\]/', $target)) {
            return null;
        }
        $parts = parse_url($target);
        if (false === $parts || isset($parts['host']) || isset($parts['scheme'])) {
            return null;
        }
        $path = rawurldecode($parts['path'] ?? '');
        if (str_starts_with($path, '//') || preg_match('/[\x00-\x20\x7f\\\\]/', $path)) {
            return null;
        }
        if ('' !== $basePath) {
            if ($path !== $basePath && !str_starts_with($path, $basePath.'/')) {
                return null;
            }
            $path = substr($path, strlen($basePath));
        }
        $segments = [];
        foreach (explode('/', $path) as $segment) {
            if ('' === $segment || '.' === $segment) {
                continue;
            }
            if ('..' === $segment) {
                array_pop($segments);
            } else {
                $segments[] = $segment;
            }
        }
        if (in_array(strtolower($segments[0] ?? ''), $allowWorkspace ? ['login', 'logout'] : ['admin', 'login', 'logout'], true)) {
            return null;
        }

        return $target;
    }
}
