<?php

declare(strict_types=1);

namespace Cms89\Cms\Backups\Application;

use Cms89\Cms\Backups\Contracts\BackupReviewChanged;
use Cms89\Cms\Shared\Error\UserFacingError;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\Filesystem\Exception\IOException;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Lock\LockFactory;

final readonly class SiteBackups
{
    private array $providers;

    public function __construct(
        private BackupData $data,
        private ArchiveReader $reader,
        private Filesystem $files,
        private LockFactory $locks,
        #[AutowireIterator('app.backup_files')] iterable $providers,
        #[Autowire('%kernel.project_dir%/var/backups_%kernel.environment%')] private string $directory,
        private LoggerInterface $logger = new NullLogger(),
    ) {
        $items = [];
        foreach ($providers as $provider) {
            $items[$provider->prefix()] = $provider;
        }
        $this->providers = $items;
    }

    public function directory(): string
    {
        $this->files->mkdir($this->directory, 0o700);

        return $this->directory;
    }

    public function export(): string
    {
        return $this->locked(fn (): string => $this->write());
    }

    private function write(): string
    {
        $path = $this->directory().'/'.bin2hex(random_bytes(16)).'.zip';
        $zip = new \ZipArchive();
        if (true !== $zip->open($path, \ZipArchive::CREATE | \ZipArchive::EXCL)) {
            throw new \RuntimeException('The backup could not be created.');
        }
        $hashes = [];
        $closed = false;
        $staging = sys_get_temp_dir().'/cms89-export-'.bin2hex(random_bytes(16));
        try {
            $this->files->mkdir($staging, 0o700);
            $tables = $this->data->export(static function (string $name, iterable $rows) use ($staging, $zip, &$hashes): ArchiveTable {
                $table = ArchiveTable::write($staging.'/'.$name, $rows);
                $entry = 'tables/'.$name.'.ndjson';
                $zip->addFile($table->path, $entry);
                $hashes[$entry] = hash_file('sha256', $table->path);

                return $table;
            });
            foreach ($this->providers as $provider) {
                foreach ($provider->export($tables) as $name => $file) {
                    if (!is_file($file) || is_link($file)) {
                        throw new UserFacingError('An archive source is missing or unsafe.');
                    }
                    $zip->addFile($file, $name);
                    $hashes[$name] = hash_file('sha256', $file);
                }
            }
            $manifest = ['format' => 'cms89-content', 'version' => 2, 'createdAt' => (new \DateTimeImmutable())->format(DATE_ATOM), 'schema' => $this->data->schema(), 'files' => $hashes];
            $zip->addFromString('manifest.json', json_encode($manifest, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT));
            if (!$zip->close()) {
                throw new \RuntimeException('The backup could not be completed.');
            }
            $closed = true;
            chmod($path, 0o600);
            $this->files->remove($staging);
            $this->reader->read($path, fn (array $manifest, array $tables, array $files) => $this->validate($manifest, $tables, $files, false), uploaded: false);

            return $path;
        } catch (\Throwable $e) {
            if (!$closed) {
                try {
                    $zip->close();
                } catch (\ValueError) {
                }
            }
            $this->files->remove($path);
            throw $e;
        } finally {
            $this->files->remove($staging);
        }
    }

    /** @return array{array<string, int>, array<string, string>} Table counts and verified file destinations. */
    private function validate(array $manifest, array $tables, array $files, bool $uploaded): array
    {
        if (!is_string($manifest['schema'] ?? null) || !$this->data->acceptsSchema($manifest['schema'])) {
            throw new UserFacingError('This archive requires a different CMS schema. Use the same CMS version and run its migrations before restoring.');
        }
        $counts = $this->data->validate($tables, $uploaded ? 100000 : null);
        $targets = [];
        $claimed = [];
        foreach ($this->providers as $prefix => $provider) {
            $owned = array_filter($files, static fn (string $name): bool => str_starts_with($name, $prefix), ARRAY_FILTER_USE_KEY);
            $targets = [...$targets, ...$provider->targets($owned, $tables)];
            $claimed = [...$claimed, ...$owned];
        }
        $a = array_keys($targets);
        sort($a);
        $b = array_keys($files);
        sort($b);
        if ($a !== $b || count($claimed) !== count($files)) {
            throw new UserFacingError('The archive contains unsupported files.');
        }
        foreach ($targets as $name => $target) {
            if (is_link($target) || file_exists($target) && (!is_file($target) || !hash_equals($manifest['files'][$name], hash_file('sha256', $target)))) {
                throw new UserFacingError('An existing media or theme file differs from this archive. Restore to a compatible installation.');
            }
        }

        return [$counts, $targets];
    }

    public function review(string $path, bool $uploaded = true): array
    {
        return $this->reader->read($path, function (array $manifest, array $tables, array $files) use ($uploaded): array {
            [$counts] = $this->validate($manifest, $tables, $files, $uploaded);

            return ['createdAt' => $manifest['createdAt'], 'counts' => $counts, 'files' => count($files), 'fingerprint' => $this->data->fingerprint()];
        }, $uploaded);
    }

    /** Returns a private recovery archive path. Never imports preview links or credentials. */
    public function restore(string $path, string $fingerprint, bool $uploaded = true): string
    {
        return $this->locked(fn (): string => $this->reader->read($path, function (array $manifest, array $tables, array $files) use ($fingerprint, $uploaded): string {
            [, $targets] = $this->validate($manifest, $tables, $files, $uploaded);
            if (!hash_equals($fingerprint, $this->data->fingerprint())) {
                throw new BackupReviewChanged();
            }
            $recovery = $this->write();
            $created = [];
            try {
                foreach ($targets as $name => $target) {
                    if (!file_exists($target)) {
                        $stream = fopen($files[$name], 'rb');
                        if (false === $stream) {
                            throw new \RuntimeException('The staged archive file could not be opened.');
                        }
                        try {
                            $this->files->dumpFile($target, $stream);
                        } finally {
                            fclose($stream);
                        }
                        $created[] = $target;
                    }
                }
                $this->data->restore($tables, $fingerprint);
            } catch (\Throwable $error) {
                if ($error instanceof BackupReviewChanged) {
                    try {
                        $this->files->remove($recovery);
                    } catch (IOException $cleanupError) {
                        $this->logger->warning('Could not remove an unused recovery archive.', ['exception' => $cleanupError]);
                    }
                }
                $this->files->remove($created);
                throw $error;
            }

            return $recovery;
        }, $uploaded));
    }

    private function locked(callable $action): mixed
    {
        $lock = $this->locks->createLock('cms89.content-backup', 1800);
        if (!$lock->acquire()) {
            throw new UserFacingError('Another backup or restore is running. Try again shortly.');
        }
        // Keep installed theme files consistent with the settings in the snapshot.
        $themes = $this->locks->createLock('cms89.themes.manage', 1800);
        try {
            if (!$themes->acquire()) {
                throw new UserFacingError('Appearance is being updated. Try again shortly.');
            }

            return $action();
        } finally {
            $themes->release();
            $lock->release();
        }
    }
}
