<?php

declare(strict_types=1);

namespace Cms89\Cms\Search\UI\Twig;

use Cms89\Cms\Search\Contracts\SearchText;
use Twig\Attribute\AsTwigFilter;

final class SearchHighlights
{
    /** @return list<array{text: string, matched: bool}> Plain text for Twig to escape. */
    #[AsTwigFilter('search_parts')]
    public function parts(string $text, string $query): array
    {
        $folded = SearchText::fold($text);
        $needle = SearchText::fold($query);
        $match = '' === $needle ? false : strpos($folded, $needle);
        if (false === $match) {
            return [['text' => $text, 'matched' => false]];
        }

        // Walk visible characters, counting bytes in the folded string. This
        // keeps ß, decomposed accents and repeated spaces intact in the result.
        preg_match_all('/\s+|\X/u', $text, $clusters);
        $parts = [];
        $offset = 0;
        $index = -1;
        foreach ($clusters[0] as $cluster) {
            $offset += strlen(SearchText::fold($cluster));
            $matched = false !== $match && $offset > $match;
            if ($index < 0 || $parts[$index]['matched'] !== $matched) {
                $parts[++$index] = ['text' => '', 'matched' => $matched];
            }
            $parts[$index]['text'] .= $cluster;
            while (false !== $match && $offset >= $match + strlen($needle)) {
                $match = strpos($folded, $needle, $match + strlen($needle));
            }
        }

        return $parts;
    }
}
