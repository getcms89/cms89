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

    private function __construct(private readonly ?string $marker)
    {
    }

    /** @return list<array{kind: string, text: string}> */
    public static function between(string $from, string $to, ?string $separator = null): array
    {
        $diff = new self(null === $separator ? null : trim($separator));
        if (str_starts_with($to, $from)) {
            $diff->append('same', $from);
            $diff->append('added', substr($to, strlen($from)));
        } elseif (str_starts_with($from, $to)) {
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
     * @param 'blocks'|'lines'|'words' $level
     * @param list<string>             $a
     * @param list<string>             $b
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
        while ($i < $endA && $j < $endB && count($this->parts) < self::MAX_PARTS - 10) {
            if ($a[$i] === $b[$j]) {
                $this->append('same', $a[$i++]);
                ++$j;
                continue;
            }

            // Find the closest shared paragraph or word within a bounded window.
            $next = [];
            $stopA = min($i + self::LOOKAHEAD, $endA);
            $stopB = min($j + self::LOOKAHEAD, $endB);
            for ($k = $j; $k < $stopB; ++$k) {
                // Empty paragraphs contain just the display marker.
                $anchor = trim($b[$k]);
                // A comma between list items is a poor match for an inserted word.
                // Keep punctuation in the output, but align on the surrounding words.
                if ('' !== $anchor && $anchor !== $this->marker && ('words' !== $level || !preg_match('/^\p{P}+$/u', $anchor))) {
                    $next[$b[$k]] ??= $k;
                }
            }
            for ($k = $i; $k < min($i + self::LOOKAHEAD, $endA); ++$k) {
                if (isset($next[$a[$k]]) && $k + $next[$a[$k]] < $stopA + $stopB) {
                    $stopA = $k;
                    $stopB = $next[$a[$k]];
                }
            }
            // A pasted passage may push the next common run beyond both local windows.
            // Advancing both cursors equally in that case would preserve the misalignment.
            if ($stopA === min($i + self::LOOKAHEAD, $endA) && $stopB === min($j + self::LOOKAHEAD, $endB)) {
                [$stopA, $stopB] = $this->longMatch($a, $i, $endA, $b, $j, $endB) ?? [$stopA, $stopB];
            }
            $left = implode('', array_slice($a, $i, $stopA - $i));
            $right = implode('', array_slice($b, $j, $stopB - $j));
            if ('blocks' === $level && '' !== $left && '' !== $right) {
                $this->compare(preg_split('/(?<=\n)/', $left), preg_split('/(?<=\n)/', $right), 'lines');
            } elseif ('lines' === $level && '' !== $left && '' !== $right) {
                // Long, unbroken text (including scripts without spaces) needs finer anchors.
                $unbroken = '/[\p{L}\p{M}\p{N}_]{65}/u';
                $pattern = preg_match($unbroken, $left) || preg_match($unbroken, $right)
                    ? '/\X/u' : '/[\p{L}\p{M}\p{N}_]+|\s+|./u';
                preg_match_all($pattern, $left, $wordsA);
                preg_match_all($pattern, $right, $wordsB);
                $this->compare($wordsA[0], $wordsB[0], 'words');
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
     * Look for the start of either unchanged passage on the other side. Require a run
     * of matching tokens to avoid anchoring on a lone common word or punctuation.
     *
     * @param list<string> $a
     * @param list<string> $b
     *
     * @return array{int, int}|null
     */
    private function longMatch(array $a, int $i, int $endA, array $b, int $j, int $endB): ?array
    {
        $limit = max($endA - $i, $endB - $j);
        for ($offset = self::LOOKAHEAD; $offset < $limit && $this->remainingSearch > 0; ++$offset) {
            --$this->remainingSearch;
            if ($j + $offset < $endB && $this->matchingRun($a, $i, $endA, $b, $j + $offset, $endB)) {
                return [$i, $j + $offset];
            }
            if ($i + $offset < $endA && $this->matchingRun($a, $i + $offset, $endA, $b, $j, $endB)) {
                return [$i + $offset, $j];
            }
        }

        return null;
    }

    /**
     * @param list<string> $a
     * @param list<string> $b
     */
    private function matchingRun(array $a, int $i, int $endA, array $b, int $j, int $endB): bool
    {
        if ($a[$i] !== $b[$j]) {
            return false;
        }
        if (strlen($a[$i]) >= 32 && trim($a[$i]) !== $this->marker) {
            return true;
        }

        return $i + 4 <= $endA && $j + 4 <= $endB
            && $a[$i + 1] === $b[$j + 1] && $a[$i + 2] === $b[$j + 2] && $a[$i + 3] === $b[$j + 3];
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
