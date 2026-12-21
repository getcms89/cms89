<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Packages;

use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeDesign;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;

final class ThemeManifest
{
    public function read(string $directory, bool $bundled, ?string $bundledVersion = null): Theme
    {
        $files = ThemeFiles::list($directory);
        if (!in_array('theme.json', $files, true)) {
            throw new ThemeInvalid('The theme must include theme.json at its root.');
        }
        try {
            $data = json_decode(file_get_contents($directory.'/theme.json'), true, flags: JSON_THROW_ON_ERROR);
        } catch (\JsonException) {
            throw new ThemeInvalid('theme.json must contain valid JSON.');
        }
        if (!is_array($data) || array_is_list($data) || [] !== array_diff(array_keys($data), ['apiVersion', 'id', 'name', 'version', 'description', 'author', 'templates', 'styles', 'defaults', 'settings', 'areas', 'sidebars'])
            || 1 !== ($data['apiVersion'] ?? null)) {
            throw new ThemeInvalid('This theme requires an unsupported theme API or manifest field.');
        }
        if (!is_string($data['id'] ?? null) || !preg_match('/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/D', $data['id']) || strlen($data['id']) > 40) {
            throw new ThemeInvalid('Theme IDs must be short lowercase names separated by hyphens.');
        }
        if (!is_string($data['version'] ?? null) || !preg_match('/^(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)$/D', $data['version']) || strlen($data['version']) > 30) {
            throw new ThemeInvalid('Use a theme version such as 1.0.0.');
        }
        foreach (['name' => 80, 'description' => 400, 'author' => 100] as $field => $length) {
            $data[$field] ??= '';
            if (!is_string($data[$field]) || mb_strlen($data[$field]) > $length || ('name' === $field && '' === trim($data[$field]))) {
                throw new ThemeInvalid('Use valid theme '.$field.' text.');
            }
            $data[$field] = trim($data[$field]);
        }
        $templates = $data['templates'] ?? [];
        if (!is_array($templates) || [] !== array_diff(array_keys($templates), Theme::TEMPLATE_SLOTS)) {
            throw new ThemeInvalid('Choose supported theme template slots.');
        }
        foreach ($templates as $path) {
            if (!is_string($path) || !str_starts_with($path, 'templates/') || !str_ends_with($path, '.html.twig') || !in_array($path, $files, true)) {
                throw new ThemeInvalid('Every declared template must exist inside templates/.');
            }
        }
        $styles = $data['styles'] ?? null;
        if (!is_array($styles) || !array_is_list($styles) || [] === $styles || count($styles) > 6 || count(array_unique($styles, SORT_REGULAR)) !== count($styles)) {
            throw new ThemeInvalid('Declare between one and six CSS stylesheets.');
        }
        foreach ($styles as $path) {
            if (!is_string($path) || !str_starts_with($path, 'assets/') || !str_ends_with($path, '.css') || !in_array($path, $files, true)) {
                throw new ThemeInvalid('Every stylesheet must exist inside assets/.');
            }
        }
        if (!is_array($data['defaults'] ?? [])) {
            throw new ThemeInvalid('Theme defaults must be an object of design settings.');
        }
        $settings = $data['settings'] ?? null;
        if (array_key_exists('settings', $data) && !is_array($settings)) {
            throw new ThemeInvalid('Theme settings must be an object of declared controls.');
        }
        if (array_key_exists('areas', $data) && !is_array($data['areas'])) {
            throw new ThemeInvalid('Theme areas must be an object of named area declarations.');
        }
        $areas = ThemeAreaConfiguration::definitions($data['areas'] ?? []);
        $sidebars = array_key_exists('sidebars', $data) ? ThemeSidebarConfiguration::definitions($data['sidebars'], $areas) : [];
        $defaults = ThemeDesign::normalizeDefaults($data['defaults'] ?? [], $settings);
        $translations = $this->translations($directory, $files);
        $hash = hash_init('sha256');
        foreach ($files as $file) {
            $digest = hash_file('sha256', $directory.'/'.$file);
            if (false === $digest) {
                throw new ThemeInvalid('A theme file could not be read.');
            }
            hash_update($hash, $file."\0".$digest."\0");
        }

        return new Theme($data['id'], $data['name'], $data['version'], $data['description'], $data['author'], $bundled, substr(hash_final($hash), 0, 24), $directory, $templates, $styles, $defaults, $settings, $areas, $sidebars, $bundledVersion, $translations);
    }

    /**
     * Each translations/<language>.json maps the English text of the theme's templates to that language. English has no file.
     *
     * @param list<string> $files
     *
     * @return array<string, array<string, string>>
     */
    private function translations(string $directory, array $files): array
    {
        $translations = [];
        foreach ($files as $file) {
            if (!str_starts_with($file, 'translations/')) {
                continue;
            }
            if (1 !== preg_match('~^translations/([a-z]{2})\.json$~D', $file, $match)) {
                throw new ThemeInvalid('Name theme translation files after a two-letter language code, such as translations/fr.json.');
            }
            if ('en' === $match[1]) {
                // The templates and theme.json already hold the English text: a second English wording would not follow the site's language.
                throw new ThemeInvalid('Write the theme’s English text in its templates and theme.json; translations/ holds the other languages, such as translations/fr.json.');
            }
            try {
                $messages = json_decode(file_get_contents($directory.'/'.$file), true, 2, JSON_THROW_ON_ERROR);
            } catch (\JsonException) {
                throw new ThemeInvalid($file.' must contain a JSON object of English text and its translation.');
            }
            if (!is_array($messages) || ([] !== $messages && array_is_list($messages)) || count($messages) > 500
                || array_any($messages, static fn (mixed $text, int|string $source): bool => !is_string($text) || '' === (string) $source || mb_strlen((string) $source) > 500 || mb_strlen($text) > 500)) {
                throw new ThemeInvalid($file.' must contain at most 500 short texts, each with its translation.');
            }
            $translations[$match[1]] = array_combine(array_map(strval(...), array_keys($messages)), array_values($messages));
        }

        return $translations;
    }
}
