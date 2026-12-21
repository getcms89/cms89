<?php

declare(strict_types=1);

namespace Cms89\Cms\Backups\Application;

interface BackupData
{
    public function schema(): string;

    public function acceptsSchema(string $hash): bool;

    /**
     * Processes each table inside the same database snapshot, keyed by table name.
     *
     * @template T
     *
     * @param callable(string, iterable<array<string, mixed>>): T $consumeTable
     *
     * @return array<string, T>
     */
    public function export(callable $consumeTable): array;

    public function fingerprint(): string;

    /** @param array<string, mixed> $tables Untrusted archive data, checked before replacement. */
    public function restore(array $tables, string $expectedFingerprint): void;

    /**
     * @param array<string, mixed> $tables untrusted archive data, including legacy JSON tables
     *
     * @return array<string, int> number of validated rows in each table
     */
    public function validate(array $tables, ?int $maxRowsPerTable = null): array;
}
