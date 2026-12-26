<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Packages;

use Cms89\Cms\Themes\Application\ThemePackages;
use Cms89\Cms\Themes\Application\ThemeTemplateValidator;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeConflict;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\Filesystem\Exception\IOExceptionInterface;
use Symfony\Component\Filesystem\Filesystem;

#[AsAlias(ThemePackages::class)]
final readonly class ZipThemePackages implements ThemePackages
{
    public function __construct(
        private ThemeDirectories $paths,
        private ThemeManifest $manifests,
        private DirectoryThemeCatalog $catalog,
        private ThemeTemplateValidator $validator,
        private Filesystem $files,
        private LoggerInterface $logger = new NullLogger(),
    ) {
    }

    public function install(string $zipPath): Theme
    {
        if (!is_file($zipPath) || is_link($zipPath) || filesize($zipPath) > ThemeFiles::MAX_ZIP_BYTES) {
            throw new ThemeInvalid('Upload a ZIP theme no larger than 5 MB.');
        }
        $zip = new \ZipArchive();
        if (true !== $zip->open($zipPath, \ZipArchive::CHECKCONS)) {
            throw new ThemeInvalid('This file is not a readable ZIP theme.');
        }
        $staging = $this->paths->installed.'/.staging-'.bin2hex(random_bytes(12));
        try {
            $entries = $this->entries($zip);
            $this->files->mkdir($staging, 0o750);
            foreach ($entries as [$index, $path, $size]) {
                $stream = $zip->getStreamIndex($index);
                if (false === $stream) {
                    throw new ThemeInvalid('A theme file could not be read.');
                }
                try {
                    $content = stream_get_contents($stream, ThemeFiles::MAX_FILE_BYTES + 1);
                } finally {
                    fclose($stream);
                }
                if (false === $content || strlen($content) !== $size) {
                    throw new ThemeInvalid('The theme contains an unreadable or oversized file.');
                }
                ThemeFiles::assertAllowed($path, $content);
                $this->files->dumpFile($staging.'/'.$path, $content);
            }
            $theme = $this->manifests->read($staging, false);
            $bundled = $this->paths->bundled.'/'.$theme->id;
            if (file_exists($bundled) || is_link($bundled)) {
                $included = $this->manifests->read($bundled, true);
                if (!version_compare($theme->version, $included->version, '>')) {
                    throw new ThemeConflict(sprintf('%s %s is already included with CMS89. Upload a newer version to update it.', $included->name, $included->version));
                }
            }
            $this->validator->validate($theme);
            $directory = $this->paths->installed.'/'.$theme->id;
            if (file_exists($directory) || is_link($directory)) {
                $this->replace($directory, $staging, $theme);
            } else {
                $target = $directory.'/'.$theme->version;
                $this->files->mkdir($directory, 0o750);
                try {
                    $this->files->rename($staging, $target);
                } catch (\Throwable $error) {
                    $this->files->remove($directory);
                    throw $error;
                }
            }
            $this->catalog->forget($theme->id);

            return $this->catalog->get($theme->id);
        } catch (ThemeInvalid|ThemeConflict $error) {
            throw $error;
        } catch (\Throwable $error) {
            throw new ThemeInvalid('The theme could not be installed. Check its files and try again.', previous: $error);
        } finally {
            $zip->close();
            $this->files->remove($staging);
        }
    }

    public function remove(Theme $theme, ?\Closure $commit = null): void
    {
        if ($theme->bundled) {
            throw new ThemeInvalid('Bundled themes remain available as a fallback.');
        }
        $base = realpath($this->paths->installed);
        $directory = realpath($this->paths->installed.'/'.$theme->id);
        if (false === $base || false === $directory || dirname($directory) !== $base || is_link($this->paths->installed.'/'.$theme->id)) {
            throw new ThemeInvalid('The theme installation path is invalid.');
        }
        $staged = $base.'/.removing-'.$theme->id.'-'.bin2hex(random_bytes(12));
        // Use a same-directory rename so a failure cannot fall back to copying and deleting files.
        if (!@rename($directory, $staged)) {
            throw new ThemeInvalid('The theme could not be moved for removal. Check its files and try again.');
        }
        $this->catalog->forget($theme->id);

        try {
            if (null !== $commit) {
                $commit();
            }
        } catch (\Throwable $error) {
            if (file_exists($directory) || is_link($directory) || !@rename($staged, $directory)) {
                $this->logger->critical('Could not restore a staged theme after a failed settings update.', [
                    'theme' => $theme->id,
                    'directory' => $staged,
                    'exception' => $error,
                ]);
                throw new ThemeInvalid('The theme could not be restored after a settings failure. Contact your site administrator.', previous: $error);
            }

            throw $error;
        }

        try {
            $this->files->remove($staged);
        } catch (IOExceptionInterface $error) {
            // The package is already outside the catalog and the settings change is committed.
            $this->logger->warning('Could not remove the files of an uninstalled theme.', [
                'theme' => $theme->id,
                'exception' => $error,
            ]);
        }
    }

    /**
     * Swaps an uploaded theme for its validated new version. Saved designs are keyed by theme ID, so
     * they carry over. Same-directory renames keep the swap short, and a failure puts the old version back.
     */
    private function replace(string $directory, string $staging, Theme $theme): void
    {
        $base = realpath($this->paths->installed);
        $current = realpath($directory);
        if (false === $base || false === $current || dirname($current) !== $base || is_link($directory)) {
            throw new ThemeInvalid('The theme installation path is invalid.');
        }
        $suffix = $theme->id.'-'.bin2hex(random_bytes(12));
        $next = $base.'/.updating-'.$suffix;
        $previous = $base.'/.replaced-'.$suffix;
        try {
            $this->files->mkdir($next, 0o750);
            $this->files->rename($staging, $next.'/'.$theme->version);
            if (!@rename($current, $previous)) {
                throw new ThemeInvalid('The installed theme could not be replaced. Check its files and try again.');
            }
            if (!@rename($next, $current)) {
                if (!@rename($previous, $current)) {
                    $this->logger->critical('Could not restore a theme after a failed update.', ['theme' => $theme->id, 'directory' => $previous]);
                }
                throw new ThemeInvalid('The installed theme could not be replaced. Check its files and try again.');
            }
        } finally {
            $this->files->remove($next);
        }
        try {
            $this->files->remove($previous);
        } catch (IOExceptionInterface $error) {
            // The new version is live; only disk space is lost.
            $this->logger->warning('Could not remove the files of a replaced theme version.', [
                'theme' => $theme->id,
                'exception' => $error,
            ]);
        }
    }

    /** @return list<array{int, string, int}> */
    private function entries(\ZipArchive $zip): array
    {
        if ($zip->numFiles < 1 || $zip->numFiles > 200) {
            throw new ThemeInvalid('A theme ZIP must contain at most 100 files and 100 directories.');
        }
        $entries = [];
        $names = [];
        $total = 0;
        for ($index = 0; $index < $zip->numFiles; ++$index) {
            $stat = $zip->statIndex($index);
            if (false === $stat) {
                throw new ThemeInvalid('The ZIP index is invalid.');
            }
            $name = $stat['name'];
            $directory = str_ends_with($name, '/');
            if (!ThemeFiles::validPath(rtrim($name, '/'))) {
                throw new ThemeInvalid('Theme ZIP paths must be relative and cannot contain hidden or parent directories.');
            }
            $lower = strtolower(rtrim($name, '/'));
            if (isset($names[$lower])) {
                throw new ThemeInvalid('Theme ZIP paths must be unique regardless of letter case.');
            }
            $names[$lower] = true;
            $zip->getExternalAttributesIndex($index, $system, $attributes);
            $type = ($attributes >> 16) & 0o170000;
            if (0 !== $type && ($directory ? 0o040000 : 0o100000) !== $type) {
                throw new ThemeInvalid('Theme ZIPs cannot contain symbolic links or special files.');
            }
            if (\ZipArchive::EM_NONE !== $stat['encryption_method']) {
                throw new ThemeInvalid('Encrypted theme ZIPs are not supported.');
            }
            if ($directory) {
                continue;
            }
            if (count($entries) >= ThemeFiles::MAX_FILES || $stat['size'] > ThemeFiles::MAX_FILE_BYTES
                || ($total += $stat['size']) > ThemeFiles::MAX_TOTAL_BYTES
                || $stat['size'] > 65536 && $stat['size'] > max(1, $stat['comp_size']) * 200) {
                throw new ThemeInvalid('The ZIP exceeds theme file, expanded-size or compression limits.');
            }
            $entries[] = [$index, $name, $stat['size']];
        }
        $manifestPaths = array_values(array_filter(array_column($entries, 1), static fn (string $path): bool => 'theme.json' === $path || 1 === preg_match('~^[^/]+/theme\.json$~D', $path)));
        if (1 !== count($manifestPaths)) {
            throw new ThemeInvalid('Include exactly one theme.json at the ZIP root or inside a single theme folder.');
        }
        $prefix = 'theme.json' === $manifestPaths[0] ? '' : dirname($manifestPaths[0]).'/';
        foreach ($entries as &$entry) {
            if (!str_starts_with($entry[1], $prefix)) {
                throw new ThemeInvalid('Every ZIP file must be inside the same theme folder.');
            }
            $entry[1] = substr($entry[1], strlen($prefix));
        }
        unset($entry);

        return $entries;
    }
}
