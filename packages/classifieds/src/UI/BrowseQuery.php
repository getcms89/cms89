<?php

declare(strict_types=1);

namespace Cms89\Classifieds\UI;

use Cms89\Classifieds\Domain\Topic;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class BrowseQuery
{
    public function __construct(
        #[Assert\Length(max: 100)]
        public string $classifiedsSearch = '',
        #[Assert\Range(min: 1, max: 10000)]
        public int $classifiedsPage = 1,
        #[Assert\Choice(choices: ['', 'today', 'week', 'month'])]
        public string $classifiedsPeriod = '',
        #[Assert\Choice(choices: ['', 'newest', 'oldest'])]
        public string $classifiedsSort = '',
        #[Assert\Length(max: 80)]
        #[Assert\Regex('/\A'.Topic::SLUG.'\z/')]
        public string $classifiedsSubject = '',
    ) {
    }

    public function since(\DateTimeImmutable $now, string $timezone): ?\DateTimeImmutable
    {
        $today = $now->setTimezone(new \DateTimeZone($timezone));
        $start = match ($this->classifiedsPeriod) {
            'today' => $today,
            'week' => $today->modify('-6 days'),
            'month' => $today->modify('-29 days'),
            default => null,
        };

        return $start?->setTime(0, 0)->setTimezone($now->getTimezone());
    }

    /** @param list<string> $omit */
    public function parameters(int $page, array $omit = []): array
    {
        return array_diff_key(array_filter([
            'classifiedsSearch' => trim($this->classifiedsSearch),
            'classifiedsSubject' => $this->classifiedsSubject,
            'classifiedsPage' => $page > 1 ? $page : null,
            'classifiedsPeriod' => $this->classifiedsPeriod,
            'classifiedsSort' => 'oldest' === $this->classifiedsSort ? 'oldest' : null,
        ], static fn (string|int|null $value): bool => null !== $value && '' !== $value), array_fill_keys($omit, true));
    }
}
