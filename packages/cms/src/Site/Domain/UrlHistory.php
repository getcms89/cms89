<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\Domain;

use Cms89\Cms\Shared\Error\UserFacingError;

final readonly class UrlHistory
{
    public function __construct(
        public string $path,
        public string $targetType,
        public string $targetId,
        public \DateTimeImmutable $recordedAt = new \DateTimeImmutable(),
    ) {
        if (!self::validPath($path) || !preg_match('/^[a-z][a-z0-9_-]{0,49}$/D', $targetType)
            || !preg_match('/^[a-f0-9]{32}$/D', $targetId)) {
            throw new UserFacingError('Choose a valid published URL and content target.');
        }
    }

    public static function validPath(string $path): bool
    {
        // A page slug, optionally followed by a post slug under the site's chosen blog address.
        $segments = explode('/', $path);
        if ('' !== array_shift($segments) || count($segments) > 2) {
            return false;
        }
        foreach ($segments as $slug) {
            if (strlen($slug) > 160 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) {
                return false;
            }
        }

        return true;
    }
}
