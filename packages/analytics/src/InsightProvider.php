<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Analytics\Domain\InsightResult;

interface InsightProvider
{
    public function suggest(string $provider, string $model, #[\SensitiveParameter] string $key, #[\SensitiveParameter] string $text): InsightResult;
}
