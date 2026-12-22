<?php

declare(strict_types=1);

namespace App\Tests\Support;

use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

#[Group('database')]
final class TestDatabaseTest extends KernelTestCase
{
    public function testTheSqliteTestDatabaseDoesNotWaitForTheDisk(): void
    {
        self::bootKernel();
        $connection = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        if (!$connection->getDatabasePlatform() instanceof SQLitePlatform) {
            self::markTestSkipped('Only the SQLite test database skips disk syncs.');
        }

        self::assertSame(0, (int) $connection->fetchOne('PRAGMA synchronous'));
        self::assertSame('memory', $connection->fetchOne('PRAGMA journal_mode'));
    }

    public function testEveryResetLeavesEmptyTablesForTheCurrentMappings(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $connection = $em->getConnection();
        TestDatabase::reset($em);
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $page = new Page('About us', 'about', 'Draft');
        self::getContainer()->get(PageRepository::class)->save($page);
        self::assertSame(1, (int) $connection->fetchOne('SELECT COUNT(*) FROM identity_users'));

        // Later resets in the same run empty the tables instead of rebuilding them.
        TestDatabase::reset($em);

        foreach ((new SchemaTool($em))->getSchemaFromMetadata($em->getMetadataFactory()->getAllMetadata())->getTables() as $table) {
            $name = $table->getObjectName()->toSQL($connection->getDatabasePlatform());
            self::assertSame(0, (int) $connection->fetchOne('SELECT COUNT(*) FROM '.$name), $name.' keeps rows from the previous test.');
        }
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        self::assertSame(1, (int) $connection->fetchOne('SELECT COUNT(*) FROM identity_users'));
    }

    public function testAFileNamedLikeTheTestDatabaseOutsideTheProjectIsNeverReset(): void
    {
        self::bootKernel();
        $directory = sys_get_temp_dir().'/cms89-reset-guard-'.bin2hex(random_bytes(8));
        mkdir($directory.'/var', 0700, true);
        $path = $directory.'/var/data_test.db';
        $connection = DriverManager::getConnection(['driver' => 'pdo_sqlite', 'path' => $path]);
        $em = new EntityManager($connection, self::getContainer()->get(EntityManagerInterface::class)->getConfiguration());
        try {
            $connection->executeStatement('CREATE TABLE sentinel (value VARCHAR(20) NOT NULL)');
            $connection->insert('sentinel', ['value' => 'keep']);
            try {
                TestDatabase::reset($em);
                self::fail('A matching filename outside this project must not authorize a schema reset.');
            } catch (\RuntimeException $error) {
                self::assertStringContainsString('project test database', $error->getMessage());
            }
            self::assertSame('keep', $connection->fetchOne('SELECT value FROM sentinel'));
        } finally {
            $em->close();
            $connection->close();
            unlink($path);
            rmdir($directory.'/var');
            rmdir($directory);
        }
    }
}
