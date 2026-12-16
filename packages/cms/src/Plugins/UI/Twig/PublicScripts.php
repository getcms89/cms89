<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\UI\Twig;

use Cms89\Cms\Plugins\Contracts\ConsentProvider;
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
        $groups = $choices = $manifest = $disclosures = $identifiers = [];
        $consent = null;
        $manager = null;
        $scripts = [];
        foreach ($this->providers as $provider) {
            if (!$provider instanceof PublicScriptProvider && !$provider instanceof ConsentProvider) {
                continue;
            }
            $id = $provider->definition()->id;
            if (!$this->plugins->isEnabled($id)) {
                continue;
            }
            $settings = $this->plugins->settings($id);
            if ($provider instanceof ConsentProvider) {
                $manager = $provider;
                $consent = $provider->presentation($settings);
            }
            if ($provider instanceof PublicScriptProvider) {
                foreach ($provider->scripts($settings) as $script) {
                    $scripts[] = $script;
                }
            }
        }

        foreach ($scripts as $script) {
            if ('essential' !== $script->category) {
                // Fail closed on the server too. Do not send blocked code to the browser.
                if (!in_array($script->category, $consent['categories'] ?? [], true)) {
                    continue;
                }
                $choices[$script->category] ??= [];
                $info = $script->disclosure() ?? $manager?->legacyDisclosure($script);
                if (null === $info) {
                    $choices[$script->category][] = $script->name;
                } else {
                    $disclosures[$script->category][] = $info;
                    if (null !== $info->identifierDays) {
                        $identifiers[$script->category] = min($identifiers[$script->category] ?? PHP_INT_MAX, $info->identifierDays);
                    }
                }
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

        return [
            'groups' => $groups, 'choices' => $choices, 'consent' => $consent,
            'disclosures' => $disclosures, 'identifiers' => $identifiers,
            'revision' => hash('sha256', json_encode($manifest, JSON_THROW_ON_ERROR)),
        ];
    }
}
