<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\UI\Twig;

use Cms89\Cms\Blog\Application\PostViews;
use Cms89\Cms\Blog\Application\SeriesQueries;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\String\Slugger\SluggerInterface;
use Twig\Attribute\AsTwigFunction;

final readonly class PostReading
{
    public function __construct(
        private SeriesQueries $series,
        private SluggerInterface $slugger,
        private UrlGeneratorInterface $urls,
        private DocumentFormat $documents,
    ) {
    }

    #[AsTwigFunction('post_reading')]
    public function present(array $document, array $options = [], ?string $postId = null, ?string $plainText = null): array
    {
        $minutes = PostViews::readingMinutes($plainText ?? $this->documents->plainText($document));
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
        $walk = function (array &$node) use (&$walk, &$outline, &$used, $text): void {
            if (($node['type'] ?? '') === 'heading') {
                $title = trim($text($node));
                if ('' !== $title) {
                    $base = $this->slugger->slug($title)->lower()->toString() ?: 'section';
                    $anchor = 'section-'.$base;
                    $count = 1;
                    while (isset($used[$anchor])) {
                        $anchor = 'section-'.$base.'-'.++$count;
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
        $series = null;
        if (is_string($options['seriesId'] ?? null)) {
            $series = $this->series->navigation($options['seriesId'], $postId);
        }
        if (null !== $series) {
            $series['url'] = $this->urls->generate('blog_series', ['slug' => $series['slug']]);
            foreach (['previous', 'next'] as $direction) {
                if (null !== $series[$direction]) {
                    $series[$direction]['url'] = $this->urls->generate('blog_post', ['slug' => $series[$direction]['slug']]);
                }
            }
        }

        return [
            'document' => $document,
            'outline' => ($options['showToc'] ?? false) && count($outline) > 1 ? $outline : [],
            'series' => $series,
            'readingMinutes' => $minutes,
        ];
    }
}
