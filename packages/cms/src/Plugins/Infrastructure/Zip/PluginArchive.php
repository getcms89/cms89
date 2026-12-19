<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Zip;

use Cms89\Cms\Shared\Error\UserFacingError;
use Composer\Autoload\ClassLoader;
use Composer\InstalledVersions;
use Composer\Semver\Semver;
use Composer\Semver\VersionParser;
use Symfony\Component\Filesystem\Filesystem;

final class PluginArchive
{
    /** @return array{id:string, bundle:string, namespace:string, package:string, version:string} */
    public function unpack(string $path, string $target, ZipRegistry $registry): array
    {
        $zip = new \ZipArchive();
        if (filesize($path) > 10000000 || true !== $zip->open($path, \ZipArchive::RDONLY | \ZipArchive::CHECKCONS)) {
            throw new UserFacingError('Choose a valid plugin ZIP up to 10 MB.');
        }
        try {
            $files = $this->files($zip);
            $fs = new Filesystem();
            foreach ($files as $name => $index) {
                $data = $zip->getFromIndex($index, 10000001);
                if (false === $data || strlen($data) !== $zip->statIndex($index)['size']) {
                    throw new UserFacingError('A plugin file could not be read.');
                }
                $fs->dumpFile($target.'/'.$name, $data);
            }
        } finally {
            $zip->close();
        }

        return $this->metadata($target, $registry);
    }

    /** @return array<string, int> */
    private function files(\ZipArchive $zip): array
    {
        if ($zip->numFiles > 1500) {
            throw new UserFacingError('The plugin contains too many files.');
        }
        $total = 0;
        $files = [];
        for ($i = 0; $i < $zip->numFiles; ++$i) {
            $stat = $zip->statIndex($i);
            if (!$stat || !$zip->getExternalAttributesIndex($i, $os, $attributes)) {
                throw new UserFacingError('Invalid ZIP entry.');
            }
            $name = $stat['name'];
            $dir = str_ends_with($name, '/');
            $total += $stat['size'];
            if (strlen($name) > 240 || str_contains($name, './') || str_ends_with($name, '.') || !preg_match('~^(?:[a-zA-Z0-9_-][a-zA-Z0-9_.-]*/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*/?$~D', $name)
                || !in_array(($attributes >> 16) & 0170000, [0, $dir ? 0040000 : 0100000], true)
                || \ZipArchive::EM_NONE !== $stat['encryption_method'] || $stat['size'] > 10000000 || $total > 40000000) {
                throw new UserFacingError('The ZIP contains an unsafe, encrypted or oversized entry.');
            }
            if (isset($files[$name])) {
                throw new UserFacingError('Duplicate ZIP entry.');
            }
            if (!$dir) {
                $files[$name] = $i;
            }
        }
        $prefix = isset($files['plugin.json']) ? '' : explode('/', (string) array_key_first($files))[0].'/';
        $result = $seen = [];
        foreach ($files as $path => $index) {
            $name = substr((string) $path, strlen($prefix));
            $key = strtolower($name);
            if (!str_starts_with((string) $path, $prefix) || '' === $name || isset($seen[$key])
                || str_starts_with($key, 'resources/public/') || 'candidate.json' === $key || str_starts_with($key, 'vendor/')
                || (str_starts_with($key, 'public/') && preg_match('~\.(php\d*|phtml|phar|cgi|pl|py|shtml)(\.|/|$)~', $key))
                || (str_starts_with($key, 'public/') && !preg_match('/\.(css|js|mjs|map|woff2?|ttf|svg|png|jpe?g|gif|webp|avif|ico)$/D', $key))) {
                throw new UserFacingError('Check the plugin folder structure and public assets.');
            }
            $seen[$key] = true;
            $result[$name] = $index;
        }

        return $result;
    }

    /** @return array{id:string, bundle:string, namespace:string, package:string, version:string} */
    private function metadata(string $target, ZipRegistry $registry): array
    {
        $plugin = $this->manifest($target.'/plugin.json');
        $composer = $this->manifest($target.'/composer.json');
        $id = $plugin['id'] ?? null;
        $bundle = $plugin['bundle'] ?? null;
        $version = $plugin['version'] ?? null;
        $package = $composer['name'] ?? null;
        $psr = $composer['autoload']['psr-4'] ?? null;
        if (!is_string($id) || strlen($id) > 80 || !preg_match('/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/D', $id)
            || !is_string($bundle) || !preg_match('/^([A-Za-z_][A-Za-z0-9_]*\\\\)+[A-Za-z_][A-Za-z0-9_]*Bundle$/D', $bundle)
            || !is_string($version) || !preg_match('/^\d+\.\d+\.\d+$/D', $version)
            || !is_string($package) || !preg_match('~^[a-z0-9_.-]+/[a-z0-9_.-]+$~D', $package)
            || 'symfony-bundle' !== ($composer['type'] ?? null) || !is_array($psr) || 1 !== count($psr)) {
            throw new UserFacingError('Invalid plugin metadata. Check plugin.json and composer.json.');
        }
        $namespace = substr($bundle, 0, (int) strrpos($bundle, '\\') + 1);
        $class = substr($bundle, strlen($namespace));
        if ('src/' !== ($psr[$namespace] ?? null) || !is_file($target.'/src/'.$class.'.php')) {
            throw new UserFacingError('The bundle must use its own PSR-4 namespace under src/.');
        }
        foreach (ClassLoader::getRegisteredLoaders() as $loader) {
            if (isset($loader->getPrefixesPsr4()[$namespace]) || $loader->findFile($bundle)) {
                throw new UserFacingError('The bundle namespace is already installed by Composer.');
            }
        }
        $this->checkDependents($registry, $package, $version);
        $this->dependencies($composer, $registry);

        return compact('id', 'bundle', 'namespace', 'package', 'version');
    }

