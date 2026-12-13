<?php

declare(strict_types=1);

namespace Cms89\Cms\Publishing\Infrastructure\Persistence;

use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Media\Contracts\MediaUse;
use Cms89\Cms\Media\Contracts\RevisionMedia;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Types\Types;
use Symfony\Component\Clock\ClockInterface;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

/** A shared preview can outlive the 50 stored versions of a page or post. */
#[AutoconfigureTag('app.revision_media', ['priority' => -10])]
final readonly class PreviewMediaRetention implements RevisionMedia
{
    public function __construct(
        private Connection $connection,
        private DocumentFormat $documents,
        private ClockInterface $clock,
    ) {
    }

    public function references(): array
    {
        $uses = [];
        $rows = $this->connection->executeQuery(
            "SELECT content_id, snapshot FROM publishing_previews WHERE content_type IN ('page', 'post') AND expires_at > ?",
            [$this->clock->now()], [Types::DATETIME_IMMUTABLE],
        );
        foreach ($rows->iterateAssociative() as $row) {
            $snapshot = json_decode($row['snapshot'], true, flags: JSON_THROW_ON_ERROR);
            foreach ($this->documents->snapshotMediaIds($snapshot) as $id) {
                $uses[$id] ??= new MediaUse($id, 'revision', $row['content_id'], 'Saved version', false, false);
            }
        }

        return $uses;
    }
}
