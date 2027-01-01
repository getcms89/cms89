<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Application;

use Cms89\Cms\History\Contracts\RevisionDocument;
use Cms89\Cms\History\Contracts\RevisionMissing;
use Cms89\Cms\History\Contracts\RevisionReader;
use Cms89\Cms\History\Contracts\RevisionRestorePreview;
use Cms89\Cms\History\Contracts\RevisionView;
use Cms89\Cms\History\Domain\Revision;
use Cms89\Cms\History\Domain\RevisionEntry;
use Cms89\Cms\History\Domain\RevisionRepository;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(RevisionReader::class)]
final readonly class RevisionQueries implements RevisionReader
{
    public function __construct(private RevisionRepository $revisions, private RevisionSources $sources)
    {
    }

    public function current(string $type, string $id): RevisionDocument
    {
        return $this->sources->get($type)->current($id);
    }

    /** @return list<RevisionView> */
    public function list(string $type, string $id): array
    {
        return $this->overview($type, $id)[1];
    }

    /** @return array{RevisionDocument, list<RevisionView>} */
    public function overview(string $type, string $id): array
    {
        $current = $this->current($type, $id);

        return [$current, array_map($this->view(...), $this->revisions->forContent($type, $id))];
    }

    public function get(string $type, string $id, string $revisionId): RevisionView
    {
        $this->current($type, $id);

        return $this->view($this->revisions->find($type, $id, $revisionId) ?? throw new RevisionMissing());
    }

    /** @return array<string, mixed> */
    public function restoreSnapshot(string $type, RevisionDocument $current, RevisionView $revision): array
    {
        $source = $this->sources->get($type);
        $snapshot = $current->withoutUnavailableAssignments($revision->snapshot);

        return $source instanceof RevisionRestorePreview ? $source->previewRestore($current, $snapshot) : $snapshot;
    }

    private function view(Revision|RevisionEntry $revision): RevisionView
    {
        return new RevisionView(
            $revision->id, $revision->contentVersion,
            $revision instanceof RevisionEntry ? $revision->encodedSnapshot : $revision->snapshot,
            $revision->status, $revision->actorId, $revision->createdAt,
        );
    }
}
