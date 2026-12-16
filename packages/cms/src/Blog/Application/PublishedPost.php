<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Application;

final readonly class PublishedPost
{
    public function __construct(
        public string $id,
        public string $title,
        public string $slug,
        public array $document,
        public string $excerpt,
        public \DateTimeImmutable $publishedAt,
        public bool $showTitle = true,
        public bool $showDate = true,
        public ?array $featuredImage = null,
        public array $taxonomyIds = [],
        public array $seo = [],
        public array $reading = [],
        /** The excerpt the writer wrote, or '' when $excerpt was taken from the text. */
        public string $summary = '',
        public string $plainText = '',
        public ?\DateTimeImmutable $modifiedAt = null,
    ) {
    }
}
