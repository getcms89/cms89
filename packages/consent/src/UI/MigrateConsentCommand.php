<?php

declare(strict_types=1);

namespace Cms89\Consent\UI;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Plugins\Contracts\PublicScriptProvider;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;

#[AsCommand(name: 'cms89:consent:migrate', description: 'Enable opt-in for existing optional scripts on upgrade from the built-in banner.')]
final readonly class MigrateConsentCommand
{
    /** @param iterable<PluginProvider> $providers */
    public function __construct(
        private PluginManager $plugins,
        #[AutowireIterator('cms89.plugin')] private iterable $providers,
    ) {
    }

    public function __invoke(SymfonyStyle $io): int
    {
        $consent = $this->plugins->get('consent');
        if (0 !== $consent->version) {
            $io->note('Consent Manager was already configured. Leaving its settings and activation unchanged.');

            return Command::SUCCESS;
        }
        if (!$consent->compatible) {
            $io->note('Consent Manager remains off. '.$consent->reason);

            return Command::SUCCESS;
        }
        foreach ($this->providers as $provider) {
            if (!$provider instanceof PublicScriptProvider) {
                continue;
            }
            $id = $provider->definition()->id;
            if (!$this->plugins->isEnabled($id)) {
                continue;
            }
            foreach ($provider->scripts($this->plugins->settings($id)) as $script) {
                if ('essential' !== $script->category) {
                    $this->plugins->enable('consent', 0);
                    $io->success('Enabled Consent Manager with opt-in. Existing browser choices remain in use.');

                    return Command::SUCCESS;
                }
            }
        }
        $io->note('No optional scripts are enabled. Consent Manager remains off.');

        return Command::SUCCESS;
    }
}
