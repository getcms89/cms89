<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Lock\LockFactory;

#[AsCommand(name: 'cms89:analytics:prune', description: 'Prune visitor records after 90 days and aggregates according to Analytics settings.')]
final readonly class PruneAnalytics
{
    public function __construct(private PluginManager $plugins, private ViewCounts $counts, private LockFactory $locks)
    {
    }

    public function __invoke(OutputInterface $output): int
    {
        $lock = $this->locks->createLock(PluginManager::CHANGE_LOCK);
        if (!$lock->acquire()) {
            $output->writeln('Plugin settings are busy. Try again.');

            return Command::FAILURE;
        }
        try {
            $removed = $this->counts->prune($this->plugins->settings('analytics')['retention']);
        } finally {
            $lock->release();
        }
        $output->writeln("Removed $removed analytics rows.");

        return Command::SUCCESS;
    }
}
