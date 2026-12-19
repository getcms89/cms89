<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Composer;

use Cms89\Cms\Plugins\Contracts\PluginDependencies;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Plugins\Domain\InstalledPackages;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Event\ConsoleCommandEvent;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;

#[AsCommand(name: 'cms89:plugins:check', description: 'Check CMS89 plugin dependencies and ZIP compatibility')]
final readonly class CheckPluginsCommand
{
    /** @param iterable<PluginProvider> $providers */
    public function __construct(
        #[AutowireIterator('cms89.plugin')] private iterable $providers,
        private InstalledPackages $packages,
    ) {
    }

    #[AsEventListener(event: 'console.command')]
    public function beforeMigrations(ConsoleCommandEvent $event): void
    {
        if (in_array($event->getCommand()?->getName(), ['doctrine:migrations:migrate', 'doctrine:migrations:execute'], true)
            && 0 !== $this($event->getOutput())) {
            $event->disableCommand();
        }
    }

    public function __invoke(OutputInterface $output): int
    {
        try {
            $this->packages->checkCompatibility();
        } catch (UserFacingError $error) {
            $output->writeln($error->getMessage(), OutputInterface::OUTPUT_RAW);

            return 1;
        }
        $definitions = [];
        foreach ($this->providers as $provider) {
            $definition = $provider->definition();
            if (isset($definitions[$definition->id])) {
                $output->writeln('Duplicate plugin ID: '.$definition->id);

                return 1;
            }
            $definitions[$definition->id] = $definition;
        }
        $problems = PluginDependencies::cycles($definitions, $this->packages->requirements(...));
        foreach (array_unique($problems) as $problem) {
            $output->writeln($problem);
        }

        return $problems ? 1 : 0;
    }
}
