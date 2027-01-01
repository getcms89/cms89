<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Application;

final class TextChanges
{
    // Each run becomes a PHP array and potentially a DOM element, in both views.
    private const int MAX_PARTS = 1024;
    private const int LOOKAHEAD = 48;

    /** @var list<array{kind: string, text: string}> */
    private array $parts = [];

    // Shared across paragraphs so many unrelated replacements cannot trigger quadratic scans.
    private int $remainingSearch = 1000000;

    private function __construct(private readonly ?string $marker, private readonly int $partLimit = self::MAX_PARTS)
    {
    }

    /** @return list<array{kind: string, text: string}> */
    public static function between(string $from, string $to, ?string $separator = null): array
    {
        $diff = new self(null === $separator ? null : trim($separator));
        if (self::startsWith($to, $from)) {
            $diff->append('same', $from);
            $diff->append('added', substr($to, strlen($from)));
        } elseif (self::startsWith($from, $to)) {
            $diff->append('same', $to);
            $diff->append('removed', substr($from, strlen($to)));
        } elseif (null !== $separator) {
            // Keep each separator attached to its block so it cannot anchor unrelated edits.
            $diff->compare(self::blocks($from, $separator), self::blocks($to, $separator), 'blocks');
        } else {
            // Keep line endings on their paragraphs so either input can be reconstructed exactly.
            $diff->compare(preg_split('/(?<=\n)/', $from), preg_split('/(?<=\n)/', $to), 'lines');
        }

        return $diff->parts;
    }

    /**
     * Align whole text blocks before inspecting changed passages. One comparison
     * bounds both the search and the number of runs across the entire document.
     *
     * @param list<string> $from
     * @param list<string> $to
     *
     * @return list<array{kind: string, text: string}>
     */
    public static function inlineChanges(array $from, array $to): array
    {
        // These internal ranges are never rendered. Allow two replacements per
        // paired block without spending the visible diff's entire DOM budget.
        $diff = new self(null, self::MAX_PARTS + 6 * min(count($from), count($to)));
        $diff->compare($from, $to, 'inline');

        return $diff->parts;
    }

    private static function startsWith(string $text, string $prefix): bool
    {
        // Appending a combining mark or an emoji modifier changes the last character.
        return str_starts_with($text, $prefix) && ($prefix === $text || '' === $prefix
            || grapheme_substr($text, 0, grapheme_strlen($prefix)) === $prefix);
    }

    /** @return list<string> */
    private static function tokens(string $text, bool $characters): array
    {
        if ($characters) {
            return grapheme_str_split($text);
        }

        // Group letters and whitespace only after finding complete graphemes.
        $tokens = [];
        $previous = null;
        foreach (grapheme_str_split($text) as $glyph) {
            $kind = preg_match('/^[\p{L}\p{N}\p{M}_]/u', $glyph) ? 'word' : (preg_match('/^\s/u', $glyph) ? 'space' : null);
            if (null !== $kind && $previous === $kind) {
                $tokens[array_key_last($tokens)] .= $glyph;
            } else {
                $tokens[] = $glyph;
            }
            $previous = $kind;
        }

        return $tokens;
    }

    /** @return list<string> */
    private static function blocks(string $text, string $separator): array
    {
        $blocks = explode($separator, $text);
        for ($i = 0; $i < count($blocks) - 1; ++$i) {
            $blocks[$i] .= $separator;
        }

        return $blocks;
    }

