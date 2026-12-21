<?php

declare(strict_types=1);

namespace App\Tests\Support;

use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;

trait UsesIsolatedDatabase
{
    private string $isolatedDatabase;
    private array $isolatedDatabaseEnvironment;

    private function useIsolatedDatabase(): void
    {
        $database = tempnam(sys_get_temp_dir(), 'cms89-test-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated SQLite fixture.');
        }

        $this->isolatedDatabase = $database;
        $this->isolatedDatabaseEnvironment = [$_SERVER['DATABASE_URL'] ?? null, $_ENV['DATABASE_URL'] ?? null];
        $_SERVER['DATABASE_URL'] = $_ENV['DATABASE_URL'] = 'sqlite:///'.$database;
    }

    private function createIsolatedSchema(EntityManagerInterface $em): void
    {
        if (($em->getConnection()->getParams()['path'] ?? null) !== $this->isolatedDatabase) {
            throw new \RuntimeException('Refusing to initialize a database outside the isolated SQLite fixture.');
        }
        (new SchemaTool($em))->createSchema($em->getMetadataFactory()->getAllMetadata());
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        if (!isset($this->isolatedDatabase)) {
            return;
        }

        unlink($this->isolatedDatabase);
        [$server, $env] = $this->isolatedDatabaseEnvironment;
        unset($_SERVER['DATABASE_URL'], $_ENV['DATABASE_URL']);
        if (null !== $server) {
            $_SERVER['DATABASE_URL'] = $server;
        }
        if (null !== $env) {
            $_ENV['DATABASE_URL'] = $env;
        }
    }
}
