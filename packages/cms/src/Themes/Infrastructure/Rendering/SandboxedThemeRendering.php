<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Rendering;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteIdentity;
use Cms89\Cms\Site\Contracts\SiteIdentityProvider;
use Cms89\Cms\Themes\Application\PageSidebarContext;
use Cms89\Cms\Themes\Application\ThemeRendering;
use Cms89\Cms\Themes\Contracts\CurrentTheme;
use Cms89\Cms\Themes\Contracts\Theme;
use Psr\Log\LoggerInterface;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\AutowireServiceClosure;
use Twig\Markup;

#[AsAlias(ThemeRendering::class)]
final class SandboxedThemeRendering implements ThemeRendering
{
    /** @var array<string, array{environment: \Twig\Environment, sandbox: \Twig\Sandbox\Sandbox, budget: ThemeRenderBudget}> */
    private array $sandboxes = [];

    private array $contexts = [];

    public function __construct(
        private readonly CurrentTheme $current,
        private readonly ThemeSandboxFactory $factory,
        private readonly ThemeAssets $assets,
        private readonly LoggerInterface $logger,
        #[AutowireServiceClosure(ConfiguredThemeAreaRendering::class)] private readonly ?\Closure $areas = null,
        private readonly ?PageSidebarContext $sidebars = null,
        private readonly ?SiteIdentityProvider $siteIdentity = null,
    ) {
    }

    public function render(string $slot, array $data, array $fragments, string $fallback): string
    {
        $view = $this->current->get();
        $theme = $view->theme;
        if (!in_array($slot, Theme::TEMPLATE_SLOTS, true) || !isset($theme->templates[$slot])) {
            return $fallback;
        }
        try {
            $data = $this->publicData($data);
            $slots = [];
            foreach ($fragments as $name => $html) {
                if (!is_string($name) || (!is_string($html) && !$html instanceof Markup)) {
                    throw new \InvalidArgumentException('Theme fragments must contain rendered HTML strings.');
                }
                $slots[$name] = new Markup((string) $html, 'UTF-8');
            }
            $key = $theme->directory.':'.$theme->fingerprint;
            $runtime = $this->sandboxes[$key] ??= $this->factory->create($theme, function (string $name): string {
                return null === $this->areas ? '' : ($this->areas)()->render($name, $this->contexts[array_key_last($this->contexts)] ?? []);
            }, fn (): string => $this->siteIdentity?->language() ?? 'en');
            $context = [
                ...$data,
                'site' => $data['site'] ?? $this->siteIdentity?->get() ?? [...SiteIdentity::defaults(), 'homeUrl' => $this->assets->homeUrl()],
                'settings' => $view->settings,
                'sidebarAreas' => $this->sidebars?->all() ?? [],
                'slots' => $slots,
            ];

            $runtime['budget']->begin();

            $this->contexts[] = $data;
            try {
                return $runtime['sandbox']->render($theme->templates[$slot], $context);
            } finally {
                array_pop($this->contexts);
            }
        } catch (\Throwable $error) {
            $this->logger->error('A theme template failed; the core layout was used.', ['theme' => $theme->id, 'slot' => $slot, 'exception' => $error]);
            if ($view->preview) {
                return '<p class="theme-preview-error" role="alert">Theme preview: the '.htmlspecialchars($slot, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8').' template could not render. '.htmlspecialchars($error->getMessage(), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8').'</p>'.$fallback;
            }

            return $fallback;
        }
    }

    public function styles(): array
    {
        $theme = $this->current->get()->theme;
        $styles = [];
        foreach ($theme->styles as $path) {
            try {
                $styles[] = $this->assets->url($theme, $path);
            } catch (UserFacingError $error) {
                $this->logger->warning('A theme stylesheet is unavailable.', ['theme' => $theme->id, 'asset' => $path]);
            }
        }

        return $styles;
    }

    public function tokens(): string
    {
        $settings = $this->current->get()->settings;
        $font = 'serif' === $settings['font'] ? 'Georgia,"Times New Roman",serif' : '"Segoe UI",system-ui,-apple-system,sans-serif';
        $width = 'wide' === $settings['width'] ? '1100px' : '800px';
        $radius = ['square' => '0', 'soft' => '8px', 'round' => '18px'][$settings['radius']];

        return implode(';', [
            '--theme-accent:'.$settings['accent'], '--theme-background:'.$settings['background'],
            '--theme-text:'.$settings['text'], '--theme-muted:'.$settings['muted'],
            '--theme-font-body:'.$font, '--theme-font-heading:'.$font,
            '--theme-content-width:'.$width, '--theme-radius:'.$radius,
        ]);
    }

    public function info(): array
    {
        $view = $this->current->get();

        return ['id' => $view->theme->id, 'name' => $view->theme->name, 'version' => $view->theme->version, 'preview' => $view->preview, 'settings' => $view->settings, 'error' => $view->error];
    }

    public function asset(string $path): string
    {
        return $this->assets->url($this->current->get()->theme, $path);
    }

    private function publicData(mixed $value, int $depth = 0): mixed
    {
        if ($depth > 16 || is_object($value) || is_resource($value)) {
            throw new \InvalidArgumentException('Themes accept only public scalar arrays.');
        }
        if (is_array($value)) {
            foreach ($value as $key => $item) {
                $value[$key] = $this->publicData($item, $depth + 1);
            }
        }

        return $value;
    }
}
