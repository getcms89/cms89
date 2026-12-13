<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Infrastructure\Persistence;

use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Media\Contracts\MediaUse;
use Cms89\Cms\Media\Contracts\RevisionMedia;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Symfony\Component\Cache\Adapter\AdapterInterface;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

#[AutoconfigureTag('app.revision_media')]
final readonly class DoctrineRevisionMedia implements RevisionMedia
{
    public function __construct(
        private Connection $connection,
        private DocumentFormat $documents,
        #[Autowire(service: 'cache.app')]
        private AdapterInterface $cache,
    ) {
    }

    public function references(): array
    {
        // Revision IDs are immutable. Recheck membership on every read so expiry,
        // deletion and backup restores work without cache invalidation hooks.
        $titles = $this->connection->fetchAllKeyValue(<<<'SQL'
            SELECT r.id, p.title FROM history_revisions r JOIN content_pages p ON p.id = r.content_id WHERE r.type = 'page'
            UNION ALL
            SELECT r.id, p.title FROM history_revisions r JOIN blog_posts p ON p.id = r.content_id WHERE r.type = 'post'
            SQL);
        $item = $this->cache->getItem('cms89.revision_media.v1');
        $cached = $item->get() ?? [];
        $index = array_intersect_key($cached, $titles);
        $missing = array_keys(array_diff_key($titles, $index));
        foreach (array_chunk($missing, 100) as $batch) {
            $rows = $this->connection->executeQuery('SELECT id, snapshot FROM history_revisions WHERE id IN (?)', [$batch], [ArrayParameterType::STRING]);
            foreach ($rows->iterateAssociative() as $row) {
                $snapshot = json_decode($row['snapshot'], true, flags: JSON_THROW_ON_ERROR);
                $index[$row['id']] = $this->documents->snapshotMediaIds($snapshot);
            }
        }
        if ([] !== $missing || count($index) !== count($cached)) {
            $this->cache->save($item->set($index));
        }

        $uses = [];
        foreach ($index as $revisionId => $assets) {
            foreach ($assets as $id) {
                $uses[$id] ??= new MediaUse($id, 'revision', $revisionId, $titles[$revisionId], false, false);
            }
        }

        return $uses;
    }
}
