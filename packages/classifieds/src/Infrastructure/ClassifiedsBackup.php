<?php

declare(strict_types=1);

namespace Cms89\Classifieds\Infrastructure;

use Cms89\Classifieds\Application\PhotoStorage;
use Cms89\Classifieds\Domain\Listing;
use Cms89\Cms\Backups\Contracts\BackupFiles;
use Cms89\Cms\Backups\Contracts\PublicContentTable;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('app.backup_files')]
#[AutoconfigureTag('app.backup_content')]
final readonly class ClassifiedsBackup implements BackupFiles
{
    public function __construct(private PhotoStorage $storage)
    {
    }

    /** @return array<string, PublicContentTable> */
    public function __invoke(): array
    {
        $published = "status = 'published' AND expires_at > :now";

        return [
            'plugin_classifieds_topics' => new PublicContentTable('slug', 'slug, fields, version, label, description, active',
                "active = TRUE OR slug IN (SELECT topic_slug FROM plugin_classifieds_listings WHERE $published)"),
            'plugin_classifieds_listings' => new PublicContentTable('id',
                'id, category, currency, title, description, author, details, photos, submitted_at, published_at, expires_at, version, search_text, topic_slug, topic_values',
                $published, ['status' => 'published', 'owner_id' => ''],
                ['topic_slug' => 'plugin_classifieds_topics']),
        ];
    }

    public function prefix(): string
    {
        return 'classifieds/';
    }

    /** @param array<string, iterable<array<string, mixed>>> $tables */
    public function export(array $tables): array
    {
        $paths = [];
        foreach ($tables['plugin_classifieds_listings'] ?? [] as $listing) {
            $photos = json_decode($listing['photos'], true, flags: JSON_THROW_ON_ERROR);
            if (!is_array($photos) || !array_is_list($photos) || count($photos) > Listing::PHOTO_LIMIT) {
                throw new UserFacingError('Invalid classified photos.');
            }
            foreach ($photos as $key) {
                if (!is_string($key) || !preg_match('/\A[a-f0-9]{32}\z/', $key)) {
                    throw new UserFacingError('Invalid classified photo identifier.');
                }
                $paths[$this->prefix().$key.'.webp'] = $this->storage->path($key);
            }
        }

        return $paths;
    }

    /**
     * @param array<string, string>                         $files
     * @param array<string, iterable<array<string, mixed>>> $tables
     *
     * @return array<string, string>
     */
    public function targets(array $files, array $tables): array
    {
        $paths = $this->export($tables);
        foreach (array_keys($paths) as $name) {
            $info = isset($files[$name]) ? @getimagesize($files[$name]) : false;
            if (false === $info || IMAGETYPE_WEBP !== $info[2]) {
                throw new UserFacingError('Missing or invalid classified photo.');
            }
        }

        return $paths;
    }
}
