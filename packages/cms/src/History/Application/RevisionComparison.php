<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Application;

use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Contracts\SeoMetadata;
use Cms89\Cms\Content\Contracts\SidebarPreference;
use Cms89\Cms\Shared\JsonValue;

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
            'title' => 'Title', 'document' => 'Content', 'excerpt' => 'Excerpt', 'slug' => 'Slug',
            'featuredImage' => 'Featured image', 'taxonomyIds' => 'Topics', 'reading' => 'Reading options',
            'seo' => 'SEO', 'sidebar' => 'Sidebar', 'showTitle' => 'Title visibility', 'showDate' => 'Date visibility',
        ];
        $changes = [];
        foreach ($labels as $key => $label) {
            $changed = 'seo' === $key
                ? !SeoMetadata::matches($before['seo'] ?? [], $after['seo'] ?? [])
                : !JsonValue::equals($before[$key] ?? null, $after[$key] ?? null);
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
        [$fields, $separator] = $this->project($before, $after, $valueLabels);
        foreach ($fields as $index => $field) {
            if ($field['changed']) {
                $fields[$index]['parts'] = TextChanges::between(
                    $field['before'], $field['after'], 'Content' === $field['label'] ? $separator : null,
                );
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
        return $this->project($before, $after, $valueLabels)[0];
    }

    /**
     * @param array<string, mixed>                 $before
     * @param array<string, mixed>                 $after
     * @param array<string, array<string, string>> $valueLabels
     *
     * @return array{list<array{label: string, before: string, after: string, changed: bool}>, ?string}
     */
    private function project(array $before, array $after, array $valueLabels): array
    {
        $separator = null;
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
        // A literal name can itself look like a disambiguated label. Use slugs for
        // the entire comparison when names collide, so the final suffix is unique.
        if (count(array_unique($labels)) !== count($labels)) {
            foreach ($labels as $id => $label) {
                $valueLabels['taxonomyIds'][$id] = $label.' ('.($valueLabels['taxonomySlugs'][$id] ?? $id).')';
            }
        }
        $left = $this->fields($before, $valueLabels, $after['document'], false);
        $right = $this->fields($after, $valueLabels, $before['document'], true);
        // Compare block boundaries even when an unrelated text edit changes the flattened content.
        if ($before['document'] !== $after['document']) {
            $oldBlocks = $this->textBlocks($before['document']);
            $newBlocks = $this->textBlocks($after['document']);
            if ($oldBlocks !== $newBlocks && ($left['Content'] === $right['Content']
                || $this->hasMultilineBlock($oldBlocks) || $this->hasMultilineBlock($newBlocks))) {
                // Keep source indentation intact. A stable boundary lets unchanged blocks
                // align even when an insertion shifts every subsequent block.
                $boundary = '── Block ──';
                $lines = array_flip(explode("\n", implode("\n", [...$oldBlocks, ...$newBlocks])));
                while (isset($lines[$boundary])) {
                    $boundary .= '─';
                }
                $separator = "\n".$boundary."\n";
                $left['Content'] = implode($separator, $oldBlocks);
                $right['Content'] = implode($separator, $newBlocks);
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
                'changed' => match ($label) {
                    'Categories and tags' => ($before['taxonomyIds'] ?? []) !== ($after['taxonomyIds'] ?? []),
                    'SEO and sharing' => !SeoMetadata::matches($before['seo'] ?? [], $after['seo'] ?? []),
                    default => ($left[$label] ?? '') !== ($right[$label] ?? ''),
                },
            ];
        }

        return [$rows, $separator];
    }

    /**
     * @param array<string, mixed>                 $snapshot
     * @param array<string, array<string, string>> $valueLabels
     * @param array<string, mixed>                 $other
     *
     * @return array<string, string>
     */
    private function fields(array $snapshot, array $valueLabels, array $other, bool $reverse): array
    {
        $fields = [
            'Title' => $snapshot['title'] ?? '',
            'Slug' => $snapshot['slug'] ?? '',
            'Content' => $this->documents->plainText($snapshot['document']),
            'Block layout and formatting' => $this->layout($snapshot['document'], $other, $reverse),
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

    /**
     * @param array<string, mixed> $document
     *
     * @return list<string>
     */
    private function textBlocks(array $document): array
    {
        $blocks = [];
        $visit = function (array $node) use (&$visit, &$blocks): void {
            $text = '';
            foreach ($node['content'] ?? [] as $child) {
                if ('text' === $child['type']) {
                    $text .= $child['text'];
                } elseif ('hardBreak' === $child['type']) {
                    $text .= "\n";
                } else {
                    $visit($child);
                }
            }
            if ('' !== $text || in_array($node['type'], ['paragraph', 'heading', 'codeBlock', 'mermaid'], true)) {
                $blocks[] = $text;
            }
        };
        $visit($document);

        return $blocks;
    }

    /** @param list<string> $blocks */
    private function hasMultilineBlock(array $blocks): bool
    {
        return array_any($blocks, static fn (string $text): bool => str_contains($text, "\n"));
    }

    /**
     * @param array<string, mixed> $document
     * @param array<string, mixed> $other
     */
    private function layout(array $document, array $other, bool $reverse): string
    {
        $lines = [];
        $visit = function (array $node, array $peer, int $depth = 0) use (&$visit, &$lines, $reverse): void {
            if ('doc' !== $node['type']) {
                $description = $this->label($node['type']);
                if ('dynamicBlock' === $node['type']) {
                    $description = $this->label($node['attrs']['name'] ?? 'Live content');
                }
                if ([] !== ($node['attrs'] ?? [])) {
                    $attrs = $node['attrs'];
                    $description .= "\n".$this->describe($attrs);
                }
                $lines[] = str_repeat('  ', $depth).$description;
            }
            $children = $node['content'] ?? [];
            $siblings = ($peer['type'] ?? null) === $node['type'] ? ($peer['content'] ?? []) : [];
            $aligned = $this->alignedStyles($children, $siblings, $reverse);
            $offset = 0;
            foreach ($children as $index => $child) {
                if ('text' !== $child['type']) {
                    $visit($child, $siblings[$index] ?? [], $depth + 1);
                    if ('hardBreak' === $child['type']) {
                        ++$offset;
                    }
                    continue;
                }
                $start = $offset + 1;
                $offset += mb_strlen($child['text']);
                if ([] !== ($child['marks'] ?? [])) {
                    $location = $aligned[$index] ?? sprintf('block characters %d-%d', $start, $offset);
                    $lines[] = str_repeat('  ', $depth + 1).'Text styling ('.$location.'): '.implode(', ', array_map(
                        fn (array $mark): string => $this->label($mark['type']).([] !== ($mark['attrs'] ?? []) ? ' ('.$this->describe($mark['attrs']).')' : ''),
                        $child['marks'],
                    ));
                }
            }
        };
        $visit($document, $other);

        return implode("\n", $lines);
    }

    /**
     * Label unchanged styled runs by their text when surrounding edits shift them.
     * Moving a mark to another occurrence must still show both character ranges.
     *
     * @param list<array<string, mixed>> $children
     * @param list<array<string, mixed>> $siblings
     *
     * @return array<int, string>
     */
    private function alignedStyles(array $children, array $siblings, bool $reverse): array
    {
        if ($children === $siblings || !array_any($children, static fn (array $child): bool => !empty($child['marks']))) {
            return [];
        }
        [$text, $styles] = self::inlineRuns($children);
        [$other, $peers] = self::inlineRuns($siblings);
        if ($text === $other || !$peers) {
            return [];
        }

        $parts = $reverse ? TextChanges::reversed(TextChanges::inlineChanges($other, $text)) : TextChanges::inlineChanges($text, $other);
        $labels = [];
        $here = $there = 0;
        foreach ($parts as $part) {
            $length = strlen($part['text']);
            if ('same' === $part['kind'] && $here !== $there) {
                while (null !== ($start = key($styles)) && $start < $here + $length) {
                    $index = current($styles);
                    next($styles);
                    $peer = $peers[$there + $start - $here] ?? null;
                    $run = $children[$index];
                    if ($start >= $here && $start + strlen($run['text']) <= $here + $length && null !== $peer
                        && JsonValue::equals($run, $siblings[$peer])) {
                        $labels[$index] = '“'.str_replace("\n", '↵', $run['text']).'”';
                    }
                }
            }
            if ('added' !== $part['kind']) {
                $here += $length;
            }
            if ('removed' !== $part['kind']) {
                $there += $length;
            }
        }

        return $labels;
    }

    /**
     * @param list<array<string, mixed>> $children
     *
     * @return array{string, array<int, int>}
     */
    private static function inlineRuns(array $children): array
    {
        $text = '';
        $styles = [];
        foreach ($children as $index => $child) {
            if (!empty($child['marks'])) {
                $styles[strlen($text)] = $index;
            }
            $text .= 'hardBreak' === $child['type'] ? "\n" : ($child['text'] ?? '');
        }

        return [$text, $styles];
    }

    /** @param array<array-key, mixed> $values */
    private function describe(array $values): string
    {
        // Database JSON objects can arrive in a different key order. Preserve list positions.
        if (!array_is_list($values)) {
            ksort($values);
        }
        $parts = [];
        foreach ($values as $key => $value) {
            $label = is_string($key) ? $this->label($key).': ' : '';
            $text = match (true) {
                is_bool($value) => $value ? 'Yes' : 'No',
                is_array($value) => $this->describe($value),
                null === $value => 'None',
                // Indent continuation lines so literal field names cannot mimic sibling settings.
                default => str_replace("\n", "\n    ", (string) $value),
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