    /**
     * @param 'blocks'|'inline'|'lines'|'words' $level
     * @param list<string>                      $a
     * @param list<string>                      $b
     */
    private function compare(array $a, array $b, string $level): void
    {
        $endA = count($a);
        $endB = count($b);
        $i = $j = 0;
        while ($endA && $endB && $a[$endA - 1] === $b[$endB - 1]) {
            --$endA;
            --$endB;
        }
        // Reserve the final replacement and suffix at all three nesting levels.
        while ($i < $endA && $j < $endB && count($this->parts) < $this->partLimit - 10) {
            if ($a[$i] === $b[$j]) {
                $this->append('same', $a[$i++]);
                ++$j;
                continue;
            }

            [$stopA, $stopB] = $this->localMatch($a, $i, $endA, $b, $j, $endB, 'words' === $level);
            // A pasted passage can push an intact phrase past the window, while
            // common words inside it suggest a misleading series of replacements.
            if ($stopA > $i && $stopB > $j) {
                $noAnchor = $stopA === min($i + self::LOOKAHEAD, $endA) && $stopB === min($j + self::LOOKAHEAD, $endB);
                // A long repeated prefix can still be a weak match. Require a
                // competing passage to preserve substantially more consecutive tokens.
                $localRun = 0;
                while (!$noAnchor && $stopA + $localRun < $endA && $stopB + $localRun < $endB
                    && $a[$stopA + $localRun] === $b[$stopB + $localRun]) {
                    ++$localRun;
                }
                $minimum = $noAnchor ? 4 : max(16, 2 * $localRun);
                if ($noAnchor || $minimum <= min($endA - $i, $endB - $j)) {
                    $localGap = $noAnchor ? null : abs(($endB - $stopB) - ($endA - $stopA));
                    [$stopA, $stopB] = $this->longMatch($a, $i, $endA, $b, $j, $endB, $localGap, $minimum) ?? [$stopA, $stopB];
                }
            }
            $left = implode('', array_slice($a, $i, $stopA - $i));
            $right = implode('', array_slice($b, $j, $stopB - $j));
            if ('blocks' === $level && '' !== $left && '' !== $right) {
                $this->compare(preg_split('/(?<=\n)/', $left), preg_split('/(?<=\n)/', $right), 'lines');
            } elseif ('inline' === $level && '' !== $left && '' !== $right) {
                $this->compare(grapheme_str_split($left), grapheme_str_split($right), 'words');
            } elseif ('lines' === $level && '' !== $left && '' !== $right) {
                // Long, unbroken text (including scripts without spaces) needs finer anchors.
                $unbroken = '/[\p{L}\p{M}\p{N}_]{65}/u';
                $characters = preg_match($unbroken, $left) || preg_match($unbroken, $right);
                $this->compare(self::tokens($left, $characters), self::tokens($right, $characters), 'words');
            } else {
                $this->append('removed', $left);
                $this->append('added', $right);
            }
            $i = $stopA;
            $j = $stopB;
        }
        // Once the budget is spent, keep the remaining replacement and common suffix intact.
        $this->append('removed', implode('', array_slice($a, $i, $endA - $i)));
        $this->append('added', implode('', array_slice($b, $j, $endB - $j)));
        $this->append('same', implode('', array_slice($a, $endA)));
    }

    /**
     * Find the first anchor of the longest common subsequence in a bounded window.
     * Prefer contiguous phrases on ties, then the least skipped text. Ignore empty
     * block markers and punctuation when scoring, but retain them in the output.
     *
     * @param list<string> $a
     * @param list<string> $b
     *
     * @return array{int, int}
     */
    private function localMatch(array $a, int $i, int $endA, array $b, int $j, int $endB, bool $words): array
    {
        $bestA = $limitA = min($i + self::LOOKAHEAD, $endA);
        $bestB = $limitB = min($j + self::LOOKAHEAD, $endB);
        $anchors = [];
        for ($y = $j; $y < $limitB; ++$y) {
            $anchor = trim($b[$y]);
            if ('' !== $anchor && $anchor !== $this->marker && (!$words || !preg_match('/^\p{P}+$/u', $anchor))) {
                $anchors[$y] = $b[$y];
            }
        }

        // Two rows suffice. Skip rows without matches, common in large replacements.
        $candidates = array_flip($anchors);
        $anchors = array_reverse($anchors, true);
        $next = $runs = [];
        $best = $longest = 0;
        for ($x = $limitA - 1; $x >= $i; --$x) {
            if (!isset($candidates[$a[$x]])) {
                if ('' !== trim($a[$x])) {
                    $runs = [];
                }
                continue;
            }
            $row = $lengths = [];
            $right = $limitB;
            foreach ($anchors as $y => $token) {
                if ($a[$x] === $token) {
                    $score = 1 + ($next[$right] ?? 0);
                    $length = $lengths[$y] = 1 + ($runs[$right] ?? 0);
                    if ($score > $best || ($score === $best && ($length > $longest
                        || ($length === $longest && $x + $y < $bestA + $bestB)))) {
                        $best = $score;
                        $longest = $length;
                        $bestA = $x;
                        $bestB = $y;
                    }
                    $row[$y] = $score;
                } else {
                    $row[$y] = max($next[$y] ?? 0, $row[$right] ?? 0);
                }
                $right = $y;
            }
            $runs = $lengths;
            $next = $row;
        }

        // Include shared spaces and punctuation immediately before the chosen anchor.
        if ($best > 0) {
            while ($bestA > $i && $bestB > $j && $a[$bestA - 1] === $b[$bestB - 1]) {
                --$bestA;
                --$bestB;
            }
        }

        return [$bestA, $bestB];
    }

