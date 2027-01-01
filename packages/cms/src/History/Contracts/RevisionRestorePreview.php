<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Contracts;

/** Sources with additional restore rules can project the effective draft before saving. */
interface RevisionRestorePreview
{
    /** @param array<string, mixed> $snapshot
     * @return array<string, mixed>
     */
    public function previewRestore(RevisionDocument $current, array $snapshot): array;

    /** @param array<string, mixed> $snapshot Effective values already checked against the confirmation. */
    public function restorePreviewed(RevisionDocument $current, array $snapshot): RevisionDocument;
}
