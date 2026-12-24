<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Zip;

use Composer\Autoload\ClassLoader;
use Symfony\Component\DependencyInjection\Attribute\Exclude;

/** One immutable snapshot per kernel, including when Symfony uses its cached bundle list. */
#[Exclude]
final readonly class ZipRegistry
{
    /** @var array<string, array{bundle:string, namespace:string, package:string, version:string, directory:string}> */
    public array $entries;
    public string $suffix;
    public string $file;

    public function __construct(public string $root, public ?string $staged = null, bool $autoload = true)
    {
        $this->file = $root.'/installed.json';
        $candidate = $staged ?? ('cli' === PHP_SAPI ? getenv('CMS89_PLUGIN_CANDIDATE') : false);
        $path = $candidate && preg_match('/^[a-f0-9]{32}$/D', $candidate) ? $root.'/'.$candidate.'/candidate.json' : $this->file;
        $manifest = is_file($path) ? json_decode(file_get_contents($path), true, 16, JSON_THROW_ON_ERROR) : [];
        $this->suffix = self::suffix($manifest);
        unset($manifest['_generation']);
        $this->entries = $manifest;
        if ($autoload && $this->entries) {
            $loader = new ClassLoader();
            foreach ($this->entries as $entry) {
                $loader->addPsr4($entry['namespace'], $root.'/'.$entry['directory'].'/src');
            }
            $loader->register();
        }
    }

    public const CONFIRM_SECONDS = 600;

    public static function proof(string $session, string $csrf): string
    {
        return hash('sha256', $session."\0".$csrf);
    }

    public static function directory(string $ticket): string
    {
        return substr(hash('sha256', $ticket), 0, 32);
    }

    /** @return array<string,array{directory:string}> */
    public function liveEntries(): array
    {
        $live = $this->liveManifest();
        unset($live['_generation']);

        return $live;
    }

    public function isCurrent(): bool
    {
        return $this->suffix === self::suffix($this->liveManifest());
    }

    /** @return array<string, mixed> */
    private function liveManifest(): array
    {
        return is_file($this->file) ? json_decode(file_get_contents($this->file), true, 16, JSON_THROW_ON_ERROR) : [];
    }

    public function removedFile(string $id): string
    {
        return $this->root.'/.removed-'.$id.'.json';
    }

    /** @return array{bundle:string, package:string, version:string, migrations:array<string,string>}|null */
    public function history(string $id): ?array
    {
        // During preparation the kernel already sees the candidate, so read the live registry.
        $live = $this->liveManifest();
        unset($live['_generation']);
        if (isset($live[$id])) {
            $entry = $live[$id];

            return [
                'bundle' => $entry['bundle'],
                'package' => $entry['package'],
                'version' => $entry['version'],
                'migrations' => self::migrationHashes($this->root.'/'.$entry['directory']),
            ];
        }
        $file = $this->removedFile($id);

        return is_file($file) ? json_decode(file_get_contents($file), true, 16, JSON_THROW_ON_ERROR) : null;
    }

    /** @return array<string,string> */
    public static function migrationHashes(string $directory): array
    {
        $hashes = [];
        foreach (glob($directory.'/migrations/*.php') ?: [] as $file) {
            $hashes[basename($file)] = hash_file('sha256', $file);
        }

        return $hashes;
    }

    public function pendingFile(string $id): string
    {
        return $this->root.'/.pending-'.$id.'.json';
    }

    /** @param array<string, mixed> $entries */
    public static function suffix(array $entries): string
    {
        return $entries ? '_zip_'.substr(hash('sha256', json_encode($entries, JSON_THROW_ON_ERROR)), 0, 20) : '';
    }
}
