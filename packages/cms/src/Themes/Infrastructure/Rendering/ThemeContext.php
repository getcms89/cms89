<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Rendering;

use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Application\ThemeSidebarAssignments;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Contracts\CurrentTheme;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Cms89\Cms\Themes\Contracts\ThemeDesign;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Cms89\Cms\Themes\Contracts\ThemeMissing;
use Cms89\Cms\Themes\Contracts\ThemeView;
use Psr\Log\LoggerInterface;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\Security\Core\Authorization\AuthorizationCheckerInterface;

#[AsAlias(CurrentTheme::class)]
final class ThemeContext implements CurrentTheme
{
    /** @var \WeakMap<Request, ThemeView> */
    private \WeakMap $views;

    public function __construct(
        private readonly ThemeCatalog $catalog,
        private readonly ThemeManager $manager,
        private readonly RequestStack $requests,
        private readonly AuthorizationCheckerInterface $authorization,
        private readonly LoggerInterface $logger,
        private readonly ThemeAreaConfiguration $areas,
        private readonly ThemeSidebarConfiguration $sidebars,
        private readonly ThemeSidebarAssignments $assignments,
    ) {
        $this->views = new \WeakMap();
    }

    public function get(): ThemeView
    {
        $request = $this->requests->getMainRequest();
        if (null !== $request && isset($this->views[$request])) {
            return $this->views[$request];
        }
        $state = $this->manager->state();
        $id = $state->activeId;
        $previewId = $request?->query->all()['theme_preview'] ?? null;
        $preview = is_string($previewId) && preg_match('/^[a-z][a-z0-9-]{0,63}$/D', $previewId) && $this->authorization->isGranted('ROLE_ADMIN');
        if ($preview) {
            $id = $previewId;
        }
        $error = null;
        try {
            $theme = $this->catalog->get($id);
        } catch (ThemeMissing|ThemeInvalid $exception) {
            $theme = $this->catalog->get('evergreen');
            if ($preview) {
                $error = 'This preview theme is no longer installed. Showing Evergreen.';
            } else {
                $this->logger->warning('The active theme is unavailable. Using Evergreen.', ['theme' => $id]);
            }
        }
        try {
            $stored = $id === $theme->id ? ($preview ? ($state->settingsById[$id] ?? []) : $state->activeSettings) : [];
            $settings = ThemeDesign::resolve($theme, $stored);
        } catch (ThemeInvalid) {
            $settings = ThemeDesign::resolve($theme);
            $this->logger->warning('Invalid stored theme settings. Using the theme defaults.', ['theme' => $id]);
        }
        $storedAreas = $id === $theme->id ? ($preview ? ($state->areasById[$id] ?? []) : $state->activeAreas) : [];
        try {
            $areas = $this->areas->resolve($theme, is_array($storedAreas) ? $storedAreas : []);
        } catch (ThemeInvalid) {
            $areas = [];
            $this->logger->warning('Invalid theme sidebar declarations. Omitting sidebar blocks.', ['theme' => $id]);
        }
        $storedVariations = $id === $theme->id ? ($preview ? ($state->variationsById[$id] ?? []) : $state->activeVariations) : [];
        try {
            $variations = $this->sidebars->resolve($theme, is_array($storedVariations) ? $storedVariations : []);
        } catch (ThemeInvalid) {
            $variations = [];
            $this->logger->warning('Invalid theme sidebar policy. Omitting sidebar variations.', ['theme' => $id]);
        }
        $storedAssignments = $id === $theme->id ? ($preview ? ($state->sidebarAssignmentsById[$id] ?? []) : $state->activeSidebarAssignments) : [];
        try {
            $assignments = $this->assignments->resolve($theme, is_array($storedAssignments) ? $storedAssignments : [], $variations);
        } catch (ThemeInvalid) {
            $assignments = [];
            $this->logger->warning('Invalid theme sidebar assignments. Using the theme layout.', ['theme' => $id]);
        }
        $view = new ThemeView($theme, $settings, (bool) $preview, $error, $areas, $variations, $assignments);
        if (null !== $request) {
            $this->views[$request] = $view;
        }

        return $view;
    }
}
