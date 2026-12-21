<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Application;

use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;

/** One shared rule per content kind and theme-owned sidebar region. */
final readonly class ThemeSidebarAssignments
{
    /** @return list<string> */
    public function contexts(Theme $theme, ?string $area = null): array
    {
        $contexts = [];
        foreach (ThemeSidebarConfiguration::policies($theme) as $name => $policy) {
            if (null !== $area && $area !== $name) {
                continue;
            }
            foreach ($policy['contexts'] as $context) {
                $contexts[$context] = true;
            }
        }

        return array_keys($contexts);
    }

    /** Validate a complete map; legacy scalar rules target the primary region. */
    public function submit(Theme $theme, array $assignments, array $variations): array
    {
        return $this->normalize($theme, $assignments, $variations, true);
    }

    /** An obsolete choice falls back independently without resetting other regions. */
    public function resolve(Theme $theme, array $assignments = [], array $variations = []): array
    {
        return $this->normalize($theme, $assignments, $variations, false);
    }

    /** Project a resolved map to one region, also understanding old scalar rules. */
    public function forArea(Theme $theme, array $assignments, string $area): array
    {
        $primary = array_key_first(ThemeSidebarConfiguration::policies($theme));
        $result = [];
        foreach ($this->contexts($theme, $area) as $context) {
            $choice = $this->choice($theme, $assignments[$context] ?? [], $area, $primary);
            $result[$context] = is_string($choice) ? $choice : 'theme';
        }

        return $result;
    }

    /** @return array<string, array{mode: string, area: string, variationId: ?string}> */
    public function selections(
        Theme $theme,
        array $assignments,
        array $variations,
        string $kind,
        bool $isHome = false,
    ): array {
        $resolved = $this->resolve($theme, $assignments, $variations);
        $result = [];
        foreach (ThemeSidebarConfiguration::policies($theme) as $area => $policy) {
            $context = $isHome && 'theme' !== ($resolved['home'][$area] ?? 'theme') ? 'home' : $kind;
            $choice = $resolved[$context][$area] ?? 'theme';
            $mode = match ($choice) {
                'none' => 'none',
                'area' => 'area',
                'theme' => 'default',
                default => 'variation',
            };
            $result[$area] = ['mode' => $mode, 'area' => $area, 'variationId' => 'variation' === $mode ? $choice : null];
        }

        return $result;
    }

    private function normalize(Theme $theme, array $assignments, array $variations, bool $strict): array
    {
        $policies = ThemeSidebarConfiguration::policies($theme);
        $primary = array_key_first($policies);
        $contexts = $this->contexts($theme);
        if ($strict && (([] !== $assignments && array_is_list($assignments)) || [] !== array_diff(array_keys($assignments), $contexts))) {
            throw new ThemeInvalid('Choose sidebar rules only for contexts supported by this theme.');
        }
        $result = [];
        foreach ($contexts as $context) {
            $submitted = array_key_exists($context, $assignments) ? $assignments[$context] : [];
            $allowedAreas = array_filter($policies, static fn (array $policy): bool => in_array($context, $policy['contexts'], true));
            if ($strict) {
                $known = [];
                foreach ($allowedAreas as $area => $policy) {
                    $known = [...$known, $area, ...($theme->areas[$area]['aliases'] ?? [])];
                }
                if (is_array($submitted)) {
                    if (([] !== $submitted && array_is_list($submitted)) || [] !== array_diff(array_keys($submitted), $known)) {
                        throw new ThemeInvalid('Choose sidebar regions supported by this content kind.');
                    }
                } elseif (!is_string($submitted) || !isset($allowedAreas[$primary])) {
                    throw new ThemeInvalid('Choose a valid sidebar rule for each supported region.');
                }
            }
            foreach ($allowedAreas as $area => $policy) {
                $choice = $this->choice($theme, $submitted, $area, $primary);
                if (!$this->allowed($policy, $choice, $variations)) {
                    if ($strict) {
                        throw new ThemeInvalid('Choose the theme layout, default blocks, no sidebar, or a named sidebar belonging to this region.');
                    }
                    $choice = 'theme';
                }
                $result[$context][$area] = $choice;
            }
        }

        return $result;
    }

    private function choice(Theme $theme, mixed $submitted, string $area, ?string $primary): mixed
    {
        if (!is_array($submitted)) {
            return $area === $primary ? $submitted : 'theme';
        }
        foreach ([$area, ...($theme->areas[$area]['aliases'] ?? [])] as $key) {
            if (array_key_exists($key, $submitted)) {
                return $submitted[$key];
            }
        }

        return 'theme';
    }

    private function allowed(array $policy, mixed $choice, array $variations): bool
    {
        if (!is_string($choice)) {
            return false;
        }
        if (in_array($choice, ['theme', 'area'], true)) {
            return true;
        }
        if ('none' === $choice) {
            return $policy['allowNone'];
        }

        return $policy['allowVariations'] && (bool) preg_match('/^[a-f0-9]{32}$/D', $choice)
            && is_array($variations[$choice] ?? null)
            && ($variations[$choice]['area'] ?? null) === $policy['area'];
    }
}
