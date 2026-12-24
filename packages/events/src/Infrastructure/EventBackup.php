<?php

declare(strict_types=1);

namespace Cms89\Events\Infrastructure;

use Cms89\Cms\Backups\Contracts\PublicContentTable;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('app.backup_content')]
final class EventBackup
{
    /** @return array<string, PublicContentTable> */
    public function __invoke(): array
    {
        return [
            'plugin_events' => new PublicContentTable('id',
                'id, organizer_name, title, description, location, starts_at, ends_at, url, version, updated_at, cover_asset_id, cover_alt, time_unconfirmed',
                "status = 'published'", ['status' => 'published'], ['cover_asset_id' => 'media_assets']),
        ];
    }
}
