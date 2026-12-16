<?php

declare(strict_types=1);

namespace Cms89\CustomScripts;

use Cms89\Cms\Plugins\Contracts\PluginBundle;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
use Symfony\Component\HttpKernel\Bundle\AbstractBundle;

final class Cms89CustomScriptsBundle extends AbstractBundle implements PluginBundle
{
    public function pluginId(): string
    {
        return 'custom-scripts';
    }

    public function prependExtension(ContainerConfigurator $configurator, ContainerBuilder $container): void
    {
        // Keyed by the bundle name: a host app with Doctrine's `auto_mapping: true` (the Symfony
        // recipe default) then skips this bundle instead of mapping config/doctrine a second time
        // under a `Cms89\...\Entity` namespace that does not exist.
        $container->prependExtensionConfig('doctrine', ['orm' => ['mappings' => [$this->getName() => [
            'type' => 'xml',
            'is_bundle' => false,
            'dir' => $this->getPath().'/config/doctrine',
            'prefix' => 'Cms89\\CustomScripts\\Domain',
        ]]]]);
        $container->prependExtensionConfig('doctrine_migrations', ['migrations_paths' => [
            'Cms89\\CustomScripts\\Migrations' => $this->getPath().'/migrations',
        ]]);
    }

    /** @param array<string, mixed> $config */
    public function loadExtension(array $config, ContainerConfigurator $configurator, ContainerBuilder $container): void
    {
        $configurator->import('../config/services.php');
    }
}
