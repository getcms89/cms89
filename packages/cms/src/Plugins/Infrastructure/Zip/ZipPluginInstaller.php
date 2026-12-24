<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Zip;

use Cms89\Cms\Plugins\Contracts\BrowserPluginInstaller;
use Cms89\Cms\Plugins\Contracts\PluginInstaller;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PluginView;
use Cms89\Cms\Plugins\Domain\PluginStateRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Composer\InstalledVersions;
use Psr\Log\LoggerInterface;
use Symfony\Component\Console\Output\BufferedOutput;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpKernel\KernelInterface;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Process\PhpExecutableFinder;
use Symfony\Component\Process\Process;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

#[AsAlias(PluginInstaller::class)]
final readonly class ZipPluginInstaller implements BrowserPluginInstaller
{
    public function __construct(
        private KernelInterface $kernel,
        private PluginManager $plugins,
        private PluginStateRepository $states,
        private LockFactory $locks,
        private PluginArchive $archive,
        private Filesystem $fs,
        private LoggerInterface $logger,
        private PreparePluginCommand $prepare,
        private RequestStack $requests,
        private UrlGeneratorInterface $urls,
        #[Autowire('%env(bool:default::CMS89_PLUGIN_UPLOADS)%')]
        private ?bool $enabled,
    ) {
    }

    public function available(): bool
    {
        return $this->enabled && $this->kernel instanceof ZipPluginHost;
    }

    public function revision(string $id): ?string
    {
        if (!$this->kernel instanceof ZipPluginHost) {
            return null;
        }
        $entry = $this->kernel->zipPlugins()->entries[$id] ?? null;

        return $entry && !InstalledVersions::isInstalled($entry['package']) ? $entry['directory'] : null;
    }

    public function install(string $archive): string
    {
        return $this->change(null, $archive);
    }

    public function update(string $id, string $archive): void
    {
        $this->change($id, $archive);
    }

    public function uninstall(string $id): void
    {
        $this->change($id, null);
    }

    public function stage(?string $id, ?string $archive, string $csrf): string
    {
        return $this->change($id, $archive, $csrf);
    }

    public function finish(string $ticket): string
    {
        return $this->change(null, null, ticket: $ticket);
    }

    private function change(?string $requested, ?string $archive, ?string $csrf = null, ?string $ticket = null): string
    {
        if (!$this->available() || !$this->kernel instanceof ZipPluginHost) {
            throw new UserFacingError('Plugin uploads are disabled.');
        }
        $lock = $this->locks->createLock(PluginManager::CHANGE_LOCK, 180);
        if (!$lock->acquire()) {
            throw new UserFacingError('Another plugin change is in progress. Try again.');
        }
        $snapshot = $this->kernel->zipPlugins();
        $directory = ZipRegistry::directory($ticket ??= bin2hex(random_bytes(32)));
        $target = $snapshot->root.'/'.$directory;
        $pending = $target.'/.change.json';
        $candidate = $target.'/candidate.json';
        $cleanup = false;
        try {
            if (null !== $snapshot->staged) {
                if ($snapshot->staged !== $directory || !is_file($pending) || filemtime($pending) < time() - ZipRegistry::CONFIRM_SECONDS) {
                    throw new UserFacingError('Plugin confirmation expired.');
                }
                $registry = new ZipRegistry($snapshot->root, autoload: false);
                $plan = json_decode(file_get_contents($pending), true, flags: JSON_THROW_ON_ERROR);
                if ($plan['base'] !== $registry->suffix || !unlink($pending)) {
                    throw new UserFacingError('Installed plugins changed. Try again.');
                }
                $cleanup = true;
                $id = $plan['id'];
                if (null === $plan['digest'] && $this->states->find($id)?->isEnabled()) {
                    throw new UserFacingError('Disable the plugin before uninstalling it.');
                }
                $entry = $snapshot->entries[$id] ?? $registry->entries[$id];

                return $this->publish($registry, $directory, $id, $entry, $plan['expected'], $plan['digest'], $snapshot->suffix, true);
            }
            if (null === $archive && null === $requested) {
                throw new UserFacingError('Plugin confirmation expired.');
            }
            $registry = $snapshot;
            $entries = $registry->entries;
            if (!$registry->isCurrent()) {
                throw new UserFacingError('Installed plugins changed. Reload the page and try again.');
            }
            $this->discardExpired($registry);
            $cleanup = true;
            if (null !== $requested) {
                $revision = $this->revision($requested);
                if (null === $revision || !preg_match('/^[a-f0-9]{32}$/D', $revision)) {
                    throw new UserFacingError('Only plugins installed from ZIP can be managed here.');
                }
            }
            $installed = array_column($this->plugins->all(), null, 'id');
            $this->fs->mkdir($target, 0755);
            if (null === $archive) {
                $id = $requested;
                $entry = $entries[$id];
                $this->checkRemoval($registry, $id, $installed);
                unset($installed[$id]);
                unset($entries[$id]);
            } else {
                $entry = $this->archive->unpack($archive, $target, $registry);
                $id = $entry['id'];
                unset($entry['id']);
                if (null === $requested && isset($installed[$id])) {
                    throw new UserFacingError('This plugin is already installed. Use its update action or Composer.');
                }
                $this->checkRelease($registry, $requested, $id, $entry, $target);
                $entries[$id] = $entry + ['directory' => $directory];
            }
            // Even removing the last plugin must never revive an older production container.
            $manifest = ['_generation' => $directory] + $entries;
            $this->fs->dumpFile($candidate, json_encode($manifest, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT));
            $expected = array_keys($installed);
            if (null !== $archive && !isset($installed[$id])) {
                $expected[] = $id;
            }
            $digest = null === $archive ? null : hash_file('sha256', $archive);
            if (null !== $csrf) {
                $session = $this->requests->getSession();
                $this->fs->dumpFile($pending, json_encode([
                    'path' => $this->urls->generate('admin_plugin_finish'),
                    'cookie' => $session->getName(), 'proof' => ZipRegistry::proof($session->getId(), $csrf),
                    'base' => $registry->suffix, 'id' => $id, 'digest' => $digest, 'expected' => $expected,
                ], JSON_THROW_ON_ERROR));
                $cleanup = false;

                return $ticket;
            }

            return $this->publish($registry, $directory, $id, $entry, $expected, $digest, ZipRegistry::suffix($manifest), false);
        } catch (UserFacingError $error) {
            throw $error;
        } catch (\Throwable $error) {
            $this->logger->error('ZIP installation failed.', ['exception' => $error]);
            throw new UserFacingError('Installation failed. Check file permissions and the server logs.', 0, $error);
        } finally {
            if ($cleanup && !in_array($directory, array_column($snapshot->liveEntries(), 'directory'), true)) {
                $this->cleanup($target);
            }
            $lock->release();
        }
    }

    /**
     * @param array{bundle:string,namespace:string,package:string,version:string} $entry
     * @param list<string>                                                        $expected
     */
    private function publish(ZipRegistry $registry, string $directory, string $id, array $entry, array $expected, ?string $digest, string $suffix, bool $web): string
    {
        $target = $registry->root.'/'.$directory;
        $candidate = $target.'/candidate.json';
        $old = isset($registry->entries[$id]) ? $registry->root.'/'.$registry->entries[$id]['directory'] : null;
        $published = false;
        $assets = $destination = $receipt = $backup = null;
        $removing = null === $digest;
        $caches = $this->candidateCaches($web ? $suffix : $registry->suffix, $suffix);
        try {
            $hadAssets = null !== $old && is_dir($old.'/public');
            $name = strtolower(substr($entry['bundle'], strlen($entry['namespace']), -6));
            $destination = $this->kernel->getProjectDir().'/public/bundles/'.$name;
            $record = $registry->root.'/.assets-'.$id;
            $source = $target.'/public';
            // The interrupted release may be the first to publish assets. Only a retry can verify their contents.
            if (!$hadAssets && !is_dir($source) && is_file($record) && file_exists($destination)) {
                throw new UserFacingError('A previous installation was interrupted. Retry the ZIP containing the published assets first.');
            }
            if ($hadAssets || is_dir($source)) {
                if (is_link($destination) && (!$hadAssets || realpath($destination) !== realpath($old.'/public'))) {
                    throw new UserFacingError('The public asset link belongs to a different package.');
                }
                $hasMarker = $this->hasAssetReceipt($destination, $record);
                // A repacked ZIP can have exactly the files published before an interrupted registry swap.
                $reuse = $hasMarker && is_dir($source)
                    && $this->assetsMatch($source, $destination, true)
                    && $this->assetsMatch($destination, $source, false);
                if (!$reuse && $hadAssets && is_dir($destination) && !is_link($destination)) {
                    if (!$this->assetsMatch($old.'/public', $destination, $hasMarker)) {
                        throw new UserFacingError('The public bundle directory contains additional or modified files. Back them up and restore the original files first.');
                    }
                    if ($hasMarker) {
                        // The previous registry rename succeeded but receipt cleanup was interrupted.
                        $this->fs->remove([$destination.'/.cms89-install', $record]);
                    }
                }
                if (!$removing && is_dir($source)) {
                    $receipt = $record;
                    if (!$reuse) {
                        $assets = $this->stageAssets($source, $destination, $receipt, $digest, $hadAssets);
                    }
                }
            }
            if ($web) {
                $output = new BufferedOutput();
                if (0 !== $this->prepare->prepare($output, $directory, $id, $removing, $expected)) {
                    $this->failed($output->fetch());
                }
            } else {
                $this->verify($directory, $id, $removing, $expected);
            }
            if ($removing) {
                $this->fs->dumpFile($registry->removedFile($id), json_encode($registry->history($id), JSON_THROW_ON_ERROR));
            }
            if ($hadAssets && is_dir($destination) && (null !== $assets || null === $receipt)) {
                $saved = dirname($destination).'/.cms89-old-'.$directory;
                $this->swap($destination, $saved);
                $backup = $saved;
            }
            if (null !== $assets) {
                $this->swap($assets, $destination);
                $assets = $destination;
            }
            if (null !== $old) {
                // Cleanup always rechecks the live registry, even if publication fails.
                $this->fs->touch($old.'/.retired');
            }
            $this->fs->rename($candidate, $registry->file, true);
            $published = true;
            $records = $removing ? [$registry->pendingFile($id)] : [$registry->pendingFile($id), $registry->removedFile($id)];
            if (null !== $receipt) {
                $records[] = $destination.'/.cms89-install';
                $records[] = $receipt;
            }
            foreach ($records as $record) {
                if (is_file($record) && !@unlink($record)) {
                    $this->logger->warning('Could not remove an installation record for {id}.', ['id' => $id]);
                }
            }

            return $id;
        } finally {
            if ($published) {
                $this->cleanup($backup, $removing ? $target : null);
            } else {
                $this->cleanup($assets, ...$caches);
                if (null !== $backup) {
                    $this->swap($backup, $destination);
                }
                if (null !== $receipt && (null !== $assets || !file_exists($destination))) {
                    @unlink($receipt);
                }
            }
        }
    }

    /** @param array{bundle:string,namespace:string,package:string,version:string} $entry */
    private function checkRelease(ZipRegistry $registry, ?string $requested, string $id, array $entry, string $target): void
    {
        if (null !== $requested && $requested !== $id) {
            throw new UserFacingError('Choose an update for the selected plugin.');
        }
        $others = $registry->entries;
        unset($others[$id]);
        if ((null === $requested && isset($registry->entries[$id]))
            || InstalledVersions::isInstalled($entry['package']) || in_array($entry['package'], array_column($others, 'package'), true)
            || in_array($entry['namespace'], array_column($others, 'namespace'), true)) {
            throw new UserFacingError('This plugin is already installed. Use its update action or Composer.');
        }
        $history = $registry->history($id);
        $state = $this->states->find($id);
        if (null === $history) {
            if ($state || null !== $requested) {
                throw new UserFacingError('Cannot verify the origin of the saved settings.');
            }

            return;
        }
        if ($entry['package'] !== $history['package'] || $entry['bundle'] !== $history['bundle']) {
            throw new UserFacingError('The package and bundle must match the original plugin.');
        }
        if (version_compare($entry['version'], $history['version'], null === $requested ? '<' : '<=')) {
            throw new UserFacingError('Choose a newer release. The last installed version is '.$history['version'].'.');
        }
        if (array_diff_assoc($history['migrations'], ZipRegistry::migrationHashes($target))) {
            throw new UserFacingError('The release must include all previous migration files unchanged.');
        }
        if (null === $requested && $state?->isEnabled()) {
            throw new UserFacingError('Cannot restore an enabled plugin automatically.');
        }
    }

    /** @param array<string, PluginView> $installed */
    private function checkRemoval(ZipRegistry $registry, string $id, array $installed): void
    {
        if ($this->states->find($id)?->isEnabled()) {
            throw new UserFacingError('Disable the plugin before uninstalling it.');
        }
        foreach ($installed as $plugin) {
            if ($id !== $plugin->id && in_array($id, $plugin->requires, true)) {
                throw new UserFacingError($plugin->name.' depends on this plugin. Remove it first.');
            }
        }
        $this->archive->checkDependents($registry, $registry->entries[$id]['package'], null);
    }

    /** @return list<string> */
    private function candidateCaches(string $current, string $candidate): array
    {
        $paths = [];
        foreach (array_unique([$this->kernel->getCacheDir(), $this->kernel->getBuildDir()]) as $path) {
            if (str_ends_with($path, $current)) {
                $paths[] = substr($path, 0, strlen($path) - strlen($current)).$candidate;
            }
        }

        return $paths;
    }

    private function discardExpired(ZipRegistry $registry): void
    {
        foreach (glob($registry->root.'/*/.change.json') ?: [] as $file) {
            $path = dirname($file);
            $directory = basename($path);
            if (!preg_match('/^[a-f0-9]{32}$/D', $directory) || is_link($path) || is_link($file)
                || filemtime($file) >= time() - ZipRegistry::CONFIRM_SECONDS
                || in_array($directory, array_column($registry->entries, 'directory'), true)) {
                continue;
            }
            $manifest = $path.'/candidate.json';
            $entries = is_file($manifest) && !is_link($manifest) ? json_decode(file_get_contents($manifest), true) : null;
            if ($directory === ($entries['_generation'] ?? null)) {
                $suffix = ZipRegistry::suffix($entries);
                if ($suffix !== $registry->suffix) {
                    $this->cleanup($path, ...$this->candidateCaches($registry->suffix, $suffix));
                }
            }
        }
    }

    private function cleanup(?string ...$paths): void
    {
        foreach ($paths as $path) {
            if (null !== $path) {
                try {
                    $this->fs->remove($path);
                } catch (\Throwable $error) {
                    $this->logger->warning('Plugin cleanup failed.', ['exception' => $error]);
                }
            }
        }
    }

    // Same-directory rename only. A copy fallback could expose partially published assets.
    private function swap(string $from, string $to): void
    {
        if (file_exists($to) || is_link($to) || !@rename($from, $to)) {
            throw new UserFacingError('Could not switch public assets. Check the bundle directory permissions.');
        }
    }

    /** Check every destination entry against the source. Call in both directions for an exact match. */
    private function assetsMatch(string $source, string $destination, bool $hasMarker): bool
    {
        $files = new \RecursiveDirectoryIterator($destination, \FilesystemIterator::SKIP_DOTS);
        foreach (new \RecursiveIteratorIterator($files, \RecursiveIteratorIterator::SELF_FIRST) as $file) {
            if ($hasMarker && $file->getPathname() === $destination.'/.cms89-install') {
                continue;
            }
            $original = $source.substr($file->getPathname(), strlen($destination));
            if ($file->isLink() || ($file->isDir() ? !is_dir($original) : (!$file->isFile() || !is_file($original)
                || hash_file('sha256', $original) !== hash_file('sha256', $file->getPathname())))) {
                return false;
            }
        }

        return true;
    }

    private function hasAssetReceipt(string $destination, string $receipt): bool
    {
        $marker = $destination.'/.cms89-install';

        return !is_link($destination) && is_file($receipt) && !is_link($receipt) && is_file($marker) && !is_link($marker)
            && preg_match('/^[a-f0-9]{64}:([a-f0-9]{32})$/D', file_get_contents($receipt), $match)
            && hash_equals($match[1], file_get_contents($marker));
    }

    private function stageAssets(string $source, string $destination, string $receipt, string $digest, bool $replacing): string
    {
        $this->fs->mkdir(dirname($destination));
        if ((file_exists($destination) || is_link($destination)) && (!$replacing || !is_dir($destination))) {
            throw new UserFacingError('The public asset directory is already in use.');
        }
        $token = bin2hex(random_bytes(16));
        $staging = dirname($destination).'/.cms89-'.$token;
        if (!@mkdir($staging, 0755)) {
            throw new UserFacingError('Could not create the public asset directory.');
        }
        try {
            $this->fs->mirror($source, $staging);
            $this->fs->dumpFile($staging.'/.cms89-install', $token);
            $this->fs->dumpFile($receipt, $digest.':'.$token);

            return $staging;
        } catch (\Throwable $error) {
            $this->fs->remove($staging);
            throw $error;
        }
    }

    /** @param list<string> $expected */
    private function verify(string $directory, string $id, bool $removing, array $expected): void
    {
        $php = (new PhpExecutableFinder())->find(false);
        if (!$php) {
            throw new UserFacingError('PHP CLI is required to install plugins.');
        }
        $process = new Process([$php, 'bin/console', 'cms89:plugins:prepare', '--no-interaction'], $this->kernel->getProjectDir(), [
            'APP_ENV' => $this->kernel->getEnvironment(),
            'APP_DEBUG' => $this->kernel->isDebug() ? '1' : '0',
            'CMS89_PLUGIN_CANDIDATE' => $directory,
            'CMS89_PLUGIN_ID' => $id,
            'CMS89_PLUGIN_EXPECTED' => json_encode($expected, JSON_THROW_ON_ERROR),
            'CMS89_PLUGIN_REMOVE' => $removing ? $id : false,
        ]);
        $process->setTimeout(90);
        $process->run();
        if (!$process->isSuccessful() || !str_contains($process->getOutput(), 'prepared:'.$directory)) {
            $this->failed($process->getOutput(), $process->getErrorOutput());
        }
    }

    private function failed(string $output, string $error = ''): never
    {
        $this->logger->error('Plugin preparation failed. {detail}', ['detail' => substr($error.$output, 0, 2048)]);
        foreach ([PreparePluginCommand::MIGRATION_LAYOUT_ERROR, PreparePluginCommand::SETTINGS_ROUTE_ERROR] as $message) {
            if (str_contains($output, $message)) {
                throw new UserFacingError($message);
            }
        }
        if (preg_match('/^Circular plugin dependency: [a-z0-9-]+(?: -> [a-z0-9-]+)+\.$/m', $output, $match)) {
            throw new UserFacingError($match[0]);
        }
        throw new UserFacingError('The plugin failed its Symfony startup, provider or migration checks. Check the server logs.');
    }
}
