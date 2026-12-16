<?php

declare(strict_types=1);

namespace Cms89\Analytics\Domain;

final readonly class Insight
{
    public function __construct(
        public int $evidence,
        public string $suggestion,
    ) {
        if ('' === trim($suggestion) || mb_strlen($suggestion) > 400 || preg_match('/[\p{N}%<>\p{Cc}]/u', $suggestion)) {
            throw new \UnexpectedValueException('Invalid suggestion.');
        }
    }
}
