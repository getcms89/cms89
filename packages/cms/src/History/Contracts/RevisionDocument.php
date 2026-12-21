<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Contracts;

final readonly class RevisionDocument
{
    public function __construct(
        public string $id,
        public string $title,
        public int $version,
        public array $snapshot,
        public string $editUrl,
        public array $valueLabels = [],
    ) {
    }

    /**
     * @param array<string, mixed> $snapshot
     *
     * @return array<string, mixed>
     */
    public function withoutUnavailableAssignments(array $snapshot): array
    {
        if (isset($snapshot['taxonomyIds'], $this->valueLabels['taxonomyIds'])) {
            $snapshot['taxonomyIds'] = array_values(array_filter(
                $snapshot['taxonomyIds'], fn (string $id): bool => isset($this->valueLabels['taxonomyIds'][$id]),
            ));
        }
        if (isset($snapshot['reading']['seriesId'], $this->valueLabels['series'])
            && !isset($this->valueLabels['series'][$snapshot['reading']['seriesId']])) {
            $snapshot['reading']['seriesId'] = null;
        }

        return $snapshot;
    }
}
