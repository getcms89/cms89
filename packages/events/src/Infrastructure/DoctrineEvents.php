<?php

declare(strict_types=1);

namespace Cms89\Events\Infrastructure;

use Cms89\Cms\Media\Contracts\UploadTransaction;
use Cms89\Events\Domain\Event;
use Cms89\Events\Domain\EventConflict;
use Cms89\Events\Domain\Events;
use Cms89\Events\Domain\EventStatus;
use Doctrine\DBAL\Exception\RetryableException;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(Events::class)]
final readonly class DoctrineEvents implements Events
{
    public function __construct(
        private EntityManagerInterface $entities,
        private ManagerRegistry $managers,
        private ?UploadTransaction $uploads = null,
    ) {
    }

    public function changeCalendarTimezone(\DateTimeZone $from, \DateTimeZone $to, \Closure $saveSettings): void
    {
        $this->entities->getConnection()->transactional(function () use ($from, $to, $saveSettings): void {
            $saveSettings();
            $events = $this->entities->getRepository(Event::class)->createQueryBuilder('event')
                ->where('event.timeUnconfirmed = true')
                ->getQuery()->setLockMode(LockMode::PESSIMISTIC_WRITE)->setHint(\Doctrine\ORM\Query::HINT_REFRESH, true)->getResult();
            foreach ($events as $event) {
                $event->changeCalendarTimezone($from, $to);
            }
            $this->entities->flush();
        });
    }

    public function find(string $id): ?Event
    {
        return $this->entities->find(Event::class, $id);
    }

    /** @phpstan-impure A concurrent edit can change the moderation snapshot. */
    public function fresh(string $id): ?Event
    {
        return $this->entities->getRepository(Event::class)->createQueryBuilder('event')
            ->where('event.id = :id')->setParameter('id', $id)
            ->getQuery()->setHint(\Doctrine\ORM\Query::HINT_REFRESH, true)->getOneOrNullResult();
    }

    /** @return list<Event> */
    public function forMonth(\DateTimeImmutable $start, \DateTimeImmutable $end): array
    {
        $utc = new \DateTimeZone('UTC');

        return $this->entities->getRepository(Event::class)->createQueryBuilder('event')
            ->where('event.status = :status')
            ->andWhere('event.startsAt < :end')
            ->andWhere('(event.startsAt >= :start OR event.endsAt > :start OR (event.timeUnconfirmed = true AND event.startsAt >= :dayStart))')
            ->setParameter('dayStart', $start->setTime(0, 0)->setTimezone($utc))
            ->setParameter('status', EventStatus::Published->value)
            ->setParameter('start', $start->setTimezone($utc))
            ->setParameter('end', $end->setTimezone($utc))
            ->orderBy('event.startsAt', 'ASC')->addOrderBy('event.id', 'ASC')->getQuery()->getResult();
    }

    /** @param ?list<string> $organizers
     * @return list<Event>
     */
    public function forManagement(?array $organizers = null): array
    {
        if ([] === $organizers) {
            return [];
        }

        return $this->entities->getRepository(Event::class)->findBy(null === $organizers ? [] : ['organizerReference' => $organizers], ['startsAt' => 'DESC', 'id' => 'ASC']);
    }

    public function save(Event $event, ?int $expectedVersion, \Closure $update): void
    {
        try {
            $transaction = fn () => $this->entities->getConnection()->transactional(function () use ($event, $expectedVersion, $update): void {
                if (null !== $expectedVersion) {
                    $this->entities->refresh($event, LockMode::PESSIMISTIC_WRITE);
                    $this->entities->lock($event, LockMode::OPTIMISTIC, $expectedVersion);
                }
                $update();
                if (null === $expectedVersion) {
                    $this->entities->persist($event);
                } else {
                    // Preserve same-second editorial decisions even when the status does not change.
                    $work = $this->entities->getUnitOfWork();
                    $work->propertyChanged($event, 'updatedAt', $work->getOriginalEntityData($event)['updatedAt'], $event->updatedAt());
                    $work->scheduleForUpdate($event);
                }
                $this->entities->flush();
            });
            if (null === $this->uploads) {
                $transaction();
            } else {
                $this->uploads->run($transaction);
            }
        } catch (OptimisticLockException|RetryableException $conflict) {
            if (!$this->entities->isOpen()) {
                $this->managers->resetManager();
            }

            throw new EventConflict('This event changed. Reload before editing again.', previous: $conflict);
        }
    }
}
