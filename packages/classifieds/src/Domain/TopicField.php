<?php

declare(strict_types=1);

namespace Cms89\Classifieds\Domain;

use Cms89\Cms\Shared\Error\UserFacingError;

final readonly class TopicField
{
    public const array TYPES = ['text', 'long_text', 'integer', 'decimal', 'choice'];
    public const int OPTION_LIMIT = 25;
    public const int LABEL_LIMIT = 80;

    /** @param list<string> $choices */
    public function __construct(
        public string $key,
        public string $label,
        public string $type,
        public bool $required,
        public array $choices = [],
    ) {
        if (!preg_match('/\A[a-z][a-z0-9_]{0,31}\z/', $key) || '' === trim($label) || mb_strlen($label) > self::LABEL_LIMIT
            || !in_array($type, self::TYPES, true) || !self::validChoices($type, $choices)) {
            throw new UserFacingError('Invalid topic field definition.');
        }
    }

    /** @param list<string> $choices */
    public static function validChoices(string $type, array $choices): bool
    {
        if ('choice' !== $type) {
            return [] === $choices;
        }

        return [] !== $choices && count($choices) <= self::OPTION_LIMIT && count(array_unique($choices)) === count($choices);
    }

    /** @return array{label: string, type: string, required: bool, choices: list<string>} */
    public function definition(): array
    {
        return ['label' => $this->label, 'type' => $this->type, 'required' => $this->required, 'choices' => $this->choices];
    }

    public function pattern(): ?string
    {
        return match ($this->type) {
            'integer' => '/\A-?[0-9]{1,12}\z/',
            'decimal' => '/\A-?[0-9]{1,12}(?:[.,][0-9]{1,4})?\z/',
            default => null,
        };
    }

    public function maxLength(): int
    {
        return 'long_text' === $this->type ? 1000 : 240;
    }

    public function normalize(?string $value, ?string $previous = null): ?string
    {
        $value = trim($value ?? '');
        if ('' === $value && !$this->required) {
            return null;
        }
        $pattern = $this->pattern();
        if ('' === $value || mb_strlen($value) > $this->maxLength()
            || (null !== $pattern && !preg_match($pattern, $value))
            || ('choice' === $this->type && $value !== $previous && !in_array($value, $this->choices, true))) {
            throw new UserFacingError('Invalid value for '.$this->label.'.');
        }

        return 'decimal' === $this->type ? str_replace(',', '.', $value) : $value;
    }
}
