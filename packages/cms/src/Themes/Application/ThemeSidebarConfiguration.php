<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Application;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;

/** Theme-owned sidebar regions and bounded, reusable arrangements. */
final readonly class ThemeSidebarConfiguration
{
    public function __construct(private ThemeAreaConfiguration $areas)
    {
    }

    /**
     * @param array<array-key, mixed> $policy
     *
     * @return array{area: string, allowNone: bool, allowVariations: bool, contexts: list<string>}
     */
    private static function definition(array $policy): array
    {
        if ([] !== array_diff(array_keys($policy), ['area', 'allowNone', 'allowVariations', 'contexts'])
            || !is_bool($policy['allowNone'] ?? null) || !is_bool($policy['allowVariations'] ?? null)) {
            throw new ThemeInvalid('Declare a page sidebar area and its allowed choices.');
        }

        $contexts = $policy['contexts'] ?? ['page', 'archive', 'home'];
        if (!is_array($contexts) || !array_is_list($contexts) || [] === $contexts
            || count($contexts) > 4 || count(array_unique($contexts, SORT_REGULAR)) !== count($contexts)) {
            throw new ThemeInvalid('Declare the content contexts supported by this sidebar.');
        }
        foreach ($contexts as $context) {
            if (!is_string($context) || !in_array($context, ['page', 'post', 'archive', 'home'], true)) {
                throw new ThemeInvalid('Choose supported sidebar contexts: page, post, archive or home.');
            }
        }

        return ['area' => $policy['area'], 'allowNone' => $policy['allowNone'], 'allowVariations' => $policy['allowVariations'], 'contexts' => $contexts];
    }

    /** @return array<string, array{area: string, allowNone: bool, allowVariations: bool, contexts: list<string>}> */
    public static function policies(Theme $theme): array
    {
        return self::definitions($theme->sidebars, $theme->areas);
    }

    /** Validate a map keyed by the canonical area ID; labels and block rules stay in areas. */
    public static function definitions(mixed $policies, array $areas): array
    {
        if (!is_array($policies) || ([] !== $policies && array_is_list($policies)) || count($policies) > 4) {
            throw new ThemeInvalid('Declare up to four named sidebar regions.');
        }
        $result = [];
        foreach ($policies as $area => $policy) {
            if (!is_string($area) || !isset($areas[$area]) || !is_array($policy)
                || array_key_exists('area', $policy) && $policy['area'] !== $area) {
                throw new ThemeInvalid('Every sidebar region must name a declared theme area.');
            }
            $result[$area] = self::definition([...$policy, 'area' => $area]);
        }

        return $result;
    }

    public function submit(Theme $theme, array $variations): array
    {
        return $this->normalize($theme, $variations, true);
    }

    public function resolve(Theme $theme, array $variations = []): array
    {
        return $this->normalize($theme, $variations, false);
    }

    /** Combined draft limits include the base areas and every reusable variation. */
    public function checkTotal(array $areas, array $variations): void
    {
        $count = array_sum(array_map(count(...), $areas));
        foreach ($variations as $variation) {
            $count += count($variation['blocks']);
        }
        if ($count > 136 || strlen(json_encode(['areas' => $areas, 'variations' => $variations], JSON_THROW_ON_ERROR)) > 500_000) {
            throw new ThemeInvalid('Keep theme areas and sidebar variations below 500 KB and 136 total blocks.');
        }
    }

    /** @return list<string> */
    public function imageIds(array $variations): array
    {
        return $this->collectMediaIds($variations, false);
    }

    /**
     * Saved variations once the site has switched language: ready-made text copied into them moves
     * to the new language, and text someone wrote stays as written.
     *
     * @param array<array-key, mixed> $stored
     *
     * @return array<array-key, mixed>
     */
    public function switchLanguage(Theme $theme, array $stored, string $from, string $to): array
    {
        $areas = array_keys(self::policies($theme));
        foreach ($stored as $id => $variation) {
            if (!is_array($variation) || !is_string($variation['area'] ?? null) || !is_array($variation['blocks'] ?? null)) {
                continue;
            }
            foreach ($areas as $area) {
                if (in_array($variation['area'], [$area, ...($theme->areas[$area]['aliases'] ?? [])], true)) {
                    $stored[$id]['blocks'] = $this->areas->switchBlocksLanguage($theme, $area, $variation['blocks'], $from, $to);
                    break;
                }
            }
        }

        return $stored;
    }

    /** @return list<string> File IDs and gallery:<id> references */
    public function mediaReferenceIds(array $variations): array
    {
        return $this->collectMediaIds($variations, true);
    }

    /** @return list<string> */
    private function collectMediaIds(array $variations, bool $sharedReferences): array
    {
        $ids = [];
        foreach ($variations as $variation) {
            if (!is_array($variation) || !is_array($variation['blocks'] ?? null)) {
                continue;
            }
            $references = $sharedReferences ? $this->areas->mediaReferenceIds(['sidebar' => $variation['blocks']]) : $this->areas->imageIds(['sidebar' => $variation['blocks']]);
            foreach ($references as $id) {
                $ids[$id] = true;
            }
        }

        return array_keys($ids);
    }

    private function normalize(Theme $theme, array $variations, bool $strict): array
    {
        $policies = array_filter(self::policies($theme), static fn (array $policy): bool => $policy['allowVariations']);
        if ([] === $policies) {
            if ($strict && [] !== $variations) {
                throw new ThemeInvalid('This theme does not allow sidebar variations.');
            }

            return [];
        }
        if ($strict && (([] !== $variations && array_is_list($variations)) || count($variations) > 12)) {
            throw new ThemeInvalid('Use up to twelve named sidebar variations per theme.');
        }
        $result = [];
        $names = [];
        foreach ($variations as $id => $variation) {
            try {
                if (count($result) >= 12 || !is_string($id) || !preg_match('/^[a-f0-9]{32}$/D', $id)
                    || !is_array($variation) || [] !== array_diff(array_keys($variation), ['id', 'name', 'area', 'blocks'])
                    || ($variation['id'] ?? null) !== $id || !is_string($variation['name'] ?? null)
                    || !is_string($variation['area'] ?? null) || !is_array($variation['blocks'] ?? null)) {
                    throw new ThemeInvalid('Use valid named sidebar variations with stable IDs and ordered blocks.');
                }
                $area = null;
                foreach ($policies as $candidate => $policy) {
                    if (in_array($variation['area'], [$candidate, ...($theme->areas[$candidate]['aliases'] ?? [])], true)) {
                        $area = $candidate;
                        break;
                    }
                }
                if (null === $area) {
                    throw new ThemeInvalid('This variation belongs to an unavailable sidebar area.');
                }
                $name = trim($variation['name']);
                if ('' === $name || mb_strlen($name) > 80 || preg_match('/[\p{Cc}]/u', $name)) {
                    throw new ThemeInvalid('Use a sidebar variation name of one to eighty characters.');
                }
                $key = $area."\0".mb_convert_case($name, MB_CASE_FOLD, 'UTF-8');
                if (isset($names[$key])) {
                    throw new ThemeInvalid('Use a different name for each variation in the same sidebar region.');
                }
                $definition = $theme->areas[$area];
                // Validate arrangements independently: copied block IDs can be reused between them.
                $singleAreaTheme = new Theme($theme->id, $theme->name, $theme->version, $theme->description, $theme->author, $theme->bundled, $theme->fingerprint, $theme->directory, $theme->templates, $theme->styles, $theme->defaults, $theme->settings, [$area => $definition]);
                $blocks = ($strict ? $this->areas->submit($singleAreaTheme, [$area => $variation['blocks']]) : $this->areas->resolve($singleAreaTheme, [$area => $variation['blocks']]))[$area];
                $candidate = [...$result, $id => ['id' => $id, 'name' => $name, 'area' => $area, 'blocks' => $blocks]];
                $this->checkTotal([], $candidate);
                $result = $candidate;
                $names[$key] = true;
            } catch (UserFacingError $error) {
                if ($strict) {
                    throw $error;
                }
            }
        }

        return $result;
    }
}
