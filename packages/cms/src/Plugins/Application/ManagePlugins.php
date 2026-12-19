<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Application;

use Cms89\Cms\Plugins\Contracts\ConsentProvider;
use Cms89\Cms\Plugins\Contracts\PluginActivationCheck;
use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginDependencies;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PluginMissing;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Plugins\Contracts\PluginView;
use Cms89\Cms\Plugins\Contracts\ScriptPermissions;
use Cms89\Cms\Plugins\Domain\InstalledPackages;
use Cms89\Cms\Plugins\Domain\PluginState;
use Cms89\Cms\Plugins\Domain\PluginStateRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\Lock\LockFactory;

#[AsAlias(PluginManager::class)]
#[AsAlias(ScriptPermissions::class)]
final readonly class ManagePlugins implements PluginManager, ScriptPermissions
{
    /** The plugin API this installation provides; composer.json provides the matching cms89/plugin-api version. */
    public const API_VERSION = PluginManager::API_VERSION;

    /** @var array<string, PluginProvider> */
    private array $providers;
    /** @var array<string, PluginDefinition> */
    private array $definitions;
    /** @var array<string,string> */
    private array $cycles;

    public function __construct(
        #[AutowireIterator('cms89.plugin')] iterable $providers,
        private PluginStateRepository $states,
        private LockFactory $locks,
        private InstalledPackages $packages,
    ) {
        $registered = $definitions = [];
        foreach ($providers as $provider) {
            $definition = $provider->definition();
            if (isset($registered[$definition->id])) {
                throw new \LogicException('Duplicate plugin ID: '.$definition->id);
            }
            $registered[$definition->id] = $provider;
            $definitions[$definition->id] = $definition;
        }
        uasort($definitions, static fn (PluginDefinition $a, PluginDefinition $b): int => strnatcasecmp($a->name, $b->name));
        $this->providers = $registered;
        $this->definitions = $definitions;
        $this->cycles = PluginDependencies::cycles($definitions);
    }

    public function all(): array
    {
        return array_map(fn (PluginDefinition $plugin): PluginView => $this->get($plugin->id), array_values($this->definitions));
    }

    public function get(string $id): PluginView
    {
        $definition = $this->definition($id);
        $state = $this->states->find($id);
        $reason = $this->enableProblem($id);

        return new PluginView(
            $id, $definition->name, $this->packages->version($definition->package) ?? 'unknown', $definition->description,
            $state?->isEnabled() ?? false, $state?->getVersion() ?? 0,
            self::API_VERSION === $definition->apiVersion ? $this->providers[$id]->normalizeSettings($state?->getSettings() ?? $definition->initialSettings) : ($state?->getSettings() ?? []),
            $definition->settingsRoute, null === $reason, $reason, $definition->requires, $definition->stylesheets, isset($this->cycles[$id]),
        );
    }

    public function isEnabled(string $id): bool
    {
        return isset($this->definitions[$id]) && $this->enabled($id, []);
    }

    public function consentProvider(): ?ConsentProvider
    {
        $manager = null;
        foreach ($this->providers as $id => $provider) {
            if ($provider instanceof ConsentProvider && $this->isEnabled($id)) {
                // Conflicting persisted states must never let registration order decide permissions.
                if (null !== $manager) {
                    return null;
                }
                $manager = $provider;
            }
        }

        return $manager;
    }

    public function allows(string $category, bool $automatic = false): bool
    {
        if ('essential' === $category) {
            return true;
        }
        $manager = $this->consentProvider();
        if (null === $manager) {
            return false;
        }

        $policy = $manager->presentation($this->settings($manager->definition()->id));

        return (!$automatic || $policy['automatic']) && in_array($category, $policy['categories'], true);
    }

    public function settings(string $id): array
    {
        if (self::API_VERSION !== $this->definition($id)->apiVersion) {
            throw new UserFacingError('This plugin uses an unsupported plugin API.');
        }

        return $this->providers[$id]->normalizeSettings($this->states->find($id)?->getSettings() ?? $this->definitions[$id]->initialSettings);
    }

    public function configure(string $id, int $version, array $settings): PluginView
    {
        if (self::API_VERSION !== $this->definition($id)->apiVersion) {
            throw new UserFacingError('This plugin uses an unsupported plugin API.');
        }
        $normalized = $this->providers[$id]->normalizeSettings($settings);

        return $this->change($id, $version, function (PluginState $state) use ($id, $normalized): void {
            $provider = $this->providers[$id];
            if ($state->isEnabled() && $provider instanceof PluginActivationCheck
                && null !== ($reason = $provider->enableProblem($normalized))) {
                throw new UserFacingError($reason.' Disable the plugin before removing its required configuration.');
            }
            $state->configure($normalized);
        });
    }

    public function enable(string $id, int $version): PluginView
    {
        return $this->change($id, $version, function (PluginState $state) use ($id): void {
            if (null !== ($reason = $this->enableProblem($id))) {
                throw new UserFacingError($reason);
            }
            // Read package manifests only on writes, never on every public request.
            $cycles = PluginDependencies::cycles($this->definitions, $this->packages->requirements(...));
            if (isset($cycles[$id])) {
                throw new UserFacingError($cycles[$id]);
            }
            $state->setEnabled(true);
        });
    }

    public function disable(string $id, int $version): PluginView
    {
        return $this->change($id, $version, function (PluginState $state) use ($id): void {
            foreach ($this->definitions as $definition) {
                if (!isset($this->cycles[$definition->id]) && in_array($id, $definition->requires, true) && $this->states->find($definition->id)?->isEnabled()) {
                    throw new UserFacingError('Disable '.$definition->name.' first; it depends on this plugin.');
                }
            }
            $state->setEnabled(false);
        });
    }

    private function change(string $id, int $version, callable $change): PluginView
    {
        $this->definition($id);
        $lock = $this->locks->createLock(PluginManager::CHANGE_LOCK);
        if (!$lock->acquire(true)) {
            throw new \RuntimeException('Plugin settings are busy. Try again.');
        }
        try {
            $state = $this->states->find($id);
            if (!$this->packages->isCurrent($this->definitions[$id]->package) || $version !== ($state?->getVersion() ?? 0)) {
                throw new PluginConflict();
            }
            if (null === $state) {
                $state = new PluginState($id);
                $state->configure($this->definitions[$id]->initialSettings);
            }
            $change($state);
            $this->states->save($state);

            return $this->get($id);
        } finally {
            $lock->release();
        }
    }

    private function definition(string $id): PluginDefinition
    {
        return $this->definitions[$id] ?? throw new PluginMissing();
    }

    /** @param list<string> $seen */
    private function enabled(string $id, array $seen): bool
    {
        if (in_array($id, $seen, true) || !isset($this->definitions[$id])
            || self::API_VERSION !== $this->definitions[$id]->apiVersion || !$this->states->find($id)?->isEnabled()) {
            return false;
        }
        foreach ($this->definitions[$id]->requires as $dependency) {
            if (!$this->enabled($dependency, [...$seen, $id])) {
                return false;
            }
        }

        return true;
    }

    private function enableProblem(string $id): ?string
    {
        $definition = $this->definition($id);
        if (isset($this->cycles[$id])) {
            return $this->cycles[$id];
        }
        if (self::API_VERSION !== $definition->apiVersion) {
            return 'This plugin requires CMS89 plugin API '.$definition->apiVersion.'. This installation supports API '.self::API_VERSION.'.';
        }
        foreach ($definition->requires as $dependency) {
            if (!isset($this->definitions[$dependency])) {
                return 'Install the required plugin '.$dependency.' before enabling this plugin.';
            }
            if (!$this->enabled($dependency, [$id])) {
                return 'Enable '.$this->definitions[$dependency]->name.' before enabling this plugin.';
            }
        }

        $provider = $this->providers[$id];
        if ($provider instanceof ConsentProvider) {
            foreach ($this->providers as $otherId => $other) {
                if ($otherId !== $id && $other instanceof ConsentProvider && $this->states->find($otherId)?->isEnabled()) {
                    return 'Disable '.$this->definitions[$otherId]->name.' before enabling another consent provider.';
                }
            }
        }
        if ($provider instanceof PluginActivationCheck) {
            return $provider->enableProblem($this->settings($id));
        }

        return null;
    }
}
