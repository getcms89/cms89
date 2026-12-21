<?php

declare(strict_types=1);

namespace Cms89\Directory;

use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('cms89.plugin')]
final readonly class DirectoryPlugin implements PluginProvider
{
    public const string ENTRIES_BLOCK = 'directory.entries';

    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'directory',
            name: 'Directory',
            package: 'cms89/directory', apiVersion: 1,
            description: 'A searchable directory with categories, an interactive map and owner-managed entries.',
            settingsRoute: 'admin_directory',
            stylesheets: ['bundles/cms89directory/directory.css'],
        );
    }

    public function normalizeSettings(array $settings): array
    {
        if ([] !== array_diff_key($settings, ['heading' => true, 'language' => true])) {
            throw new UserFacingError('Choose valid directory settings.');
        }
        $heading = $settings['heading'] ?? '';
        $language = $settings['language'] ?? 'en';
        if (!is_string($heading) || mb_strlen($heading) > 120 || preg_match('/[\x00-\x1f\x7f]/u', $heading)
            || !in_array($language, ['en', 'fr'], true)) {
            throw new UserFacingError('Choose a directory title of at most 120 characters and a supported language.');
        }

        return ['heading' => trim($heading), 'language' => $language];
    }
}