    /** @return array<string, mixed> */
    private function manifest(string $file): array
    {
        $data = is_file($file) && filesize($file) <= 65536 ? json_decode(file_get_contents($file), true, 16) : null;
        if (!is_array($data)) {
            throw new UserFacingError('Include valid plugin.json and composer.json files in the plugin root.');
        }

        return $data;
    }

    /** @param array<string, mixed> $composer */
    private function dependencies(array $composer, ZipRegistry $registry): void
    {
        if (!isset($composer['require']['cms89/plugin-api']) || !is_array($composer['require']) || !is_array($composer['conflict'] ?? [])) {
            throw new UserFacingError('Declare the required cms89/plugin-api version in composer.json.');
        }
        $versions = array_column($registry->entries, 'version', 'package');
        unset($versions[$composer['name']]);
        foreach (['require', 'conflict'] as $group) {
            foreach ($composer[$group] ?? [] as $name => $constraint) {
                if (!is_string($name) || !is_string($constraint)) {
                    throw new UserFacingError('Invalid dependency declaration.');
                }
                try {
                    $matches = match (true) {
                        isset($versions[$name]) => Semver::satisfies($versions[$name], $constraint),
                        'php' === $name => Semver::satisfies(PHP_VERSION, $constraint),
                        str_starts_with($name, 'ext-') => extension_loaded(substr($name, 4)) && Semver::satisfies(phpversion(substr($name, 4)) ?: '0', $constraint),
                        default => InstalledVersions::isInstalled($name) && InstalledVersions::satisfies(new VersionParser(), $name, $constraint),
                    };
                } catch (\UnexpectedValueException) {
                    throw new UserFacingError('Invalid version constraint in composer.json.');
                }
                if ($matches !== ('require' === $group)) {
                    throw new UserFacingError('Incompatible dependency: '.$name.' '.$constraint.'. Check the server or install through Composer.');
                }
            }
        }
    }

    /** Composer cannot resolve the private ZIP manifests when it changes vendor/. */
    public function checkInstalled(ZipRegistry $registry): void
    {
        foreach ($registry->entries as $entry) {
            if (InstalledVersions::isInstalled($entry['package'])) {
                throw new UserFacingError($entry['package'].' is installed through both ZIP and Composer.');
            }
            $manifest = $this->manifest($registry->root.'/'.$entry['directory'].'/composer.json');
            if (($manifest['name'] ?? null) !== $entry['package']) {
                throw new UserFacingError('Unexpected package in the installed manifest for '.$entry['package'].'.');
            }
            $this->dependencies($manifest, $registry);
        }
        if ($registry->entries) {
            $this->checkConstraints($registry, array_column($registry->entries, 'version', 'package'));
        }
    }

    public function checkDependents(ZipRegistry $registry, string $package, ?string $version): void
    {
        $this->checkConstraints($registry, [$package => $version]);
    }

    /** @param array<string, ?string> $versions A null version means removal. */
    private function checkConstraints(ZipRegistry $registry, array $versions): void
    {
        foreach ($this->dependentManifests($registry, $versions) as $existing) {
            $name = $existing['name'] ?? 'the root project';
            foreach (array_intersect_key($existing['require'] ?? [], $versions) as $package => $required) {
                $version = $versions[$package];
                if (is_string($required) && (null === $version || !Semver::satisfies($version, $required))) {
                    throw new UserFacingError($name.' requires '.$package.' '.$required.'.');
                }
            }
            foreach (array_intersect_key($existing['conflict'] ?? [], $versions) as $package => $conflict) {
                $version = $versions[$package];
                if (null !== $version && is_string($conflict) && Semver::satisfies($version, $conflict)) {
                    throw new UserFacingError('This version conflicts with '.$name.'.');
                }
            }
        }
    }

    /**
     * @param array<string, ?string> $versions
     *
     * @return iterable<array<string, mixed>>
     */
    private function dependentManifests(ZipRegistry $registry, array $versions): iterable
    {
        $paths = [];
        foreach ($registry->entries as $entry) {
            if (!array_key_exists($entry['package'], $versions)) {
                $paths[] = $registry->root.'/'.$entry['directory'];
            }
        }
        // Composer cannot see ZIP packages. Check the host and all installed package types once.
        foreach (InstalledVersions::getAllRawData() as $data) {
            $paths[] = $data['root']['install_path'];
            foreach ($data['versions'] as $package) {
                if (isset($package['install_path'])) {
                    $paths[] = $package['install_path'];
                }
            }
        }
        $seen = [];
        foreach (array_unique($paths) as $path) {
            if (!$path || !is_file($path.'/composer.json')) {
                continue;
            }
            $existing = json_decode(file_get_contents($path.'/composer.json'), true);
            if (is_array($existing)) {
                $seen[$existing['name'] ?? ''] = true;
                yield $existing;
            }
        }

        // Metapackages and distributions without composer.json only have installed metadata.
        foreach (ClassLoader::getRegisteredLoaders() as $vendor => $loader) {
            $file = $vendor.'/composer/installed.json';
            if (!is_file($file)) {
                continue;
            }
            $installed = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
            foreach ($installed['packages'] ?? $installed as $package) {
                if (!isset($seen[$package['name']])) {
                    yield $package;
                }
            }
        }
    }
}
