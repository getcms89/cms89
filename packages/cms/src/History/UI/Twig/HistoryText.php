<?php

declare(strict_types=1);

namespace Cms89\Cms\History\UI\Twig;

use Twig\Attribute\AsTwigFilter;

final class HistoryText
{
    /** Return plain text so both the changed content and its labels stay escaped. */
    #[AsTwigFilter('history_edit')]
    public function edit(string $text): string
    {
        $markers = [
            "\u{00a0}" => '[NBSP]', "\u{202f}" => '[NARROW-NBSP]', "\u{200b}" => '[ZWSP]',
            "\u{2060}" => '[WORD-JOINER]', "\u{feff}" => '[BOM]', "\u{00ad}" => '[SOFT-HYPHEN]',
        ];
        // Joiners and variation selectors within a visible grapheme must stay intact.
        if (preg_match('/^[\p{Z}\p{C}\p{M}]+$/uD', $text)) {
            $markers += ["\r\n" => "CRLF↵\n", "\r" => "CR↵\n", "\n" => "↵\n", "\t" => '⇥', ' ' => '·',
                "\u{200c}" => '[ZWNJ]', "\u{200d}" => '[ZWJ]'];

            return preg_replace_callback('/[\p{Cf}\p{Z}\p{M}]/u', static fn (array $match): string => sprintf('[U+%04X]', mb_ord($match[0])), strtr($text, $markers));
        }

        // Joiners inside emoji and shaping scripts are meaningful. Between Latin
        // letters or digits they can hide an edit without changing the displayed word.
        $visible = preg_replace_callback('/(?<=[\p{Latin}\p{N}])[\x{200c}\x{200d}]+(?=[\p{Latin}\p{N}])/u',
            static fn (array $match): string => strtr($match[0], ["\u{200c}" => '[ZWNJ]', "\u{200d}" => '[ZWJ]']), strtr($text, $markers));

        return preg_replace_callback('/[\p{Bidi_Control}\x{2061}-\x{2064}]/u', static fn (array $match): string => sprintf('[U+%04X]', mb_ord($match[0])), $visible);
    }

    /** @return array{string, string, string} */
    #[AsTwigFilter('history_context')]
    public function context(string $text, bool $first, bool $last): array
    {
        $start = $first ? 0 : 160;
        $end = $last ? 0 : 160;
        $length = grapheme_strlen($text);
        if ($length <= 600) {
            return [$text, '', ''];
        }

        return [
            grapheme_substr($text, 0, $start),
            grapheme_substr($text, $start, $length - $start - $end),
            grapheme_substr($text, $length - $end),
        ];
    }
}
