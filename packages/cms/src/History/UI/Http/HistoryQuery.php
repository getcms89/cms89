<?php

declare(strict_types=1);

namespace Cms89\Cms\History\UI\Http;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class HistoryQuery
{
    public function __construct(
        #[Assert\Regex('/^[a-f0-9]{32}$/D')] public ?string $revision = null,
        #[Assert\Regex('/^[a-f0-9]{32}$/D')] public ?string $compare = null,
        #[Assert\Choice(choices: ['changes', 'preview'])] public string $view = 'changes',
    ) {
    }
}
