<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Domain;

use Cms89\Cms\Media\Contracts\ExternalVideo;
use Cms89\Cms\Shared\Error\UserFacingError;

/**
 * Versioned, allowlisted rich-text document. No HTML enters the storage boundary.
 */
final readonly class Document
{
    private function __construct(private array $data)
    {
    }

    public static function fromPlainText(string $text): self
    {
        $blocks = [];
        foreach (preg_split('/\R/u', $text) ?: [''] as $line) {
            $blocks[] = '' === $line
                ? ['type' => 'paragraph']
                : ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $line]]];
        }

        return self::fromArray(['version' => 1, 'type' => 'doc', 'content' => $blocks]);
    }

    public static function fromArray(array $data): self
    {
        if (1 !== ($data['version'] ?? null) || 'doc' !== ($data['type'] ?? null)) {
            throw new UserFacingError('Unsupported document format. A document is {"version": 1, "type": "doc", "content": [...]}.');
        }
        if (strlen(json_encode($data, JSON_THROW_ON_ERROR)) > 250000) {
            throw new UserFacingError('This document is too large. Keep documents below 250 KB.');
        }
        $count = 0;
        $clean = self::normalizeNode($data, 0, ['doc'], $count, null);
        $clean['version'] = 1;
        if (self::blockCount($clean, 'tableOfContents') > 1) {
            throw new UserFacingError('Use only one table of contents per document.');
        }
        if (self::blockCount($clean, 'dynamicBlock') > 10) {
            throw new UserFacingError('Use at most 10 dynamic content blocks in one document.');
        }

        return new self($clean);
    }

    /** @param list<string> $allowed */
    private static function normalizeNode(array $node, int $depth, array $allowed, int &$count, ?string $parent): array
    {
        if ($depth > 12 || ++$count > 3000) {
            throw new UserFacingError('This document is too complex.');
        }
        $type = $node['type'] ?? null;
        if (!is_string($type) || '' === $type) {
            throw new UserFacingError(sprintf('Each block needs a "type"%s.', null === $parent ? '' : ' inside "'.$parent.'"'));
        }
        if (!in_array($type, $allowed, true)) {
            // Name the block and where it sits, so whoever wrote the document can fix that exact node.
            throw new UserFacingError(sprintf('Unsupported block or text type "%s"%s. Allowed here: %s.', mb_substr($type, 0, 40), null === $parent ? '' : ' inside "'.$parent.'"', implode(', ', $allowed)));
        }
        if (isset($node['attrs']) && !is_array($node['attrs'])) {
            throw new UserFacingError('Invalid block attributes.');
        }
        if ('text' === $type) {
            $text = self::normalizeText($node);
            if (in_array($parent, ['codeBlock', 'mermaid', 'accordionSummary'], true)) {
                unset($text['marks']);
            }

            return $text;
        }

        $result = ['type' => $type];
        $attrs = self::normalizeAttributes($type, $node['attrs'] ?? []);
        if ([] !== $attrs) {
            $result['attrs'] = $attrs;
        }
        $children = self::normalizeChildren($type, $node['content'] ?? [], $depth, $count);
        if ([] !== $children) {
            $result['content'] = $children;
        }
        if ('table' === $type) {
            self::validateTable($children);
        }
        if ('columns' === $type && count($children) !== ('three' === $attrs['layout'] ? 3 : 2)) {
            throw new UserFacingError('Use the number of columns selected by the layout.');
        }

        return $result;
    }

    private static function normalizeText(array $node): array
    {
        if (!is_string($node['text'] ?? null) || '' === $node['text']) {
            throw new UserFacingError('Invalid text node.');
        }
        $result = ['type' => 'text', 'text' => $node['text']];
        $marks = $node['marks'] ?? [];
        if (!is_array($marks) || !array_is_list($marks) || count($marks) > 10) {
            throw new UserFacingError('Invalid text formatting.');
        }
        foreach ($marks as $mark) {
            $result['marks'][] = self::normalizeMark($mark);
        }

        return $result;
    }

    private static function normalizeMark(mixed $mark): array
    {
        if (!is_array($mark) || !in_array($mark['type'] ?? '', ['bold', 'italic', 'strike', 'underline', 'code', 'link', 'superscript', 'subscript', 'textColor', 'highlight'], true)) {
            throw new UserFacingError('Unsupported text formatting.');
        }
        $result = ['type' => $mark['type']];
        if ('link' === $mark['type']) {
            $href = $mark['attrs']['href'] ?? '';
            if (!is_string($href) || !self::safeLink($href)) {
                throw new UserFacingError('Use an http, https, mailto, relative, or anchor link.');
            }
            $result['attrs'] = ['href' => $href];
        }
        if (in_array($mark['type'], ['textColor', 'highlight'], true)) {
            $tone = $mark['attrs']['tone'] ?? '';
            $palette = 'highlight' === $mark['type']
                ? ['gray', 'brown', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink']
                : ['gray', 'brown', 'orange', 'green', 'blue', 'purple', 'red', 'pink'];
            if (!in_array($tone, $palette, true)) {
                throw new UserFacingError('Choose a color from the editor palette.');
            }
            $result['attrs'] = ['tone' => $tone];
        }

        return $result;
    }

    private static function normalizeAttributes(string $type, array $attrs): array
    {
        return match ($type) {
            'section', 'columns', 'button', 'linkCard', 'embed' => ComposerAttributes::normalize($type, $attrs),
            'dynamicBlock' => self::normalizeDynamicBlockAttributes($attrs),
            'image' => self::normalizeImageAttributes($attrs),
            'gallery' => self::normalizeGalleryAttributes($attrs),
            'file' => self::normalizeFileAttributes($attrs),
            'video' => self::normalizeVideoAttributes($attrs),
            'heading' => self::normalizeHeadingAttributes($attrs),
            'paragraph' => self::normalizeAlignment($attrs),
            'orderedList' => self::normalizeListAttributes($attrs),
            'codeBlock' => self::codeAttributes($attrs),
            'callout' => self::normalizeCalloutAttributes($attrs),
            'taskItem' => self::normalizeTaskAttributes($attrs),
            'table' => self::normalizeTableAttributes($attrs),
            'tableCell', 'tableHeader' => self::normalizeCellAttributes($attrs),
            default => [],
        };
    }

    private static function normalizeDynamicBlockAttributes(array $attrs): array
    {
        $name = $attrs['name'] ?? null;
        $settings = $attrs['settings'] ?? [];
        if (!is_string($name) || !preg_match('/^[a-z][a-z0-9_.-]{0,79}$/D', $name)
            || !is_array($settings) || ([] !== $settings && array_is_list($settings)) || count($settings) > 20) {
            throw new UserFacingError('Use a registered content block with valid settings.');
        }
        foreach ($settings as $key => $value) {
            if (!is_string($key) || !preg_match('/^[a-z][a-zA-Z0-9_]{0,39}$/D', $key)
                || (!is_null($value) && !is_bool($value) && !is_int($value) && !is_string($value))
                || (is_string($value) && mb_strlen($value) > 500)) {
                throw new UserFacingError('Content block settings must be short, simple values.');
            }
        }

        return ['name' => $name, 'settings' => $settings];
    }

    private static function normalizeGalleryAttributes(array $attrs): array
    {
        $images = $attrs['images'] ?? [];
        $layout = $attrs['layout'] ?? 'grid';
        $columns = $attrs['columns'] ?? 3;
        $lightbox = $attrs['lightbox'] ?? true;
        if (!is_array($images) || !array_is_list($images) || count($images) < 1 || count($images) > 20
            || !in_array($layout, ['grid', 'slideshow'], true) || !in_array($columns, [2, 3, 4], true) || !is_bool($lightbox)) {
            throw new UserFacingError('Choose 1 to 20 gallery images, a grid or slideshow, and 2 to 4 columns.');
        }
        $normalized = [];
        foreach ($images as $image) {
            if (!is_array($image)) {
                throw new UserFacingError('Choose valid gallery images.');
            }
            $image = self::normalizeImageAttributes($image);
            $normalized[] = ['src' => $image['src'], 'alt' => $image['alt'], 'caption' => $image['caption']];
        }

        $galleryId = $attrs['galleryId'] ?? null;
        if (null !== $galleryId && (!is_string($galleryId) || !preg_match('/^[a-f0-9]{32}$/D', $galleryId))) {
            throw new UserFacingError('Choose a valid saved gallery.');
        }

        return ['images' => $normalized, 'layout' => $layout, 'columns' => $columns, 'lightbox' => $lightbox,
            ...(null !== $galleryId ? ['galleryId' => $galleryId] : []),
        ];
    }

    private static function normalizeFileAttributes(array $attrs): array
    {
        $src = $attrs['src'] ?? '';
        $name = $attrs['name'] ?? '';
        $title = $attrs['title'] ?? '';
        $size = $attrs['size'] ?? 0;
        if (!is_string($src) || !preg_match('~^/media/files/[a-f0-9]{64}\.pdf$~D', $src)
            || !is_string($name) || mb_strlen($name) > 255 || !is_string($title) || mb_strlen($title) > 255
            || !is_int($size) || $size < 0 || $size > 100000000) {
            throw new UserFacingError('Use an uploaded PDF with a valid file name, title, and size.');
        }

        return ['src' => $src, 'name' => $name, 'title' => $title, 'size' => $size];
    }

    private static function normalizeVideoAttributes(array $attrs): array
    {
        $id = $attrs['mediaId'] ?? '';
        $src = $attrs['src'] ?? '';
        $title = $attrs['title'] ?? '';
        $caption = $attrs['caption'] ?? '';
        if (!is_string($id) || !preg_match('/^[a-f0-9]{64}\.vid$/D', $id)
            || !is_string($src) || !is_string($title) || mb_strlen($title) > 255
            || !is_string($caption) || mb_strlen($caption) > 1000) {
            throw new UserFacingError('Use a saved YouTube or Vimeo video with a valid title and caption.');
        }
        $video = ExternalVideo::fromUrl($src);
        if ($video->id() !== $id) {
            throw new UserFacingError('The video identity must match its saved source.');
        }

        return ['mediaId' => $id, 'src' => $video->sourceUrl, 'title' => $title, 'caption' => $caption];
    }

    private static function normalizeImageAttributes(array $attrs): array
    {
        $src = $attrs['src'] ?? '';
        $alt = $attrs['alt'] ?? '';
        $caption = $attrs['caption'] ?? '';
        $size = $attrs['size'] ?? 'full';
        if (!is_string($src) || !preg_match('~^/media/images/[a-f0-9]{64}\.(jpg|png|webp)$~D', $src)
            || !is_string($alt) || mb_strlen($alt) > 500 || !is_string($caption) || mb_strlen($caption) > 1000
            || !in_array($size, ['small', 'medium', 'full'], true)) {
            throw new UserFacingError('Use an uploaded image with valid alternative text, caption, and size.');
        }
        $result = ['src' => $src, 'alt' => $alt, 'caption' => $caption, 'size' => $size];
        if (array_key_exists('zoom', $attrs) && !is_bool($attrs['zoom'])) {
            throw new UserFacingError('Choose whether readers can enlarge the image.');
        }
        if (false === ($attrs['zoom'] ?? true)) {
            $result['zoom'] = false;
        }
        $width = $attrs['width'] ?? null;
        $rotation = array_key_exists('rotation', $attrs) ? $attrs['rotation'] : 0;
        $flipX = array_key_exists('flipX', $attrs) ? $attrs['flipX'] : false;
        $flipY = array_key_exists('flipY', $attrs) ? $attrs['flipY'] : false;
        $imageAlign = array_key_exists('imageAlign', $attrs) ? $attrs['imageAlign'] : 'center';
        $naturalWidth = $attrs['naturalWidth'] ?? null;
        $naturalHeight = $attrs['naturalHeight'] ?? null;
        if (null !== $width && (!is_int($width) || $width < 10 || $width > 100)) {
            throw new UserFacingError('Image width must be between 10 and 100 percent.');
        }
        if (!in_array($rotation, [0, 90, 180, 270], true) || !is_bool($flipX) || !is_bool($flipY)
            || !in_array($imageAlign, ['left', 'center', 'right'], true)) {
            throw new UserFacingError('Choose a valid image rotation, flip, and alignment.');
        }
        if ((null === $naturalWidth) !== (null === $naturalHeight)
            || (null !== $naturalWidth && (!is_int($naturalWidth) || !is_int($naturalHeight)
                || $naturalWidth < 1 || $naturalHeight < 1 || $naturalWidth > 20000000 || $naturalHeight > 20000000
                || $naturalWidth * $naturalHeight > 20000000))) {
            throw new UserFacingError('Image dimensions must be a valid pair below 20 megapixels.');
        }
        if (in_array($rotation, [90, 270], true) && null === $naturalWidth) {
            throw new UserFacingError('Load the image dimensions before rotating it by a quarter turn.');
        }
        foreach (['width' => $width, 'rotation' => $rotation, 'flipX' => $flipX, 'flipY' => $flipY, 'imageAlign' => $imageAlign] as $key => $value) {
            if ($value !== ['width' => null, 'rotation' => 0, 'flipX' => false, 'flipY' => false, 'imageAlign' => 'center'][$key]) {
                $result[$key] = $value;
            }
        }
        if (null !== $naturalWidth) {
            $result['naturalWidth'] = $naturalWidth;
            $result['naturalHeight'] = $naturalHeight;
        }

        return $result;
    }

    private static function normalizeHeadingAttributes(array $attrs): array
    {
        $level = $attrs['level'] ?? 2;
        if (!in_array($level, [1, 2, 3, 4], true)) {
            throw new UserFacingError('Use heading levels 1, 2, 3, or 4.');
        }

        return ['level' => $level, ...self::normalizeAlignment($attrs)];
    }

    private static function normalizeAlignment(array $attrs): array
    {
        $alignment = $attrs['textAlign'] ?? null;
        if (null !== $alignment && !in_array($alignment, ['left', 'center', 'right', 'justify'], true)) {
            throw new UserFacingError('Choose left, center, right, or justified text.');
        }

        return null === $alignment || 'left' === $alignment ? [] : ['textAlign' => $alignment];
    }

    private static function normalizeListAttributes(array $attrs): array
    {
        $start = $attrs['start'] ?? 1;
        if (!is_int($start) || $start < 1 || $start > 10000) {
            throw new UserFacingError('Invalid list start.');
        }

        return ['start' => $start];
    }

    private static function normalizeCalloutAttributes(array $attrs): array
    {
        $tone = $attrs['tone'] ?? 'info';
        if (!in_array($tone, ['info', 'tip', 'warning', 'success'], true)) {
            throw new UserFacingError('Choose an info, tip, warning, or success callout.');
        }

        return ['tone' => $tone];
    }

    private static function normalizeTaskAttributes(array $attrs): array
    {
        $checked = $attrs['checked'] ?? false;
        if (!is_bool($checked)) {
            throw new UserFacingError('Invalid checklist state.');
        }

        return ['checked' => $checked];
    }

    /**
     * @param array<string, mixed> $attrs
     *
     * @return array{pinFirstColumn?: bool}
     */
    private static function normalizeTableAttributes(array $attrs): array
    {
        $pin = $attrs['pinFirstColumn'] ?? null;
        if (null !== $pin && !is_bool($pin)) {
            throw new UserFacingError('Choose whether to pin the first table column.');
        }

        return null === $pin ? [] : ['pinFirstColumn' => $pin];
    }

    private static function normalizeCellAttributes(array $attrs): array
    {
        $colspan = $attrs['colspan'] ?? 1;
        $rowspan = $attrs['rowspan'] ?? 1;
        if (!is_int($colspan) || $colspan < 1 || $colspan > 20 || !is_int($rowspan) || $rowspan < 1 || $rowspan > 100) {
            throw new UserFacingError('Invalid table cell span.');
        }
        $widths = $attrs['colwidth'] ?? null;
        if (null !== $widths) {
            if (!is_array($widths) || !array_is_list($widths) || count($widths) !== $colspan) {
                throw new UserFacingError('Each table column needs a valid width.');
            }
            foreach ($widths as $width) {
                if (!is_int($width) || $width < 0 || $width > 10000) {
                    throw new UserFacingError('Column widths must be between 0 and 10,000 pixels.');
                }
            }
        }

        return ['colspan' => $colspan, 'rowspan' => $rowspan, 'colwidth' => $widths];
    }

    /**
     * @param array<string, mixed> $attrs
     *
     * @return array{language: ?string, filename?: string, lineNumbers?: true, highlight?: string}
     */
    private static function codeAttributes(array $attrs): array
    {
        $language = $attrs['language'] ?? null;
        if (null !== $language && (!is_string($language) || !preg_match('/^[a-zA-Z0-9_+#.-]{1,40}$/D', $language))) {
            throw new UserFacingError('Invalid code language.');
        }
        $result = ['language' => $language];
        if ('' !== ($attrs['filename'] ?? '')) {
            if (!is_string($attrs['filename']) || mb_strlen($attrs['filename']) > 160 || preg_match('/[[:cntrl:]]/', $attrs['filename'])) {
                throw new UserFacingError('Invalid code filename.');
            }
            $result['filename'] = $attrs['filename'];
        }
        if (true === ($attrs['lineNumbers'] ?? false)) {
            $result['lineNumbers'] = true;
        }
        if ('' !== ($attrs['highlight'] ?? '')) {
            if (!is_string($attrs['highlight']) || !preg_match('/^\d{1,6}(-\d{1,6})?(,\d{1,6}(-\d{1,6})?){0,29}$/D', $attrs['highlight'])) {
                throw new UserFacingError('Use line numbers or ranges like 1,3-5.');
            }
            $result['highlight'] = $attrs['highlight'];
        }

        return $result;
    }

    private static function normalizeChildren(string $type, mixed $children, int $depth, int &$count): array
    {
        if (!is_array($children) || !array_is_list($children)) {
            throw new UserFacingError('Invalid document content.');
        }
        if (in_array($type, ['section', 'columns', 'column', 'bulletList', 'orderedList', 'taskList', 'listItem', 'taskItem', 'blockquote', 'callout', 'table', 'tableCell', 'tableHeader'], true) && [] === $children) {
            throw new UserFacingError('This block needs content.');
        }
        if (in_array($type, ['listItem', 'taskItem'], true) && 'paragraph' !== ($children[0]['type'] ?? null)) {
            throw new UserFacingError('List items must begin with a paragraph.');
        }
        $result = [];
        if ('accordion' === $type && (count($children) < 2 || 'accordionSummary' !== ($children[0]['type'] ?? null))) {
            throw new UserFacingError('An accordion needs a summary followed by content.');
        }
        $allowed = self::childTypes($type);
        foreach ($children as $child) {
            if (!is_array($child)) {
                throw new UserFacingError('Invalid document node.');
            }
            $result[] = self::normalizeNode($child, $depth + 1, $allowed, $count, $type);
        }

        if ('accordion' === $type && in_array('accordionSummary', array_column(array_slice($result, 1), 'type'), true)) {
            throw new UserFacingError('Use only one summary per accordion.');
        }

        return $result;
    }

    /** @return list<string> */
    private static function childTypes(string $type): array
    {
        $textBlocks = ['paragraph', 'heading', 'bulletList', 'orderedList', 'taskList', 'blockquote', 'codeBlock'];

        $contentBlocks = [...$textBlocks, 'accordion', 'tableOfContents', 'mermaid', 'horizontalRule', 'callout', 'table', 'image', 'gallery', 'file', 'video', 'dynamicBlock', 'button', 'linkCard', 'embed'];

        return match ($type) {
            'doc' => [...$contentBlocks, 'section', 'columns'],
            'section' => [...$contentBlocks, 'columns'],
            'columns' => ['column'],
            'column' => $contentBlocks,
            'blockquote' => [...$textBlocks, 'horizontalRule', 'callout', 'table', 'image'],
            'callout', 'tableCell', 'tableHeader' => $textBlocks,
            'bulletList', 'orderedList' => ['listItem'],
            'taskList' => ['taskItem'],
            'listItem', 'taskItem' => ['paragraph', 'bulletList', 'orderedList', 'taskList'],
            'table' => ['tableRow'],
            'tableRow' => ['tableCell', 'tableHeader'],
            'paragraph', 'heading' => ['text', 'hardBreak'],
            'accordion' => ['accordionSummary', ...$textBlocks, 'mermaid', 'callout', 'table', 'image'],
            'accordionSummary', 'mermaid', 'codeBlock' => ['text'],
            default => [],
        };
    }

    /** Validate a rectangular grid, including spans from pasted tables. */
    private static function validateTable(array $rows): void
    {
        if (count($rows) > 100) {
            throw new UserFacingError('Tables can have at most 100 rows.');
        }
        $grid = array_fill(0, count($rows), []);
        foreach ($rows as $rowIndex => $row) {
            $column = 0;
            foreach ($row['content'] ?? [] as $cell) {
                while (isset($grid[$rowIndex][$column])) {
                    ++$column;
                }
                $right = $column + $cell['attrs']['colspan'];
                $bottom = $rowIndex + $cell['attrs']['rowspan'];
                if ($right > 20 || $bottom > count($rows)) {
                    throw new UserFacingError('Table spans must stay inside a grid of at most 20 columns.');
                }
                for ($r = $rowIndex; $r < $bottom; ++$r) {
                    for ($c = $column; $c < $right; ++$c) {
                        if (isset($grid[$r][$c])) {
                            throw new UserFacingError('Table cells cannot overlap.');
                        }
                        $grid[$r][$c] = true;
                    }
                }
                $column = $right;
            }
        }
        $width = count($grid[0]);
        if (0 === $width) {
            throw new UserFacingError('Tables need at least one column.');
        }
        if ($width * count($rows) > 1000) {
            throw new UserFacingError('Tables can have at most 1,000 grid cells.');
        }
        foreach ($grid as $row) {
            if (count($row) !== $width || max(array_keys($row)) !== $width - 1) {
                throw new UserFacingError('Every table row must cover the same number of columns.');
            }
        }
    }

    public static function safeLink(string $href): bool
    {
        if ('' === $href || strlen($href) > 2000 || preg_match('/[\x00-\x20\x7f\\\\]/', $href)) {
            return false;
        }
        if (str_starts_with($href, '#') || (str_starts_with($href, '/') && !str_starts_with($href, '//'))) {
            return true;
        }

        return (bool) preg_match('~^(https?://[^/]+|mailto:[^@]+@[^@]+)~i', $href);
    }

    public function toArray(): array
    {
        return $this->data;
    }

    public function hasDynamicBlocks(): bool
    {
        return self::blockCount($this->data, 'dynamicBlock') > 0;
    }

    /** @param array<string, mixed> $node */
    private static function blockCount(array $node, string $type): int
    {
        $count = $type === $node['type'] ? 1 : 0;
        foreach ($node['content'] ?? [] as $child) {
            $count += self::blockCount($child, $type);
        }

        return $count;
    }

    /** @return list<string> Referenced library IDs, including reusable external videos. */
    public function mediaIds(): array
    {
        return self::collectMediaIds($this->data, false);
    }

    /** Index shared galleries by identity so later changes do not retain stale image usage.
     *
     * @return list<string> File IDs and gallery:<id> references
     */
    public function mediaReferenceIds(): array
    {
        return self::collectMediaIds($this->data);
    }

    /**
     * Read a stored document without invoking today's plugin validators on older revisions.
     *
     * @param array<string, mixed> $document
     *
     * @return list<string>
     */
    public static function collectMediaIds(array $document, bool $sharedReferences = true): array
    {
        $ids = [];
        $visit = static function (array $node) use (&$visit, &$ids, $sharedReferences): void {
            if (in_array($node['type'], ['image', 'file'], true)) {
                $ids[] = basename($node['attrs']['src']);
            } elseif ('gallery' === $node['type']) {
                if ($sharedReferences && isset($node['attrs']['galleryId'])) {
                    $ids[] = 'gallery:'.$node['attrs']['galleryId'];
                } else {
                    foreach ($node['attrs']['images'] as $image) {
                        $ids[] = basename($image['src']);
                    }
                }
            } elseif ('video' === $node['type']) {
                $ids[] = $node['attrs']['mediaId'];
            }
            foreach ($node['content'] ?? [] as $child) {
                $visit($child);
            }
        };
        $visit($document);

        return array_values(array_unique($ids));
    }

    public function toPlainText(): string
    {
        $text = function (array $node) use (&$text): string {
            if ('text' === $node['type']) {
                return $node['text'];
            }
            if ('image' === $node['type']) {
                return $node['attrs']['caption'] ?: ($node['attrs']['alt'] ?: '[Image]');
            }
            if ('gallery' === $node['type']) {
                return implode("\n", array_map(static fn (array $image): string => $image['caption'] ?: ($image['alt'] ?: '[Image]'), $node['attrs']['images']));
            }
            if ('file' === $node['type']) {
                return $node['attrs']['title'] ?: ($node['attrs']['name'] ?: '[PDF document]');
            }
            if ('video' === $node['type']) {
                return $node['attrs']['caption'] ?: ($node['attrs']['title'] ?: '[Video]');
            }
            if ('button' === $node['type']) {
                return $node['attrs']['label'];
            }
            if ('linkCard' === $node['type']) {
                return trim($node['attrs']['title']."\n".$node['attrs']['description']);
            }
            if ('embed' === $node['type']) {
                return '' === $node['attrs']['url'] ? '' : $node['attrs']['title'];
            }
            if ('hardBreak' === $node['type']) {
                return "\n";
            }
            $parts = array_map($text, $node['content'] ?? []);

            return implode(in_array($node['type'], ['paragraph', 'heading', 'codeBlock', 'mermaid', 'accordionSummary'], true) ? '' : "\n", $parts);
        };

        return $text($this->data);
    }
}
