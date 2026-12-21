<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Application;

use Cms89\Cms\History\Contracts\RevisionDocument;
use Cms89\Cms\History\Contracts\RevisionMissing;
use Cms89\Cms\History\Domain\RevisionRepository;

final readonly class RestoreRevision
{
    public function __construct(private RevisionRepository $revisions, private RevisionSources $sources)
    {
    }

    public function __invoke(string $type, string $id, string $revisionId, int $version, bool $skipUnavailable = false): RevisionDocument
    {
        $source = $this->sources->get($type);
        $current = $source->current($id);
        $revision = $this->revisions->find($type, $id, $revisionId) ?? throw new RevisionMissing();

        return $source->restore($id, $version, $skipUnavailable ? $current->withoutUnavailableAssignments($revision->snapshot) : $revision->snapshot);
    }
}
