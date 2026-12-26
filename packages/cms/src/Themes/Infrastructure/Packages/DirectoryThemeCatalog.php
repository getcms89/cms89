<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Packages;

use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Cms89\Cms\Themes\Contracts\ThemeMissing;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(ThemeCatalog::class)]
final class DirectoryThemeCatalog implements ThemeCatalog
{
    /** @var array<string, Theme> */
    private array $cache = [];

    public function __construct(private readonly ThemeDirectories $paths, private readonly ThemeManifest $manifests)
    {
    }

    public function installed(): array
    {
        $ids = [];
        foreach ([$this->paths->bundled, $this->paths->installed] as $directory) {
            foreach (glob($directory.'/*', GLOB_ONLYDIR) ?: [] as $path) {
                $ids[basename($path)] = true;
            }
        }
        $themes = [];
        foreach (array_keys($ids) as $id) {
            try {
                $themes[] = $this->get($id);
            } catch (ThemeInvalid|ThemeMissing) {
                // An incomplete/corrupt package must not break the theme chooser.
            }
        }
        usort($themes, static fn (Theme $a, Theme $b): int => strcasecmp($a->name, $b->name));

        return $themes;
    }

    public function get(string $id): Theme
    {
        if (!preg_match('/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/D', $id) || strlen($id) > 40) {
            throw new ThemeMissing();
        }
        if (isset($this->cache[$id])) {
            return $this->cache[$id];
        }
        $directory = $this->paths->bundled.'/'.$id;
        $bundled = is_dir($directory) && !is_link($directory) ? $this->manifests->read($directory, true) : null;
        if (null === $bundled) {
            $theme = $this->uploaded($id) ?? throw new ThemeMissing();
        } else {
            // An uploaded update of an included theme wins only while it is newer, so a later
            // CMS89 release that ships a newer copy takes over again without any manual step.
            try {
                $uploaded = $this->uploaded($id, $bundled->version);
            } catch (ThemeInvalid|ThemeMissing) {
                $uploaded = null;
            }
            $theme = null !== $uploaded && $uploaded->id === $id && version_compare($uploaded->version, $bundled->version, '>') ? $uploaded : $bundled;
        }
        if ($theme->id !== $id) {
            throw new ThemeInvalid('Theme ID and installation directory do not match.');
        }

        $this->paths->publish($theme);

        return $this->cache[$id] = $theme;
    }

    /** Reads the uploaded package of a theme, or returns null when none was uploaded. */
    private function uploaded(string $id, ?string $bundledVersion = null): ?Theme
    {
        $directory = $this->paths->installed.'/'.$id;
        if (!file_exists($directory) && !is_link($directory)) {
            return null;
        }
        $versions = glob($directory.'/*', GLOB_ONLYDIR) ?: [];
        if (1 !== count($versions) || is_link($directory)) {
            throw new ThemeMissing();
        }

        return $this->manifests->read($versions[0], false, $bundledVersion);
    }

    public function forget(string $id): void
    {
        unset($this->cache[$id]);
        $this->paths->unpublish($id);
    }
}
