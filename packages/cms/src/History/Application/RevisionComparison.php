<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Application;

use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Contracts\SeoMetadata;
use Cms89\Cms\Content\Contracts\SidebarPreference;

final readonly class RevisionComparison
{
    public function __construct(private DocumentFormat $documents)
    {
    }

    /**
     * @param array<string, mixed> $before
     * @param array<string, mixed> $after
     */
    public function summary(array $before, array $after): string
    {
        $before = $this->summaryValues($before);
        $after = $this->summaryValues($after);
        $labels = [
            'title' => 'Title', 'document' => 'Content', 'excerpt' => 'Excerpt', 'slug' => 'URL',
            'featuredImage' => 'Featured image', 'taxonomyIds' => 'Topics', 'reading' => 'Reading options',
            'seo' => 'SEO', 'sidebar' => 'Sidebar', 'showTitle' => 'Title visibility', 'showDate' => 'Date visibility',
        ];
        $changes = [];
        foreach ($labels as $key => $label) {
            $changed = 'seo' === $key
                ? !SeoMetadata::matches($before['seo'] ?? [], $after['seo'] ?? [])
                : ($before[$key] ?? null) !== ($after[$key] ?? null);
            if ($changed) {
                $changes[] = $label;
            }
        }

        return [] === $changes ? 'No content edits' : implode(', ', array_slice($changes, 0, 2)).(count($changes) > 2 ? ' +'.(count($changes) - 2) : '');
    }

    /**
     * Compare the same effective settings shown in the field comparison for older saves.
     *
     * @param array<string, mixed> $snapshot
     *
     * @return array<string, mixed>
     */
    private function summaryValues(array $snapshot): array
    {
        $snapshot['sidebar'] = SidebarPreference::areas($snapshot['sidebar'] ?? []);
        $snapshot['reading'] = [
            'seriesId' => $snapshot['reading']['seriesId'] ?? null,
            'showToc' => $snapshot['reading']['showToc'] ?? false,
        ];
        $snapshot['showTitle'] ??= true;
        $snapshot['showDate'] ??= true;

        return $snapshot;
    }

    /**
     * @param array<string, mixed>                 $before
     * @param array<string, mixed>                 $after
     * @param array<string, array<string, string>> $valueLabels
     *
     * @return list<array{label: string, before: string, after: string, changed: bool, parts?: list<array{kind: string, text: string}>}>
     */
    public function highlighted(array $before, array $after, array $valueLabels): array
    {
        $fields = $this->compare($before, $after, $valueLabels);
        foreach ($fields as $index => $field) {
            if ($field['changed']) {
                $fields[$index]['parts'] = TextChanges::between($field['before'], $field['after']);
            }
        }

        return $fields;
    }

    /**
     * @param list<array{label: string, before: string, after: string, changed: bool, parts?: list<array{kind: string, text: string}>}> $fields
     *
     * @return list<array{label: string, before: string, after: string, changed: bool, parts?: list<array{kind: string, text: string}>}>
     */
    public function reversed(array $fields): array
    {
        foreach ($fields as $index => $field) {
            $fields[$index]['before'] = $field['after'];
            $fields[$index]['after'] = $field['before'];
            if (isset($field['parts'])) {
                $fields[$index]['parts'] = TextChanges::reversed($field['parts']);
            }
        }

        return $fields;
    }

    /**
     * @param array<string, mixed>                 $before
     * @param array<string, mixed>                 $after
     * @param array<string, array<string, string>> $valueLabels
     *
     * @return list<array{label: string, before: string, after: string, changed: bool}>
     */
    public function compare(array $before, array $after, array $valueLabels = []): array
    {
        if (array_key_exists('sidebar', $before) || array_key_exists('sidebar', $after)) {
            $before['sidebar'] ??= [];
            $after['sidebar'] ??= [];
        }
        if (SeoMetadata::matches($before['seo'] ?? [], $after['seo'] ?? [])) {
            $after['seo'] = $before['seo'] ?? [];
        }
        // Keep distinct terms identifiable even when only some of the assignments change.
        $ids = array_unique([...($before['taxonomyIds'] ?? []), ...($after['taxonomyIds'] ?? [])]);
        $labels = [];
        foreach ($ids as $id) {
            $labels[$id] = $valueLabels['taxonomyIds'][$id] ?? 'Unavailable topic ('.substr($id, 0, 8).')';
        }
        $counts = array_count_values($labels);
        foreach ($labels as $id => $label) {
            if ($counts[$label] > 1) {
                $valueLabels['taxonomyIds'][$id] = $label.' ('.($valueLabels['taxonomySlugs'][$id] ?? $id).')';
            }
        }
        $left = $this->fields($before, $valueLabels);
        $right = $this->fields($after, $valueLabels);
        // A newline inside a code block can look identical to a block boundary.
        if ($before['document'] !== $after['document'] && $left['Content'] === $right['Content']) {
            $oldBlocks = $this->blockText($before['document']);
            $newBlocks = $this->blockText($after['document']);
            if ($oldBlocks !== $newBlocks) {
                $left['Content'] = $oldBlocks;
                $right['Content'] = $newBlocks;
            }
        }
        $oldSeries = $before['reading']['seriesId'] ?? null;
        $newSeries = $after['reading']['seriesId'] ?? null;
        if ($oldSeries !== $newSeries && ($left['Series'] ?? null) === ($right['Series'] ?? null)) {
            // Different series may share a title, including the literal title "None".
            if (null !== $oldSeries) {
                $left['Series'] .= ' ('.($valueLabels['seriesSlugs'][$oldSeries] ?? $oldSeries).')';
            }
            if (null !== $newSeries) {
                $right['Series'] .= ' ('.($valueLabels['seriesSlugs'][$newSeries] ?? $newSeries).')';
            }
        }
        $rows = [];
        foreach (array_unique([...array_keys($left), ...array_keys($right)]) as $label) {
            $rows[] = [
                'label' => $label, 'before' => $left[$label] ?? '', 'after' => $right[$label] ?? '',
                'changed' => 'Categories and tags' === $label
                    ? ($before['taxonomyIds'] ?? []) !== ($after['taxonomyIds'] ?? [])
                    : ($left[$label] ?? '') !== ($right[$label] ?? ''),
            ];
        }

        return $rows;
    }

    /**
     * @param array<string, mixed>                 $snapshot
     * @param array<string, array<string, string>> $valueLabels
     *
     * @return array<string, string>
     */
    private function fields(array $snapshot, array $valueLabels): array
    {
        $fields = [
            'Title' => $snapshot['title'] ?? '',
            'URL' => '/'.($snapshot['slug'] ?? ''),
            'Content' => $this->documents->plainText($snapshot['document']),
            'Block layout and formatting' => $this->layout($snapshot['document']),
            'Show title' => ($snapshot['showTitle'] ?? true) ? 'Yes' : 'No',
            'Show publication date' => ($snapshot['showDate'] ?? true) ? 'Yes' : 'No',
        ];
        if (array_key_exists('excerpt', $snapshot)) {
            $seriesId = $snapshot['reading']['seriesId'] ?? null;
            $fields['Series'] = null === $seriesId ? 'None' : ($valueLabels['series'][$seriesId] ?? 'Unavailable series ('.substr($seriesId, 0, 8).')');
            $fields['Show table of contents'] = ($snapshot['reading']['showToc'] ?? false) ? 'Yes' : 'No';
            $fields['Excerpt'] = $snapshot['excerpt'];
            $fields['Featured image'] = null === ($snapshot['featuredImage'] ?? null) ? 'None' : $this->describe($snapshot['featuredImage']);
            $fields['Categories and tags'] = implode("\n", array_map(
                static fn (string $id): string => $valueLabels['taxonomyIds'][$id] ?? 'Unavailable topic ('.substr($id, 0, 8).')',
                $snapshot['taxonomyIds'] ?? [],
            ));
        }
        if (array_key_exists('sidebar', $snapshot)) {
            $lines = [];
            foreach (SidebarPreference::areas($snapshot['sidebar']) as $area => $choice) {
                $lines[] = $this->label($area).' ('.$choice['theme'].'): '.('none' === $choice['mode']
                    ? 'No sidebar' : 'Reusable variation ('.$choice['variationId'].')');
            }
            $fields['Page sidebar'] = [] === $lines ? 'Site default' : implode("\n", $lines);
        }
        $fields['SEO and sharing'] = $this->describe($snapshot['seo'] ?? []);

        return $fields;
    }

    /** @param array<string, mixed> $document */
    private function blockText(array $document): string
    {
        $blocks = [];
        $visit = function (array $node) use (&$visit, &$blocks): void {
            $text = '';
            foreach ($node['content'] ?? [] as $child) {
                if ('text' === $child['type']) {
                    $text .= $child['text'];
                } else {
                    $visit($child);
                }
            }
            if ('' !== $text || in_array($node['type'], ['paragraph', 'heading', 'codeBlock'], true)) {
                $blocks[] = sprintf("Block %d\n    %s", count($blocks) + 1, str_replace("\n", "\n    ", $text));
            }
        };
        $visit($document);

        return implode("\n", $blocks);
    }

    /** @param array<string, mixed> $document */
    private function layout(array $document): string
    {
        $lines = [];
        $offset = 0;
        $visit = function (array $node, int $depth = 0) use (&$visit, &$lines, &$offset): void {
            if ('text' === $node['type']) {
                $start = $offset + 1;
                $offset += mb_strlen($node['text']);
                if ([] !== ($node['marks'] ?? [])) {
                    $lines[] = str_repeat('  ', $depth).sprintf('Text styling (characters %d-%d): ', $start, $offset).implode(', ', array_map(
                        fn (array $mark): string => $this->label($mark['type']).([] !== ($mark['attrs'] ?? []) ? ' ('.$this->describe($mark['attrs']).')' : ''),
                        $node['marks'],
                    ));
                }

                return;
            }
            if ('doc' !== $node['type']) {
                $description = $this->label($node['type']);
                if ('dynamicBlock' === $node['type']) {
                    $description = $this->label($node['attrs']['name'] ?? 'Live content');
                }
                if ([] !== ($node['attrs'] ?? [])) {
                    $attrs = $node['attrs'];
                    unset($attrs['naturalWidth'], $attrs['naturalHeight']);
                    $description .= "\n".$this->describe($attrs);
                }
                $lines[] = str_repeat('  ', $depth).$description;
            }
            foreach ($node['content'] ?? [] as $child) {
                $visit($child, $depth + 1);
            }
        };
        $visit($document);

        return implode("\n", $lines);
    }

    /** @param array<array-key, mixed> $values */
    private function describe(array $values): string
    {
        $parts = [];
        foreach ($values as $key => $value) {
            $label = is_string($key) ? $this->label($key).': ' : '';
            $text = match (true) {
                is_bool($value) => $value ? 'Yes' : 'No',
                is_array($value) => $this->describe($value),
                null === $value => 'None',
                default => (string) $value,
            };
            if ('' !== $text) {
                $parts[] = $label.$text;
            }
        }

        return implode("\n", $parts);
    }

    private function label(string $value): string
    {
        return ucfirst(str_replace(['.', '_'], ' ', preg_replace('/([a-z])([A-Z])/', '$1 $2', $value)));
    }
}
