<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Infrastructure\Persistence;

use Cms89\Cms\Identity\Application\UserConflict;
use Cms89\Cms\Identity\Domain\AccountToken;
use Cms89\Cms\Identity\Domain\AccountTokenRepository;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;

#[AsAlias(AccountTokenRepository::class)]
final readonly class DoctrineAccountTokenRepository implements AccountTokenRepository
{
    public function __construct(private EntityManagerInterface $em, private ?EventDispatcherInterface $events = null)
    {
    }

    public function issue(AccountToken $token, ?callable $deliver = null): bool
    {
        $db = $this->em->getConnection();
        $this->em->persist($token);
        $this->em->flush();

        // Keep the previous link usable until the mailer accepts its replacement.
        $sent = false;
        try {
            $sent = null === $deliver || $deliver();
        } finally {
            if (!$sent) {
                $db->delete('identity_account_tokens', ['id' => $token->id]);
            }
        }
        if ($sent) {
            // A setup link supersedes verification only up to the revision it was issued for.
            $db->executeStatement('DELETE FROM identity_account_tokens WHERE user_id = ? AND user_version <= ? AND id <> ? AND purpose IN (?, ?)', [
                $token->userId, $token->userVersion, $token->id, $token->purpose, 'reset' === $token->purpose ? 'verify' : $token->purpose,
            ]);
        }

        return $sent;
    }

    public function consume(string $id, string $hash, string $purpose, \DateTimeImmutable $now, callable $apply): bool
    {
        try {
            return $this->em->getConnection()->transactional(function () use ($id, $hash, $purpose, $now, $apply): bool {
                $connection = $this->em->getConnection();
                $row = $connection->fetchAssociative('SELECT * FROM identity_account_tokens WHERE id = ? AND token_hash = ? AND purpose = ? AND used_at IS NULL AND expires_at > ?', [$id, $hash, $purpose, $now->format('Y-m-d H:i:s')]);
                if (false === $row) {
                    return false;
                }
                $user = $this->em->find(User::class, $row['user_id']);
                if (null === $user) {
                    return false;
                }
                $this->em->refresh($user);
                if (!$user->isActive() || $user->getEmail() !== $row['email'] || $user->getVersion() !== (int) $row['user_version']) {
                    return false;
                }
                $claimed = $connection->executeStatement('UPDATE identity_account_tokens SET used_at = ? WHERE id = ? AND token_hash = ? AND purpose = ? AND used_at IS NULL AND expires_at > ?', [$now->format('Y-m-d H:i:s'), $id, $hash, $purpose, $now->format('Y-m-d H:i:s')]);
                if (1 !== $claimed) {
                    return false;
                }
                $original = $this->em->getUnitOfWork()->getOriginalEntityData($user);
                $apply($user);
                $this->em->flush();
                UserLifecycleEvents::dispatch($this->events, $user, $original);

                return true;
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw match (true) {
                $error instanceof UniqueConstraintViolationException && 'email' === $purpose => new UserFacingError('This email address is unavailable.'),
                $error instanceof OptimisticLockException => new UserConflict(),
                default => $error,
            };
        }
    }
}
