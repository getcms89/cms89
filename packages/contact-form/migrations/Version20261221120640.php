<?php

declare(strict_types=1);

namespace Cms89\ContactForm\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221120640 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the Contact Form schema';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf($schema->hasTable('plugin_contact_submissions'), 'Existing Contact Form tables. Verify the beta migration checkpoint before adopting the baseline.');

        $statements = match (true) {
            $this->platform instanceof SQLitePlatform => [
                'CREATE TABLE plugin_contact_submissions (name VARCHAR(120) NOT NULL, email VARCHAR(180) NOT NULL, message CLOB NOT NULL, created_at DATETIME NOT NULL, read_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX contact_received ON plugin_contact_submissions (created_at, id)',
                'CREATE INDEX contact_unread ON plugin_contact_submissions (read_at)',
            ],
            $this->platform instanceof PostgreSQLPlatform => [
                'CREATE TABLE plugin_contact_submissions (name VARCHAR(120) NOT NULL, email VARCHAR(180) NOT NULL, message TEXT NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, read_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX contact_received ON plugin_contact_submissions (created_at, id)',
                'CREATE INDEX contact_unread ON plugin_contact_submissions (read_at)',
            ],
            $this->platform instanceof AbstractMySQLPlatform => [
                'CREATE TABLE plugin_contact_submissions (name VARCHAR(120) NOT NULL, email VARCHAR(180) NOT NULL, message LONGTEXT NOT NULL, created_at DATETIME NOT NULL, read_at DATETIME DEFAULT NULL, id VARCHAR(32) NOT NULL, INDEX contact_received (created_at, id), INDEX contact_unread (read_at), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
            ],
            default => throw new \RuntimeException('CMS89 supports SQLite, PostgreSQL and MySQL.'),
        };
        foreach ($statements as $sql) {
            $this->addSql($sql);
        }
    }

    public function isTransactional(): bool
    {
        return !$this->platform instanceof AbstractMySQLPlatform;
    }
}
