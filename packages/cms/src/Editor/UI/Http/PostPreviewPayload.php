<?php

declare(strict_types=1);

namespace Cms89\Cms\Editor\UI\Http;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class PostPreviewPayload
{
    public function __construct(
        #[Assert\Length(max: 200)] public string $title,
        public array $document,
        public bool $showTitle = true,
        public bool $showDate = true,
        #[Assert\Length(max: 500)] public string $excerpt = '',
        public ?array $featuredImage = null,
        public ?array $seo = null,
        #[Assert\Count(max: 50)]
        #[Assert\All([new Assert\Type('string'), new Assert\Regex('/^[a-f0-9]{32}$/D')])]
        public array $taxonomyIds = [],
        public ?array $reading = null,
        #[Assert\Regex('/^[a-f0-9]{32}$/D')] public ?string $postId = null,
        #[Assert\Length(max: 160)] public ?string $slug = null,
        public bool $minor = false,
    ) {
    }
}
