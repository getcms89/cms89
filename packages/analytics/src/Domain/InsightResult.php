<?php

declare(strict_types=1);

namespace Cms89\Analytics\Domain;

final readonly class InsightResult
{
    /** @param array<array-key, Insight> $insights */
    public function __construct(public array $insights)
    {
        if (!array_is_list($insights) || count($insights) > 4) {
            throw new \UnexpectedValueException('Invalid insight list.');
        }
    }
}
