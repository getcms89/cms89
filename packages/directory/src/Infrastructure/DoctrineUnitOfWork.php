<?php

declare(strict_types=1);

namespace Cms89\Directory\Infrastructure;

use Cms89\Cms\Media\Contracts\UploadTransaction;
use Cms89\Directory\Application\UnitOfWork;
use Cms89\Directory\Domain\DirectoryConflict;
use Cms89\Directory\Domain\DuplicateRecord;
use Doctrine\DBAL\Exception\ForeignKeyConstraintViolationException;
use Doctrine\DBAL\Exception\RetryableException;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(UnitOfWork::class)]
final readonly class DoctrineUnitOfWork implements UnitOfWork
{
    public function __construct(
        private EntityManagerInterface $entities,
        private ?UploadTransaction $uploads = null,
    ) {
    }

    public function run(callable $work, bool $withMedia = false): mixed
    {
        try {
            $transaction = fn () => $this->entities->getConnection()->transactional(function () use ($work): mixed {
                $result = $work();
                $this->entities->flush();

                return $result;
            });

            return !$withMedia || null === $this->uploads ? $transaction() : $this->uploads->run($transaction);
        } catch (OptimisticLockException|RetryableException|ForeignKeyConstraintViolationException $conflict) {
            throw new DirectoryConflict('The directory changed.', previous: $conflict);
        } catch (UniqueConstraintViolationException $duplicate) {
            throw new DuplicateRecord('The slug or name is already in use.', previous: $duplicate);
        }
    }
}
