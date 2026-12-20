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

    public function issue(AccountToken $token): void
    {
        $this->em->getConnection()->transactional(function () use ($token): void {
            $db = $this->em->getConnection();
            $db->delete('identity_account_tokens', ['user_id' => $token->userId, 'purpose' => $token->purpose]);
            if ('reset' === $token->purpose) {
                // A setup link replaces the original one-click activation.
                $db->delete('identity_account_tokens', ['user_id' => $token->userId, 'purpose' => 'verify']);
            }
            $this->em->persist($token);
            $this->em->flush();
        });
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
