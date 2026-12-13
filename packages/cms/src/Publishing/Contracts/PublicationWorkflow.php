<?php

declare(strict_types=1);

namespace Cms89\Cms\Publishing\Contracts;

interface PublicationWorkflow
{
    public function state(string $type, string $id): array;

    /** Hold the publishing lock through commit so scheduling cannot race a draft change.
     * @template T
     *
     * @param callable(): T $save
     *
     * @return T
     */
    public function whileUnscheduled(string $type, string $id, callable $save): mixed;

    public function schedule(
        string $type,
        string $id,
        int $version,
        \DateTimeImmutable $at,
        ?string $scheduleRevision = null,
    ): array;

    public function cancel(string $type, string $id, ?string $scheduleRevision = null): void;

    /**
     * @template T
     *
     * @param callable(): T $publish
     *
     * @return T
     */
    public function publishNow(string $type, string $id, ?string $scheduleRevision, callable $publish): mixed;

    public function share(string $type, string $id, int $version, int $days = 7): array;

    public function revoke(string $type, string $id): void;

    public function changed(string $type, string $id): void;
}
