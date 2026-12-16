<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\UI\Twig;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Plugins\Contracts\PublicScriptProvider;
use Symfony\Component\Asset\Packages;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Twig\Attribute\AsTwigFunction;

final readonly class PublicScripts
{
    /** @param iterable<PluginProvider> $providers */
    public function __construct(
        private PluginManager $plugins,
        #[AutowireIterator('cms89.plugin')] private iterable $providers,
        private Packages $assets,
    ) {
    }

    /** @return array<string,mixed> */
    #[AsTwigFunction('public_scripts')]
    public function scripts(string $path): array
    {
        $groups = $choices = $manifest = [];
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
                    $choices[$script->category][] = $script->name;
                    $manifest[] = $script;
                }
                if (null === $script->path || $script->path === $path) {
                    $groups[$script->position][] = [
                        'category' => $script->category,
                        'src' => null === $script->asset ? null : $this->assets->getUrl($script->asset),
                        'options' => $script->options,
                        'javascript' => $script->javascript,
                    ];
                }
            }
        }

        return ['groups' => $groups, 'choices' => $choices, 'revision' => hash('sha256', json_encode($manifest, JSON_THROW_ON_ERROR))];
    }
}
