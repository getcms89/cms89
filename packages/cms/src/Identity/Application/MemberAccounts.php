<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Application;

use Cms89\Cms\Identity\Contracts\InvitedAccountRegistration;
use Cms89\Cms\Identity\Domain\AccountToken;
use Cms89\Cms\Identity\Domain\AccountTokenRepository;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\Lock\LockFactory;

#[AsAlias(InvitedAccountRegistration::class)]
final readonly class MemberAccounts implements InvitedAccountRegistration
{
    public function __construct(
        private UserRepository $users,
        private PasswordHasher $hasher,
        private PasswordVerifier $passwords,
        private RegistrationSettings $settings,
        private AccountTokenRepository $tokens,
        private AccountMessages $messages,
        private LockFactory $locks,
    ) {
    }

    public function register(
        string $email,
        string $name,
        #[\SensitiveParameter] string $password,
        ?string $returnPath = null,
        ?string $username = null,
    ): void {
        if (!$this->settings->isOpen()) {
            throw new UserFacingError('Public registration is not enabled.');
        }
        $this->registerMember($email, $name, $password, $returnPath, $username, false);
    }

    public function registerInvited(
        string $email,
        string $name,
        #[\SensitiveParameter] string $password,
        string $returnPath,
        string $username,
    ): void {
        $this->registerMember($email, $name, $password, $returnPath, $username, true);
    }

    private function registerMember(
        string $email,
        string $name,
        #[\SensitiveParameter] string $password,
        ?string $returnPath,
        ?string $username,
        bool $invited,
    ): void {
        PasswordRules::validate($password);
        $user = new User($email, $this->hasher->hash($password), 'user', $name, false, $username);
        $lock = $this->locks->createLock('member-register-'.hash('sha256', $user->getEmail()), 30);
        if (!$lock->acquire()) {
            throw new UserFacingError('Please try again in a moment.');
        }
        try {
            $existing = $this->users->findByEmail($email);
            if (null === $existing) {
                if (null !== $this->users->findByUsername($user->getUsername())) {
                    throw new UserFacingError('This username is already taken.');
                }
                $this->users->save($user);
            } elseif ($existing->isActive() && !$existing->isEmailVerified()) {
                if (!$invited) {
                    $this->sendPasswordLink($existing, $returnPath);

                    return;
                }
                if ('user' !== $existing->getRole()) {
                    throw new UserFacingError('Complete the setup of the existing account before accepting the invitation.');
                }
                $taken = $this->users->findByUsername($user->getUsername());
                if (null !== $taken && $taken->getId() !== $existing->getId()) {
                    throw new UserFacingError('This username is already taken.');
                }
                $existing->setUsername($user->getUsername());
                $existing->setDisplayName($user->getDisplayName());
                $existing->changePassword($user->getPasswordHash());
                $this->users->save($existing);
                $user = $existing;
            } else {
                if ($invited && !$existing->isActive()) {
                    throw new UserFacingError('This account is disabled. Contact the site administrator to reactivate it before accepting the invitation.');
                }
                if ($invited) {
                    throw new UserFacingError('Sign in with the invited address to accept the invitation.');
                }

                return;
            }
            if (!$this->sendVerification($user, $returnPath) && $invited) {
                // The caller rolls back pending credentials along with this invitation claim.
                throw new UserFacingError('We could not send the verification email. Try again later.');
            }
        } finally {
            $lock->release();
        }
    }

    public function requestVerification(string $email, ?string $returnPath = null): void
    {
        $user = $this->users->findByEmail($email);
        if (null !== $user && $user->isActive() && !$user->isEmailVerified()) {
            // Only the mailbox owner can choose the password for a pending signup.
            $this->sendPasswordLink($user, $returnPath);
        }
    }

    public function verify(string $token): void
    {
        [$id, $hash] = $this->parse($token);
        if (!$this->tokens->consume($id, $hash, 'verify', new \DateTimeImmutable(), static fn (User $user) => $user->verifyEmail())) {
            throw new UserFacingError('This verification link is invalid or expired. Request a new one.');
        }
    }

    public function requestPasswordReset(string $email): void
    {
        $user = $this->users->findByEmail($email);
        if (null === $user || !$user->isActive() || !$user->isEmailVerified()) {
            return;
        }
        $this->sendPasswordLink($user);
    }

    private function sendPasswordLink(User $user, ?string $returnPath = null): void
    {
        $this->sendToken($user, 'reset', '+1 hour', fn (string $token) => $this->messages->passwordReset(
            $user->getEmail(), $user->getDisplayName(), $token, !$user->isEmailVerified(), $returnPath,
        ));
    }

    public function resetPassword(string $token, #[\SensitiveParameter] string $password): void
    {
        PasswordRules::validate($password);
        [$id, $hash] = $this->parse($token);
        $newHash = $this->hasher->hash($password);
        if (!$this->tokens->consume($id, $hash, 'reset', new \DateTimeImmutable(), static function (User $user) use ($newHash): void {
            $user->changePassword($newHash);
            $user->verifyEmail();
        })) {
            throw new UserFacingError('This password reset link is invalid or expired. Request a new one.');
        }
    }

    public function profile(string $id): UserView
    {
        $user = $this->users->find($id) ?? throw new UserNotFound();

        return new UserView($user->getId(), $user->getEmail(), $user->getRole(), $user->isActive(), $user->getVersion(), $user->getDisplayName(), $user->isEmailVerified(), $user->getUsername());
    }

    public function updateProfile(
        string $id,
        string $name,
        int $version,
        #[\SensitiveParameter] ?string $password,
        #[\SensitiveParameter] string $currentPassword,
        ?string $username = null,
    ): void {
        $user = $this->users->find($id) ?? throw new UserNotFound();
        $this->users->refresh($user);
        if (!$user->isActive() || !$user->isEmailVerified() || $user->getVersion() !== $version) {
            throw new UserConflict();
        }
        if (null !== $password) {
            PasswordRules::validate($password);
            if (!$this->passwords->verify($user->getPasswordHash(), $currentPassword)) {
                throw new UserFacingError('The current password is incorrect.');
            }
        }
        // A rejected profile must not leave pending changes for an unrelated flush.
        $proposed = clone $user;
        if (null !== $username) {
            $proposed->setUsername($username);
        }
        $proposed->setDisplayName($name);
        if (null !== $password) {
            $proposed->changePassword($this->hasher->hash($password));
        }
        if (null !== $username) {
            $existing = $this->users->findByUsername($proposed->getUsername());
            if (null !== $existing && $existing->getId() !== $user->getId()) {
                throw new UserFacingError('This username is already taken.');
            }
        }
        $user->setUsername($proposed->getUsername());
        $user->setDisplayName($proposed->getDisplayName());
        $user->changePassword($proposed->getPasswordHash());
        $this->users->save($user);
    }

    /** @return array{token: string, email: string, expires: int} */
    public function requestEmailChange(string $id, string $email, int $version, #[\SensitiveParameter] string $password): array
    {
        $lock = $this->locks->createLock('member-email-change-'.$id, 180);
        if (!$lock->acquire()) {
            throw new UserConflict();
        }
        try {
            $user = $this->users->find($id) ?? throw new UserNotFound();
            $this->users->refresh($user);
            if (!$user->isActive() || !$user->isEmailVerified() || $user->getVersion() !== $version) {
                throw new UserConflict();
            }
            if (!$this->passwords->verify($user->getPasswordHash(), $password)) {
                throw new UserFacingError('The current password is incorrect.');
            }
            $proposed = clone $user;
            $proposed->revise($email, $user->getRole(), true);
            $email = $proposed->getEmail();
            if (null !== $this->users->findByEmail($email)) {
                throw new UserFacingError('This email address is unavailable.');
            }

            $token = bin2hex(random_bytes(16));
            $current = bin2hex(random_bytes(5));
            $next = bin2hex(random_bytes(5));
            $hash = $this->emailProof($id, $email, $current, $next);
            $expires = new \DateTimeImmutable('+15 minutes');
            $this->tokens->issue(new AccountToken($token, $hash, $user, 'email', $expires), function () use ($user, $current, $email, $next): bool {
                $this->messages->emailChange($user->getEmail(), $current, true);
                $this->messages->emailChange($email, $next, false);

                return true;
            });

            return ['token' => $token, 'email' => $email, 'expires' => $expires->getTimestamp()];
        } finally {
            $lock->release();
        }
    }

    public function confirmEmailChange(string $id, string $token, string $email, #[\SensitiveParameter] string $current, #[\SensitiveParameter] string $next): void
    {
        $email = strtolower(trim($email));
        $hash = $this->emailProof($id, $email, $current, $next);
        $changed = $this->tokens->consume($token, $hash, 'email', new \DateTimeImmutable(), function (User $user) use ($email): void {
            if (null !== $this->users->findByEmail($email)) {
                throw new UserFacingError('This email address is unavailable.');
            }
            $user->revise($email, $user->getRole(), true);
        });
        if (!$changed) {
            throw new UserFacingError('The codes are incorrect or expired. Check both codes or request new ones.');
        }
    }

    private function emailProof(string $id, string $email, string $current, string $next): string
    {
        // Bind both inboxes and the signed-in user to the same single-use token.
        return hash('sha256', implode("\0", [$id, $email, strtolower($current), strtolower($next)]));
    }

    private function sendVerification(User $user, ?string $returnPath): bool
    {
        return $this->sendToken($user, 'verify', '+24 hours', fn (string $token) => $this->messages->verification(
            $user->getEmail(), $user->getDisplayName(), $token, $returnPath,
        ));
    }

    /** @param callable(string): bool $deliver */
    private function sendToken(User $user, string $purpose, string $interval, callable $deliver): bool
    {
        $id = bin2hex(random_bytes(16));
        $secret = bin2hex(random_bytes(32));
        $token = new AccountToken($id, hash('sha256', $secret), $user, $purpose, new \DateTimeImmutable($interval));
        $lock = $this->locks->createLock('member-token-'.$user->getId(), 180);
        if (!$lock->acquire()) {
            return false;
        }
        try {
            // A stale request must not replace a link issued for a newer account revision.
            $this->users->refresh($user);
            if ($user->getVersion() !== $token->userVersion) {
                return false;
            }

            return $this->tokens->issue($token, fn () => $deliver($id.'.'.$secret));
        } finally {
            $lock->release();
        }
    }

    /** @return array{string, string} */
    private function parse(string $token): array
    {
        if (!preg_match('/^([a-f0-9]{32})\.([a-f0-9]{64})$/D', $token, $matches)) {
            throw new UserFacingError('This account link is invalid or expired. Request a new one.');
        }

        return [$matches[1], hash('sha256', $matches[2])];
    }
}
