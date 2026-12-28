<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\UI\Twig;

use Cms89\Cms\Blog\Application\PostViews;
use Cms89\Cms\Blog\Application\SeriesQueries;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Contracts\DocumentOutline;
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
        [$document, $outline, $inline] = (new DocumentOutline($this->slugger->slug(...)))->prepare($document);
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
            'outline' => !$inline && ($options['showToc'] ?? false) && count($outline) > 1 ? $outline : [],
            'series' => $series,
            'readingMinutes' => $minutes,
        ];
    }
}
