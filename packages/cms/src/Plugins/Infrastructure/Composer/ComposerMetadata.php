<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Composer;

use Composer\Autoload\ClassLoader;

/** Composer keeps runtime constraints here even for distributions without composer.json. */
final class ComposerMetadata
{
    /** @return iterable<string> */
    public static function files(): iterable
    {
        foreach (array_keys(ClassLoader::getRegisteredLoaders()) as $vendor) {
            $file = $vendor.'/composer/installed.json';
            if (is_file($file)) {
                yield $file;
            }
        }
    }

    /** @return list<array<string, mixed>> */
    public static function packages(string $file): array
    {
        $installed = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);

        return $installed['packages'] ?? $installed;
    }
}
