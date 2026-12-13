<?php

declare(strict_types=1);

namespace Cms89\Cms\Editor\UI\Http;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class MediaQuery
{
    public function __construct(
        #[Assert\Regex('/^(?:[a-f0-9]{32}|unfiled)$/D')]
        public ?string $folderId = null,
        #[Assert\Length(max: 200)]
        public string $search = '',
        #[Assert\Range(min: 0, max: 100000)]
        public int $offset = 0,
        #[Assert\Range(min: 1, max: 60)]
        public int $limit = 24,
        #[Assert\Regex('/^[a-z][a-z0-9_-]{0,31}$/D')]
        public ?string $contentType = null,
        #[Assert\Regex('/^[a-zA-Z0-9_-]{1,128}$/D')]
        public ?string $contentId = null,
        #[Assert\Choice(choices: ['image', 'document', 'video'])]
        public ?string $kind = null,
        #[Assert\Choice(choices: ['newest', 'oldest', 'name', 'size'])]
        public string $sort = 'newest',
        #[Assert\Choice(choices: ['all', 'unused', 'live', 'history'])]
        public string $usage = 'all',
        #[Assert\Choice(choices: ['active', 'archived', 'all'])]
        public string $status = 'active',
        #[Assert\Regex('/\A[a-f0-9]{64}\.(?:jpg|png|webp|pdf|vid)\z/')]
        public ?string $focus = null,
        #[Assert\Choice(choices: ['1'])]
        public ?string $summary = null,
    ) {
    }
}
