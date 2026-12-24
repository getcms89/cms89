<?php

declare(strict_types=1);

namespace Cms89\Directory\Infrastructure;

use Cms89\Cms\Backups\Contracts\PublicContentTable;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\DBAL\Connection;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('app.backup_content')]
final class DirectoryBackup
{
    public function __construct(private readonly Connection $db)
    {
    }

    /** @return array<string, PublicContentTable> */
    public function __invoke(): array
    {
        return [
            'plugin_directory_categories' => new PublicContentTable('id', 'id, name, name_key, version', checkConflicts: $this->checkCategories(...)),
            'plugin_directory_entries' => new PublicContentTable('slug',
                'slug, navigation_id, name, address, description, links, latitude, longitude, category_id, version, updated_at',
                'published = TRUE', ['published' => true], ['category_id' => 'plugin_directory_categories'],
                checkConflicts: $this->checkEntries(...)),
            'plugin_directory_photos' => new PublicContentTable('id',
                'id, entry_slug, asset_id, alt, position, credit, credit_url',
                'entry_slug IN (SELECT slug FROM plugin_directory_entries WHERE published = TRUE)',
                references: ['entry_slug' => 'plugin_directory_entries', 'asset_id' => 'media_assets'], ownedBy: 'entry_slug'),
        ];
    }

    /** @param iterable<array<string, mixed>> $rows */
    private function checkCategories(iterable $rows): void
    {
        $ids = $this->db->fetchAllKeyValue('SELECT name_key, id FROM plugin_directory_categories');
        foreach ($rows as $row) {
            if (isset($ids[$row['name_key']]) && $ids[$row['name_key']] !== $row['id']) {
                throw new UserFacingError('A directory category has the same name but a different ID. Rename one category before restoring.');
            }
        }
    }

    /** @param iterable<array<string, mixed>> $rows */
    private function checkEntries(iterable $rows): void
    {
        $targets = $this->db->fetchAllKeyValue('SELECT slug, navigation_id FROM plugin_directory_entries');
        $slugs = array_flip($targets);
        foreach ($rows as $row) {
            $slug = $row['slug'];
            $id = $row['navigation_id'];
            if (($targets[$slug] ?? $id) !== $id || (string) ($slugs[$id] ?? $slug) !== $slug) {
                throw new UserFacingError('A directory entry conflicts with an existing slug or navigation ID. Resolve the conflicting entries before restoring.');
            }
        }
    }
}
