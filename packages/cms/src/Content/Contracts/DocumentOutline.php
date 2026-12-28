<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Contracts;

final readonly class DocumentOutline
{
    /** @param \Closure(string): \Stringable $slugger */
    public function __construct(private \Closure $slugger)
    {
    }

    /**
     * @param array<string, mixed> $document
     *
     * @return array{array<string, mixed>, list<array{title: string, anchor: string, level: int}>, bool}
     */
    public function prepare(array $document, string $prefix = ''): array
    {
        $inline = false;
        $outline = [];
        $used = [];
        $text = function (array $node) use (&$text): string {
            if (($node['type'] ?? '') === 'text') {
                return $node['text'] ?? '';
            }
            if (($node['type'] ?? '') === 'hardBreak') {
                return ' ';
            }

            return implode('', array_map($text, $node['content'] ?? []));
        };
        $walk = function (array &$node) use (&$walk, &$outline, &$used, &$inline, $text, $prefix): void {
            if ('tableOfContents' === ($node['type'] ?? '')) {
                // Older revisions may contain repeated tables. Only expand the first.
                $node['_showOutline'] = !$inline;
                $inline = true;
            }
            if (($node['type'] ?? '') === 'heading') {
                $title = trim($text($node));
                if ('' !== $title) {
                    $base = mb_strtolower((string) ($this->slugger)($title)) ?: 'section';
                    $anchor = $prefix.'section-'.$base;
                    $count = 1;
                    while (isset($used[$anchor])) {
                        $anchor = $prefix.'section-'.$base.'-'.++$count;
                    }
                    $used[$anchor] = true;
                    $node['attrs']['_anchor'] = $anchor;
                    $level = $node['attrs']['level'];
                    if (in_array($level, [2, 3], true)) {
                        $outline[] = ['title' => $title, 'anchor' => $anchor, 'level' => $level];
                    }
                }
            }
            if (isset($node['content'])) {
                foreach ($node['content'] as &$child) {
                    $walk($child);
                }
            }
        };
        $walk($document);

        return [$document, $outline, $inline];
    }
}
