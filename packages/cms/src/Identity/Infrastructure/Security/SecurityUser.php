<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Infrastructure\Security;

use Cms89\Cms\Identity\Domain\User;
use Symfony\Component\Security\Core\User\EquatableInterface;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

final readonly class SecurityUser implements UserInterface, PasswordAuthenticatedUserInterface, EquatableInterface
{
    private User $user;

    public function __construct(User $user)
    {
        // Refreshing a managed entity later in the request must not refresh the authenticated session.
        $this->user = clone $user;
    }

    public function getDisplayName(): string
    {
        return $this->user->getDisplayName();
    }

    public function getUsername(): string
    {
        return $this->user->getUsername();
    }

    public function getId(): string
    {
        return $this->user->getId();
    }

    public function getVersion(): int
    {
        return $this->user->getVersion();
    }

    public function isEqualTo(UserInterface $user): bool
    {
        return $user instanceof self
            && $this->getId() === $user->getId()
            && $this->user->getVersion() === $user->user->getVersion()
            && $this->user->isActive() && $user->user->isActive()
            && $this->user->isEmailVerified() && $user->user->isEmailVerified()
            && $this->getUserIdentifier() === $user->getUserIdentifier()
            && $this->getRoles() === $user->getRoles()
            && hash_equals($this->getPassword(), $user->getPassword());
    }

    public function getUserIdentifier(): string
    {
        return $this->user->getEmail();
    }

    public function getRoles(): array
    {
        return $this->user->getRoles();
    }

    public function getPassword(): string
    {
        return $this->user->getPasswordHash();
    }
}
