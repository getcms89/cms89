<?php

declare(strict_types=1);

namespace Cms89\Events\Domain;

interface Events
{
    /** Keep local dates and the calendar settings in the same transaction. */
    public function changeCalendarTimezone(\DateTimeZone $from, \DateTimeZone $to, \Closure $saveSettings): void;

    public function find(string $id): ?Event;

    /** @phpstan-impure Reloads the event from storage, ignoring any copy already loaded. */
    public function fresh(string $id): ?Event;

    /** @return list<Event> Published events that overlap the period, earliest first. */
    public function forMonth(\DateTimeImmutable $start, \DateTimeImmutable $end): array;

    /**
     * @param ?list<string> $organizers null lists every event
     *
     * @return list<Event>
     */
    public function forManagement(?array $organizers = null): array;

    /**
     * Runs $update and stores the event in one transaction. With an expected
     * version, the stored event is locked and must still have that version.
     *
     * @throws EventConflict when someone else changed the event first
     */
    public function save(Event $event, ?int $expectedVersion, \Closure $update): void;
}
