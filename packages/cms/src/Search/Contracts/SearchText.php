<?php

declare(strict_types=1);

namespace Cms89\Cms\Search\Contracts;

/** Shared literal matching rules for module-owned search providers. */
final class SearchText
{
    public const int CONTEXT = 70;
    private const int EXCERPT_LENGTH = 240;

    public static function query(string $query): string
    {
        if (!mb_check_encoding($query, 'UTF-8') || preg_match('/[\p{Cc}]/u', $query)) {
            throw new \InvalidArgumentException('Use a search query without control characters.');
        }
        $query = \Normalizer::normalize($query) ?: $query;
        $query = trim(preg_replace('/\s+/u', ' ', $query) ?? '');
        if (mb_strlen($query) > 100) {
            throw new \InvalidArgumentException('Use a search query of at most 100 characters.');
        }

        return $query;
    }

    public static function fold(string $text): string
    {
        return mb_convert_case(preg_replace('/\s+/u', ' ', \Normalizer::normalize($text) ?: $text) ?? '', MB_CASE_FOLD);
    }

    /**
     * The 1-based character position in $text where $needle (already folded) starts when both
     * are compared folded, or 0. The position counts characters of $text itself, so a
     * substring of $text shows the match even when folding collapsed whitespace or changed
     * the number of letters (ß becomes ss) earlier in the text.
     */
    public static function locate(string $text, string $needle): int
    {
        $position = '' === $needle ? false : mb_strpos(self::fold($text), $needle);
        if (false === $position) {
            return 0;
        }
        // Find the first character whose folded prefix reaches past the match start.
        $low = 0;
        $high = mb_strlen($text) - 1;
        while ($low < $high) {
            $middle = intdiv($low + $high, 2);
            if (mb_strlen(self::fold(mb_substr($text, 0, $middle + 1))) > $position) {
                $high = $middle;
            } else {
                $low = $middle + 1;
            }
        }

        return $low + 1;
    }

    /**
     * The provider supplies a bounded window with one extra character on the left,
     * so we can tell whether the first visible word would start partway through.
     */
    public static function excerpt(string $text, string $query = '', string $summary = '', bool $titleMatch = false): string
    {
        $needle = self::fold($query);
        $summary = trim($summary);
        $authored = '' !== $summary && ($titleMatch || str_contains(self::fold($summary), $needle));
        if ($authored) {
            $text = $summary;
        }
        $position = self::locate($text, $needle);
        // A bounded window can end inside a phrase with a long whitespace run.
        // Avoid quoting unrelated text if the matching block cannot be identified.
        if (!$authored && 0 === $position && '' !== $needle) {
            return '';
        }
        $offset = max(0, $position - 1);
        $before = mb_substr($text, 0, $offset);
        $after = mb_substr($text, $offset);
        if (!$authored && $position > 0) {
            // Blocks are newline-separated. Keep only the blocks that contain
            // the phrase, excluding neighbouring headings and image descriptions.
            $before = preg_replace('/^.*\R/us', '', $before) ?? '';
            $blocks = preg_split('/\R+/u', $after) ?: [];
            $after = '';
            foreach ($blocks as $block) {
                $after .= ('' === $after ? '' : ' ').$block;
                if (str_contains(self::fold($after), $needle)) {
                    break;
                }
            }
        }
        if (mb_strlen($before) > self::CONTEXT) {
            $context = mb_substr($before, -self::CONTEXT - 1);
            $before = '… '.(preg_replace('/^(?:\S*\s+|.)/us', '', $context) ?? '');
        }
        $text = trim(preg_replace('/\s+/u', ' ', $before.$after) ?? '');
        if (mb_strlen($text) <= self::EXCERPT_LENGTH) {
            return $text;
        }

        $cut = mb_substr($text, 0, self::EXCERPT_LENGTH - 1);
        if (' ' !== mb_substr($text, self::EXCERPT_LENGTH - 1, 1)) {
            $whole = preg_replace('/\s+\S*$/u', '', $cut) ?? $cut;
            if (0 === $position || str_contains(self::fold($whole), $needle)) {
                $cut = $whole;
            }
        }

        return rtrim($cut).'…';
    }
}
