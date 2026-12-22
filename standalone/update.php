<?php

declare(strict_types=1);

use Cms89\Cms\Plugins\Infrastructure\Zip\ZipRegistry;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpFoundation\File\UploadedFile;

// Only shipped paths are replaceable. Site data, plugins and local configuration stay put.
function uploadRelease(?UploadedFile $upload, string $checksum, array $release): void
{
    if (!$upload?->isValid()) {
        throw new SetupError('Choose cms89.zip and check the PHP upload and POST size limits.');
    }
    if (!hash_equals(hash_file('sha256', $upload->getPathname()), strtolower(trim($checksum)))) {
        throw new SetupError('The ZIP does not match the release checksum.');
    }
    // Never discard local configuration, including a Symfony secrets vault.
    $installed = releaseManifest($release['digest'], __DIR__);
    $config = new RecursiveDirectoryIterator(__DIR__.'/config', FilesystemIterator::SKIP_DOTS);
    $htaccess = new SplFileInfo(__DIR__.'/public/.htaccess');
    foreach ([$htaccess, ...new RecursiveIteratorIterator($config)] as $file) {
        $path = substr($file->getPathname(), strlen(__DIR__) + 1);
        if ($file->isLink() || !$file->isFile() || !isset($installed[$path])
            || $installed[$path] !== hash_file('sha256', $file->getPathname())) {
            $location = $file === $htaccess ? 'public/.htaccess' : 'config/';
            throw new SetupError('Local configuration in '.$location.' would be overwritten. Back it up and restore the original configuration before updating.');
        }
    }

    $cache = ini_get('opcache.enable') && ('cli-server' !== PHP_SAPI || ini_get('opcache.enable_cli'));
    if ($cache && (!ini_get('opcache.validate_timestamps') || !function_exists('opcache_invalidate'))) {
        throw new SetupError('Enable OPcache timestamp checks before updating.');
    }

    $zip = new ZipArchive();
    if (true !== $zip->open($upload->getPathname(), ZipArchive::RDONLY)) {
        throw new SetupError('Choose a valid CMS89 release ZIP.');
    }
    $next = json_decode((string) $zip->getFromName('release.json', 1024), true);
    if (!isset($next['version'], $next['digest']) || !preg_match('/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/D', $next['version'])
        || !version_compare($next['version'], $release['version'], '>')) {
        throw new SetupError('Choose a newer CMS89 release.');
    }

    $paths = ['vendor', 'config', 'src', 'bin', 'public/bundles', 'public/.htaccess', 'public/index.php',
        '.env', 'LICENSE', 'composer.json', 'composer.lock', 'cli.php', 'form.php', 'setup.php', 'update.php',
        'bootstrap.php', 'manifest.json', 'release.json'];
    $files = new Filesystem();
    $work = __DIR__.'/var/update-'.bin2hex(random_bytes(12));
    $stage = $work.'/new';
    $backup = $work.'/old';
    $marker = __DIR__.'/var/update.pending';
    $files->mkdir($work, 0700);
    try {
        $size = 0;
        for ($i = 0; $i < $zip->numFiles; ++$i) {
            $entry = $zip->statIndex($i);
            $size += $entry['size'];
            if ($size > 256 * 1024 * 1024 || $zip->numFiles > 30000
                || str_contains($entry['name'], '\\') || str_starts_with($entry['name'], '/')
                || in_array('..', explode('/', $entry['name']), true)) {
                throw new SetupError('Invalid release archive.');
            }
        }
        if (!$zip->extractTo($stage)) {
            throw new SetupError('Could not extract the release. Check disk space.');
        }
        $manifest = checkUpload($next['digest'], $stage);
        if ($zip->numFiles !== count($manifest) + 2) {
            throw new SetupError('Unexpected files in the release ZIP.');
        }
        $zip->close();
        // Restore plugin assets in staging, before any file or database changes.
        $plugins = new ZipRegistry(__DIR__.'/plugins');
        foreach ($plugins->entries as $entry) {
            $source = $plugins->root.'/'.$entry['directory'].'/public';
            if (!is_dir($source)) {
                continue;
            }
            $name = strtolower(substr($entry['bundle'], strlen($entry['namespace']), -6));
            $destination = $stage.'/public/bundles/'.$name;
            if (file_exists($destination)) {
                throw new SetupError('Plugin assets conflict with a shipped bundle: '.$name);
            }
            $files->mirror($source, $destination);
        }
        $files->mkdir($backup.'/public');
        foreach ($paths as $path) {
            if (!file_exists($stage.'/'.$path) || !is_writable(dirname(__DIR__.'/'.$path)) || is_link(__DIR__.'/'.$path)) {
                throw new SetupError('Cannot replace '.$path.'. Check the release and directory permissions.');
            }
        }
        $files->chmod($stage.'/bin/console', 0755);

        // A killed request must leave the site offline until all code is ready.
        $files->dumpFile($marker, 'switching');
        $moved = [];
        try {
            foreach ($paths as $path) {
                if (!rename(__DIR__.'/'.$path, $backup.'/'.$path)) {
                    throw new SetupError('Could not move '.$path.'.');
                }
                $moved[] = $path;
                if (!rename($stage.'/'.$path, __DIR__.'/'.$path)) {
                    throw new SetupError('Could not install '.$path.'.');
                }
            }
            if ($cache) {
                foreach (array_keys($manifest) as $path) {
                    if (str_ends_with($path, '.php') && !opcache_invalidate(__DIR__.'/'.$path, true)) {
                        throw new SetupError('Could not refresh OPcache.');
                    }
                }
            }
            $files->dumpFile($marker, hash_file('sha256', __DIR__.'/release.json'));
        } catch (Throwable $failure) {
            foreach (array_reverse($moved) as $path) {
                $files->remove(__DIR__.'/'.$path);
                if (!rename($backup.'/'.$path, __DIR__.'/'.$path)) {
                    throw new SetupError('Update interrupted. Restore the full backup.');
                }
            }
            $files->remove($marker);
            throw $failure;
        }
    } finally {
        if (!is_file($marker) || 'switching' !== file_get_contents($marker)) {
            $files->remove($work);
        }
    }
}
