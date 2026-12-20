<?php

declare(strict_types=1);

namespace App\Tests\Support;

use Doctrine\DBAL\Configuration;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception as DbalException;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Table;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Mapping\ClassMetadata;
use Doctrine\ORM\Tools\SchemaTool;

/** Shared HTTP fixtures use only the project's disposable test database. */
final class TestDatabase
{
    /** The database and mappings whose schema this process last rebuilt. */
    private static ?string $rebuilt = null;
    /** @var list<string> the quoted names of the tables that rebuild created */
    private static array $tables = [];

    public static function reset(EntityManagerInterface $em): void
    {
        $connection = $em->getConnection();
        self::refuseAnyOtherDatabase($connection);

        $metadata = $em->getMetadataFactory()->getAllMetadata();
        $params = $connection->getParams();
        $schema = json_encode([
            $params['path'] ?? null, $params['host'] ?? null, $params['port'] ?? null, $params['dbname'] ?? null,
            array_map(static fn (ClassMetadata $class): string => $class->getName(), $metadata),
        ], \JSON_THROW_ON_ERROR);
        // Rebuilding costs about 100 ms on SQLite and 400 ms on PostgreSQL for every test, so each run
        // rebuilds once, against the current mappings, and later resets only delete the rows.
        if ($schema === self::$rebuilt && self::deleteRows($connection)) {
            return;
        }

        $tool = new SchemaTool($em);
        $platform = $connection->getDatabasePlatform();
        self::$tables = array_map(
            static fn (Table $table): string => $table->getObjectName()->toSQL($platform),
            $tool->getSchemaFromMetadata($metadata)->getTables(),
        );
        if ($platform instanceof AbstractMySQLPlatform || $platform instanceof PostgreSQLPlatform) {
            // The schema editor leaves unnamed foreign keys to the server. SchemaTool
            // cannot drop those by name from the mapping on a second test run.
            $manager = $connection->createSchemaManager();
            foreach ($manager->introspectSchema()->getTables() as $table) {
                $name = $table->getObjectName()->toSQL($platform);
                if (!in_array($name, self::$tables, true)) {
                    continue;
                }
                foreach ($table->getForeignKeys() as $key) {
                    if (null !== $constraint = $key->getObjectName()) {
                        $manager->dropForeignKey($constraint->toSQL($platform), $name);
                    }
                }
            }
        }
        $tool->dropSchema($metadata);
        $tool->createSchema($metadata);
        self::$rebuilt = $schema;
    }

    /** Opens a throwaway SQLite file without disk syncs, like the shared test database. */
    public static function isolatedSqlite(string $path): Connection
    {
        return DriverManager::getConnection(
            ['driver' => 'pdo_sqlite', 'path' => $path],
            (new Configuration())->setMiddlewares([new UnsyncedSqliteMiddleware()]),
        );
    }

    private static function refuseAnyOtherDatabase(Connection $connection): void
    {
        if ($connection->getDatabasePlatform() instanceof SQLitePlatform) {
            $path = $connection->getParams()['path'] ?? null;
            $directory = realpath(dirname(__DIR__, 2).'/var');
            $expected = false === $directory ? null : $directory.\DIRECTORY_SEPARATOR.'data_test.db';
            $actual = is_string($path) ? realpath($path) : false;
            if (false === $actual && is_string($path) && false !== ($parent = realpath(dirname($path)))) {
                $actual = $parent.\DIRECTORY_SEPARATOR.basename($path);
            }
            if (null === $expected || $actual !== $expected || is_link($path)) {
                throw new \RuntimeException('Refusing to reset anything except the project test database.');
            }
        } elseif (!str_ends_with((string) ($connection->getParams()['dbname'] ?? ''), '_test')) {
            // The test environment appends "_test" to server database names (doctrine.yaml).
            throw new \RuntimeException('Refusing to reset a server database whose name does not end in "_test".');
        }
    }

    private static function withoutForeignKeys(Connection $connection, callable $action): void
    {
        $checks = (int) $connection->fetchOne('SELECT @@SESSION.foreign_key_checks');
        $connection->executeStatement('SET SESSION foreign_key_checks = 0');
        try {
            $action();
        } finally {
            $connection->executeStatement('SET SESSION foreign_key_checks = '.$checks);
        }
    }

    /** Empties the rebuilt tables; false when the platform has no fast path or a table went missing. */
    private static function deleteRows(Connection $connection): bool
    {
        $platform = $connection->getDatabasePlatform();
        try {
            if ($platform instanceof AbstractMySQLPlatform) {
                self::withoutForeignKeys($connection, static function () use ($connection): void {
                    $connection->transactional(static function (Connection $connection): void {
                        foreach (self::$tables as $table) {
                            $connection->executeStatement('DELETE FROM '.$table);
                        }
                    });
                });

                return true;
            }
            if ($platform instanceof PostgreSQLPlatform) {
                $connection->executeStatement('TRUNCATE '.implode(', ', self::$tables).' RESTART IDENTITY CASCADE');

                return true;
            }
            if ($platform instanceof SQLitePlatform) {
                $connection->transactional(static function (Connection $connection): void {
                    $connection->executeStatement('PRAGMA defer_foreign_keys = ON');
                    foreach (self::$tables as $table) {
                        $connection->executeStatement('DELETE FROM '.$table);
                    }
                    if (false !== $connection->fetchOne("SELECT 1 FROM sqlite_master WHERE name = 'sqlite_sequence'")) {
                        $connection->executeStatement('DELETE FROM sqlite_sequence');
                    }
                });

                return true;
            }
        } catch (DbalException) {
        }

        return false;
    }
}
