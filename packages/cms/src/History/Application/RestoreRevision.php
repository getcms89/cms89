<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Application;

use Cms89\Cms\History\Contracts\RevisionConflict;
use Cms89\Cms\History\Contracts\RevisionDocument;
use Cms89\Cms\History\Contracts\RevisionMissing;
use Cms89\Cms\History\Contracts\RevisionRestorePreview;
use Cms89\Cms\History\Domain\RevisionRepository;

final readonly class RestoreRevision
{
    public function __construct(private RevisionRepository $revisions, private RevisionSources $sources)
    {
    }

    public function __invoke(string $type, string $id, string $revisionId, int $version, bool $skipUnavailable = false, ?string $confirmation = null): RevisionDocument
    {
        $source = $this->sources->get($type);
        $current = $source->current($id);
        $revision = $this->revisions->find($type, $id, $revisionId) ?? throw new RevisionMissing();

        $snapshot = $skipUnavailable ? $current->withoutUnavailableAssignments($revision->snapshot) : $revision->snapshot;
        if (null !== $confirmation) {
            if ($current->version !== $version || $current->version === $revision->contentVersion) {
                throw new RevisionConflict();
            }
            if ($source instanceof RevisionRestorePreview) {
                $snapshot = $source->previewRestore($current, $snapshot);
            }
            if (self::fingerprint($snapshot, $current) !== $confirmation) {
                throw new RevisionConflict(RevisionConflict::PREVIEW_CHANGED);
            }
            if ($source instanceof RevisionRestorePreview) {
                return $source->restorePreviewed($id, $version, $snapshot);
            }
        }

        return $source->restore($id, $version, $snapshot);
    }

    /** @param array<string, mixed> $snapshot */
    public static function fingerprint(array $snapshot, RevisionDocument $current): string
    {
        // Bind both sides of the preview without invalidating it for unrelated catalog edits.
        $labels = $current->valueLabels;
        $assignments = [];
        foreach ([$current->snapshot, $snapshot] as $side) {
            foreach ($side['taxonomyIds'] ?? [] as $id) {
                $assignments['topics'][$id] = [$labels['taxonomyIds'][$id] ?? null, $labels['taxonomySlugs'][$id] ?? null];
            }
            $series = $side['reading']['seriesId'] ?? null;
            if (null !== $series) {
                $assignments['series'][$series] = [$labels['series'][$series] ?? null, $labels['seriesSlugs'][$series] ?? null];
            }
        }

        return hash('sha256', json_encode([$snapshot, $assignments], JSON_THROW_ON_ERROR));
    }
}
