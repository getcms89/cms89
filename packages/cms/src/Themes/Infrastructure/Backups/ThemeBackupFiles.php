<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Backups;

use Cms89\Cms\Backups\Contracts\BackupFiles;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Themes\Application\ThemeTemplateValidator;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Cms89\Cms\Themes\Infrastructure\Packages\ThemeDirectories;
use Cms89\Cms\Themes\Infrastructure\Packages\ThemeFiles;
use Cms89\Cms\Themes\Infrastructure\Packages\ThemeManifest;

#[\Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag('app.backup_files')]
final readonly class ThemeBackupFiles implements BackupFiles
{
    public function __construct(
        private ThemeCatalog $catalog,
        private ThemeDirectories $directories,
        private ThemeManifest $manifests,
        private ThemeTemplateValidator $validator,
    ) {
    }

    public function prefix(): string
    {
        return 'themes/';
    }

    public function export(array $tables): array
    {
        $files = [];
        foreach ($this->catalog->installed() as $theme) {
            foreach (ThemeFiles::list($theme->directory) as $file) {
                $files['themes/'.$theme->id.'/'.$theme->version.'/'.$file] = $theme->directory.'/'.$file;
            }
        }

        return $files;
    }

    public function targets(array $files, array $tables): array
    {
        $targets = [];
        $groups = [];
        foreach ($files as $name => $path) {
            if (!preg_match('~^themes/([a-z][a-z0-9-]{0,39})/([0-9]+\.[0-9]+\.[0-9]+(?:-[a-zA-Z0-9.-]+)?)/(.+)$~D', $name, $matches)) {
                throw new UserFacingError('An archive theme path is invalid.');
            }
            [, $id,$version,$file] = $matches;
            ThemeFiles::assertAllowed($file, file_get_contents($path));
            $groups[$id][$version] = dirname($path, substr_count($file, '/') + 1);
        }
        foreach ($groups as $id => $versions) {
            if (1 !== count($versions)) {
                throw new UserFacingError('An archive must contain one version per theme.');
            }
            $version = array_key_first($versions);
            try {
                $installed = $this->catalog->get($id);
            } catch (\Cms89\Cms\Themes\Contracts\ThemeMissing) {
                $installed = null;
            }
            if (null !== $installed && $installed->version !== $version) {
                throw new UserFacingError("The archive requires $id $version. This site has {$installed->version}. Restore on a copy of the matching release.");
            }
            $theme = $this->manifests->read($versions[$version], false);
            if ($theme->id !== $id || $theme->version !== $version) {
                throw new UserFacingError('The theme manifest does not match the archive.');
            }
            $this->validator->validate($theme);
            $root = $installed->directory ?? $this->directories->installed.'/'.$id.'/'.$version;
            foreach (ThemeFiles::list($theme->directory) as $file) {
                $targets['themes/'.$id.'/'.$version.'/'.$file] = $root.'/'.$file;
            }
        }
        foreach ($tables['theme_settings'] as $settings) {
            if ('' !== $settings['active_id'] && !isset($groups[$settings['active_id']])) {
                throw new UserFacingError('The active theme is missing from the archive.');
            }
        }

        return $targets;
    }
}
