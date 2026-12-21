<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\UI\Twig;

use Cms89\Cms\Themes\Application\PageSidebarContext;
use Cms89\Cms\Themes\Application\ThemeRendering;
use Twig\Extension\AbstractExtension;
use Twig\Markup;
use Twig\TwigFunction;

final class ThemeExtension extends AbstractExtension
{
    public function __construct(
        private readonly ThemeRendering $themes,
        private readonly ?PageSidebarContext $sidebars = null,
    ) {
    }

    public function getFunctions(): array
    {
        return [
            new TwigFunction('theme_page_sidebar', function (array $choice = [], string $kind = 'page', bool $isHome = false): void {
                $this->sidebars?->select($choice, $kind, $isHome);
            }),
            new TwigFunction('theme_render', $this->render(...)),
            new TwigFunction('theme_styles', $this->themes->styles(...)),
            new TwigFunction('theme_tokens', $this->themes->tokens(...), ['is_safe' => ['html']]),
            new TwigFunction('theme_info', $this->themes->info(...)),
            new TwigFunction('theme_asset', $this->themes->asset(...)),
        ];
    }

    public function render(string $slot, array $data = [], array $fragments = [], string|Markup $fallback = ''): Markup
    {
        return new Markup($this->themes->render($slot, $data, $fragments, (string) $fallback), 'UTF-8');
    }
}
