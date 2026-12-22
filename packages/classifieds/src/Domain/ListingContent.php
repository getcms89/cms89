<?php

declare(strict_types=1);

namespace Cms89\Classifieds\Domain;

use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class ListingContent
{
    public const array ITEM_CONDITIONS = ['new', 'like_new', 'good', 'repair'];
    public const array HELP_DIRECTIONS = ['offer', 'request'];
    public const array RENTAL_PERIODS = ['day', 'week', 'month'];
    private const string AMOUNT = '/\A[0-9]{1,6}(?:[.,][0-9]{1,2})?\z/';

    /** @param array<string, string|null> $topicValues */
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Length(max: 120)]
        public string $title = '',
        #[Assert\NotBlank]
        #[Assert\Length(max: 3000)]
        public string $description = '',
        #[Assert\NotBlank]
        #[Assert\Length(max: 60)]
        public string $author = '',
        #[Assert\NotBlank(groups: ['Sale'])]
        #[Assert\Regex(pattern: self::AMOUNT)]
        public ?string $price = null,
        #[Assert\NotBlank(groups: ['ItemCondition'])]
        #[Assert\Choice(choices: self::ITEM_CONDITIONS)]
        public ?string $itemCondition = null,
        #[Assert\NotBlank(groups: ['Donation'])]
        #[Assert\Length(max: 240)]
        public ?string $pickup = null,
        #[Assert\Regex(pattern: self::AMOUNT)]
        public ?string $maxBudget = null,
        #[Assert\NotBlank(groups: ['Help'])]
        #[Assert\Choice(choices: self::HELP_DIRECTIONS)]
        public ?string $helpDirection = null,
        #[Assert\Length(max: 120)]
        public ?string $availability = null,
        public array $topicValues = [],
        #[Assert\Choice(choices: self::RENTAL_PERIODS)]
        public ?string $rentalPeriod = null,
    ) {
    }

    public static function cents(?string $amount): ?int
    {
        if (null === $amount) {
            return null;
        }
        if (!preg_match(self::AMOUNT, $amount)) {
            throw new UserFacingError('Enter an amount with at most two decimal places.');
        }
        [$units, $fraction] = array_pad(explode('.', str_replace(',', '.', $amount), 2), 2, '');

        return 100 * (int) $units + (int) str_pad($fraction, 2, '0');
    }

    public static function decimal(?int $cents): ?string
    {
        return null === $cents ? null : sprintf('%d.%02d', intdiv($cents, 100), $cents % 100);
    }
}
