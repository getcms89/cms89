<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\UI\Twig;

use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\UI\Http\PluginQuery;
use Cms89\Cms\Shared\Http\OptionalRoute;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Twig\Attribute\AsTwigFunction;

#[AsAlias(PluginListContext::class)]
final readonly class PluginNavigation implements PluginListContext
{
    public function __construct(
        private PluginManager $plugins,
        private UrlGeneratorInterface $urls,
        private OptionalRoute $routes,
        private RequestStack $requests,
    ) {
    }

    public function parameters(): array
    {
        $request = $this->requests->getCurrentRequest();
        $queryParams = $request?->query->all() ?? [];
        $context = in_array($request?->attributes->get('_route'), ['admin_plugins', 'admin_plugin_switch'], true)
            ? $queryParams
            : ($queryParams['plugins'] ?? null);
        if (!is_array($context)) {
            return [];
        }
        $q = $context['q'] ?? '';
        $status = $context['status'] ?? 'all';
        $query = new PluginQuery(
            is_string($q) && mb_check_encoding($q, 'UTF-8') && mb_strlen($q) <= 200 ? $q : '',
            in_array($status, PluginQuery::STATUSES, true) ? $status : 'all',
        );

        return $query->context();
    }

    #[AsTwigFunction('plugin_list_url')]
    public function listUrl(string $id): string
    {
        return $this->urls->generate('admin_plugins', [...($this->parameters()['plugins'] ?? []), '_fragment' => 'plugin-'.$id]);
    }

    /** @return list<array{path: string, version: string}> */
    #[AsTwigFunction('plugin_styles')]
    public function styles(bool $includeDisabled = false): array
    {
        $styles = [];
        foreach ($this->plugins->all() as $plugin) {
            if (!$includeDisabled && !$this->plugins->isEnabled($plugin->id)) {
                continue;
            }
            foreach ($plugin->stylesheets as $stylesheet) {
                $styles[$stylesheet] = ['path' => $stylesheet, 'version' => $plugin->pluginVersion];
            }
        }

        return array_values($styles);
    }

    #[AsTwigFunction('plugin_admin_links')]
    public function links(): array
    {
        $links = [];
        $context = $this->parameters();
        foreach ($this->plugins->all() as $plugin) {
            $url = $this->routes->generate($plugin->settingsRoute, ['_query' => $context]);
            if (null !== $plugin->settingsRoute && null !== $url) {
                $links[] = ['id' => $plugin->id, 'name' => $plugin->name, 'route' => $plugin->settingsRoute, 'url' => $url, 'enabled' => $this->plugins->isEnabled($plugin->id)];
            }
        }

        return $links;
    }
}
