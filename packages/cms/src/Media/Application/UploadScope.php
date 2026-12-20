<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Application;

use Cms89\Cms\Media\Contracts\UploadTransaction;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\SharedLockInterface;

#[AsAlias(UploadTransaction::class)]
final class UploadScope implements UploadTransaction
{
    /** @var list<SharedLockInterface>|null */
    private ?array $locks = null;

    /** @var list<\Closure(): void> */
    private array $rollback = [];

    public function __construct(private readonly LockFactory $factory)
    {
    }

    public function run(callable $transaction): mixed
    {
        if (null !== $this->locks) {
            return $transaction();
        }

        $this->locks = [];
        try {
            // Protect existing selections as well as uploads, before the transaction takes its snapshot.
            foreach (['cms89.content-backup', SiteGalleryLibrary::MEMBERSHIP_LOCK] as $resource) {
                $lock = $this->factory->createLock($resource, 1800);
                if (!$lock->acquireRead()) {
                    throw new UserFacingError('A backup or media change is in progress. Try again shortly.');
                }
                $this->locks[] = $lock;
            }

            return $transaction();
        } catch (\Throwable $error) {
            foreach ($this->rollback as $cleanup) {
                $cleanup();
            }
            throw $error;
        } finally {
            $locks = $this->locks;
            $this->locks = null;
            $this->rollback = [];
            foreach (array_reverse($locks) as $lock) {
                $lock->release();
            }
        }
    }

    /** @param \Closure(): void $cleanup */
    public function onRollback(\Closure $cleanup): void
    {
        $this->rollback[] = $cleanup;
    }

    public function release(SharedLockInterface $lock): void
    {
        if (null === $this->locks) {
            $lock->release();
        } else {
            $this->locks[] = $lock;
        }
    }
}
