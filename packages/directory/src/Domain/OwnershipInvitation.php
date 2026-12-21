<?php

declare(strict_types=1);

namespace Cms89\Directory\Domain;

class OwnershipInvitation
{
    private string $email;

    private string $tokenHash;

    private \DateTimeImmutable $expiresAt;

    public function __construct(
        public readonly Entry $entry,
        string $email,
        #[\SensitiveParameter] string $token,
        \DateTimeImmutable $expiresAt,
    ) {
        $this->renew($email, $token, $expiresAt);
    }

    public function renew(string $email, #[\SensitiveParameter] string $token, \DateTimeImmutable $expiresAt): void
    {
        $this->email = strtolower(trim($email));
        $this->tokenHash = hash('sha256', $token);
        $this->expiresAt = $expiresAt;
    }

    public function restoreDelivery(self $previous): void
    {
        if ($previous->entry !== $this->entry || $previous->email !== $this->email) {
            throw new \LogicException('Cannot restore an invitation for another recipient.');
        }
        $this->tokenHash = $previous->tokenHash;
        $this->expiresAt = $previous->expiresAt;
    }

    public function email(): string
    {
        return $this->email;
    }

    public function matches(#[\SensitiveParameter] string $token, \DateTimeImmutable $now): bool
    {
        return $this->expiresAt > $now && hash_equals($this->tokenHash, hash('sha256', $token));
    }
}
