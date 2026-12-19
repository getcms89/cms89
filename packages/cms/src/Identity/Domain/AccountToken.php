<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Domain;

use Cms89\Cms\Shared\Error\UserFacingError;

final readonly class AccountToken
{
    public string $id;
    public string $tokenHash;
    public string $userId;
    public string $email;
    public int $userVersion;
    public string $purpose;
    public \DateTimeImmutable $expiresAt;
    public ?\DateTimeImmutable $usedAt;

    public function __construct(string $id, string $hash, User $user, string $purpose, \DateTimeImmutable $expiresAt)
    {
        if (!preg_match('/^[a-f0-9]{32}$/D', $id) || !preg_match('/^[a-f0-9]{64}$/D', $hash) || !in_array($purpose, ['verify', 'reset', 'email'], true)) {
            throw new UserFacingError('Invalid account token.');
        }
        $this->id = $id;
        $this->tokenHash = $hash;
        $this->userId = $user->getId();
        $this->email = $user->getEmail();
        $this->userVersion = $user->getVersion();
        $this->purpose = $purpose;
        $this->expiresAt = $expiresAt;
        $this->usedAt = null;
    }
}
