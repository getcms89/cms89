<?php

declare(strict_types=1);

namespace Cms89\Cms\Editor\UI\Http;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class MediaUploadPayload
{
    public function __construct(
        #[Assert\Regex('/^[a-f0-9]{32}$/D')]
        public ?string $folderId = null,
        #[Assert\Regex('/^[a-f0-9]{32}$/D')]
        public ?string $uploadKey = null,
        #[Assert\Choice(choices: ['0', '1'])]
        public ?string $checkDuplicate = null,
    ) {
    }
}
