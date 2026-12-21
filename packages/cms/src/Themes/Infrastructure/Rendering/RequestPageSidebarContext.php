<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Rendering;

use Cms89\Cms\Themes\Application\PageSidebarContext;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Contracts\CurrentTheme;
use Cms89\Cms\Themes\Contracts\PageSidebarChoices;
use Cms89\Cms\Themes\Contracts\ThemeView;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;

#[AsAlias(PageSidebarContext::class)]
final class RequestPageSidebarContext implements PageSidebarContext
{
    /** @var \WeakMap<Request, array> */
    private \WeakMap $selections;

    public function __construct(
        private readonly CurrentTheme $theme,
        private readonly PageSidebarChoices $choices,
        private readonly RequestStack $requests,
    ) {
        $this->selections = new \WeakMap();
    }

    public function select(array $choice, string $kind = 'page', bool $isHome = false): array
    {
        $request = $this->requests->getMainRequest();
        // Nested fragments cannot change the surrounding document's layout.
        if (null !== $request && $request !== $this->requests->getCurrentRequest() && isset($this->selections[$request])) {
            return $this->primary($this->selections[$request]);
        }
        $view = $this->theme->get();
        $selections = $this->choices->resolveAll($choice, $view, $kind, $isHome);
        if ($view->preview && null !== $request) {
            $selections = $this->preview($selections, $view, $request, $kind, $isHome);
        }
        if (null !== $request) {
            $this->selections[$request] = $selections;
        }

        return $this->primary($selections);
    }

    public function all(): array
    {
        $request = $this->requests->getMainRequest();

        return null !== $request && isset($this->selections[$request])
            ? $this->selections[$request]
            : $this->choices->resolveAll([], $this->theme->get());
    }

    private function primary(array $selections): array
    {
        return [] === $selections ? ['mode' => 'default', 'area' => null, 'variationId' => null] : reset($selections);
    }

    /** An administrator previews one arrangement while all other regions keep their normal rules. */
    private function preview(array $selections, ThemeView $view, Request $request, string $kind, bool $isHome): array
    {
        $query = $request->query->all();
        $preview = $query['sidebar_preview'] ?? null;
        $area = $query['sidebar_area'] ?? null;
        if (!is_string($preview) || array_key_exists('sidebar_area', $query) && !is_string($area)) {
            return $selections;
        }
        $policies = ThemeSidebarConfiguration::policies($view->theme);
        $variation = 'area' === $preview ? null : ($view->variations[$preview] ?? null);
        $area ??= $variation['area'] ?? array_key_first($policies);
        $policy = $policies[$area] ?? null;
        if (null === $policy || !(in_array($kind, $policy['contexts'], true) || $isHome && in_array('home', $policy['contexts'], true))) {
            return $selections;
        }
        if ('area' === $preview) {
            $selections[$area] = ['mode' => 'area', 'area' => $area, 'variationId' => null];
        } elseif ($policy['allowVariations'] && preg_match('/^[a-f0-9]{32}$/D', $preview) && ($variation['area'] ?? null) === $area) {
            $selections[$area] = ['mode' => 'variation', 'area' => $area, 'variationId' => $preview];
        }

        return $selections;
    }
}
