<?php

declare(strict_types=1);

namespace Cms89\Cms\Publishing\UI\Http;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class PublishingPayload
{
    public function __construct(
        #[Assert\Choice(choices: ['schedule', 'cancel', 'share', 'revoke'])] public string $action,
        #[Assert\Positive] public int $version,
        #[Assert\Length(max: 64)] public string $timezone = '',
        #[Assert\Length(max: 40)] public string $at = '',
        #[Assert\Range(min: 1, max: 30)] public int $days = 7,
        #[Assert\Length(max: 32)] public ?string $previewId = null,
        #[Assert\Length(max: 64)] public ?string $scheduleRevision = null,
    ) {
    }
}
