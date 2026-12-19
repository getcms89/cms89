<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Zip;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Attribute\Option;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpKernel\KernelInterface;
use Symfony\Component\Lock\LockFactory;

#[AsCommand(name: 'cms89:plugins:cleanup', description: 'List retired ZIP releases or delete them after draining old workers')]
final readonly class CleanupPluginsCommand
{
    public function __construct(private KernelInterface $kernel, private LockFactory $locks, private Filesystem $fs)
    {
    }

    public function __invoke(OutputInterface $output, #[Option('Confirm that requests and workers using old releases have stopped')] bool $drained = false): int
    {
        if (!$this->kernel instanceof ZipPluginHost) {
            return 0;
        }
        $registry = $this->kernel->zipPlugins();
        $lock = $this->locks->createLock(PluginManager::CHANGE_LOCK, 180);
        if (!$lock->acquire()) {
            throw new \RuntimeException('Another plugin change is in progress.');
        }
        try {
            if (!$registry->isCurrent()) {
                throw new \RuntimeException('The ZIP registry changed. Retry with a fresh kernel.');
            }
            $active = array_column($registry->entries, 'directory');
            foreach (glob($registry->root.'/*/.retired') ?: [] as $marker) {
                $path = dirname($marker);
                $revision = basename($path);
                if (!preg_match('/^[a-f0-9]{32}$/D', $revision) || in_array($revision, $active, true)
                    || is_link($path) || is_link($marker) || !is_file($marker)) {
                    continue;
                }
                $output->writeln($revision);
                if ($drained) {
                    $this->fs->remove($path);
                }
            }

            return 0;
        } finally {
            $lock->release();
        }
    }
}
