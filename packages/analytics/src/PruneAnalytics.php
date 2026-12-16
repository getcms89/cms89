<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Output\OutputInterface;

#[AsCommand(name: 'cms89:analytics:prune', description: 'Apply the Analytics retention window. Disabled by default.')]
final readonly class PruneAnalytics
{
    public function __construct(private PluginManager $plugins, private ViewCounts $counts)
    {
    }

    public function __invoke(OutputInterface $output): int
    {
        $removed = $this->counts->prune($this->plugins->settings('analytics')['retention']);
        $output->writeln("Removed $removed aggregate rows.");

        return 0;
    }
}
