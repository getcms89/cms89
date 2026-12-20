<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Persistence;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;

/** Preserve the greatest discarded version even when no records remain. */
final readonly class RetiredVersions
{
    public function __construct(private Connection $db)
    {
    }

    public function highest(string $table, bool $afterInsert = false): int
    {
        // An InnoDB snapshot taken before the insert may predate the deletion it waited for.
        $sql = 'SELECT highest FROM backup_retired_versions WHERE source = ?';
        if ($afterInsert && $this->db->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
            $sql .= ' LOCK IN SHARE MODE';
        }

        return (int) $this->db->fetchOne($sql, [$table]);
    }

    public function remember(string $table, int $version): void
    {
        $highest = $this->highest($table);
        if ($version <= $highest) {
            return;
        }

        if (0 === $highest) {
            try {
                // A savepoint keeps the outer transaction usable if another deletion won the insert.
                $this->db->transactional(fn () => $this->db->insert('backup_retired_versions', ['source' => $table, 'highest' => $version]));

                return;
            } catch (UniqueConstraintViolationException) {
            }
        }
        $this->db->executeStatement('UPDATE backup_retired_versions SET highest = ? WHERE source = ? AND highest < ?', [$version, $table, $version]);
    }
}
