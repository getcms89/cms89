<?php

declare(strict_types=1);

namespace Cms89\Cms\Editor\UI\Http;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class PublicationPayload
{
    public function __construct(
        #[Assert\Positive] public int $version,
        #[Assert\Length(max: 64)] public ?string $scheduleRevision = null,
        public bool $minor = false,
    ) {
    }
}