    /**
     * Look for the start of either unchanged passage on the other side. Require a run
     * of matching tokens to avoid anchoring on a lone common word or punctuation.
     *
     * @param list<string> $a
     * @param list<string> $b
     *
     * @return array{int, int}|null
     */
    private function longMatch(array $a, int $i, int $endA, array $b, int $j, int $endB, ?int $localGap, int $minimum): ?array
    {
        $noAnchor = null === $localGap;
        $gap = ($endB - $j) - ($endA - $i);
        $limit = max($endA - $i, $endB - $j);
        for ($offset = $noAnchor ? self::LOOKAHEAD : 1; $offset < $limit && $this->remainingSearch > 0; ++$offset) {
            --$this->remainingSearch;
            // If skipping tokens does not improve the length balance, require
            // at least as much unchanged text as we skip to justify the jump.
            $skip = !$noAnchor && abs($gap - $offset) >= $localGap ? $offset : 0;
            if ($j + $offset < $endB && $this->matchingRun($a, $i, $endA, $b, $j + $offset, $endB, $noAnchor, max($minimum, $skip))) {
                return [$i, $j + $offset];
            }
            $skip = !$noAnchor && abs($gap + $offset) >= $localGap ? $offset : 0;
            if ($i + $offset < $endA && $this->matchingRun($a, $i + $offset, $endA, $b, $j, $endB, $noAnchor, max($minimum, $skip))) {
                return [$i + $offset, $j];
            }
        }

        return null;
    }

    /**
     * @param list<string> $a
     * @param list<string> $b
     */
    private function matchingRun(array $a, int $i, int $endA, array $b, int $j, int $endB, bool $noAnchor, int $minimum): bool
    {
        if ($a[$i] !== $b[$j]) {
            return false;
        }
        if ($noAnchor && strlen($a[$i]) >= 32 && trim($a[$i]) !== $this->marker) {
            return true;
        }

        if ($i + $minimum > $endA || $j + $minimum > $endB) {
            return false;
        }
        for ($k = 1; $k < $minimum; ++$k) {
            if ($k >= 16 && --$this->remainingSearch < 0) {
                return false;
            }
            if ($a[$i + $k] !== $b[$j + $k]) {
                return false;
            }
        }

        return true;
    }

    /**
     * @param list<array{kind: string, text: string}> $parts
     *
     * @return list<array{kind: string, text: string}>
     */
    public static function reversed(array $parts): array
    {
        $result = [];
        foreach ($parts as $part) {
            if ('same' === $part['kind']) {
                $result[] = $part;
                continue;
            }
            $kind = 'removed' === $part['kind'] ? 'added' : 'removed';
            $last = array_key_last($result);
            // Put deletions first in each replacement, whichever direction we read it.
            if ('removed' === $kind && null !== $last && 'added' === $result[$last]['kind']) {
                $result[] = $result[$last];
                $result[$last] = ['kind' => $kind, 'text' => $part['text']];
            } else {
                $result[] = ['kind' => $kind, 'text' => $part['text']];
            }
        }

        return $result;
    }

    private function append(string $kind, string $text): void
    {
        if ('' === $text) {
            return;
        }
        $last = array_key_last($this->parts);
        if (null !== $last && $this->parts[$last]['kind'] === $kind) {
            $this->parts[$last]['text'] .= $text;
        } else {
            $this->parts[] = ['kind' => $kind, 'text' => $text];
        }
    }
}
