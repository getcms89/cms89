<?php

declare(strict_types=1);

namespace Cms89\Directory\Infrastructure;

use Cms89\Cms\Backups\Contracts\PublicContentTable;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('app.backup_content')]
final class DirectoryBackup
{
    /** @return array<string, PublicContentTable> */
    public function __invoke(): array
    {
        return [
            'plugin_directory_categories' => new PublicContentTable('id', 'id, name, name_key, version'),
            'plugin_directory_entries' => new PublicContentTable('slug',
                'slug, navigation_id, name, address, description, links, latitude, longitude, category_id, version, updated_at',
                'published = TRUE', ['published' => true], ['category_id' => 'plugin_directory_categories']),
            'plugin_directory_photos' => new PublicContentTable('id',
                'id, entry_slug, asset_id, alt, position, credit, credit_url',
                'entry_slug IN (SELECT slug FROM plugin_directory_entries WHERE published = TRUE)',
                references: ['entry_slug' => 'plugin_directory_entries', 'asset_id' => 'media_assets'], ownedBy: 'entry_slug'),
        ];
    }
}
