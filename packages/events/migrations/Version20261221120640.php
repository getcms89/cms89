<?php

declare(strict_types=1);

namespace Cms89\Events\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221120640 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the Events schema';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf($schema->hasTable('plugin_events'), 'Existing Events tables. Verify the beta migration checkpoint before adopting the baseline.');

        $statements = match (true) {
            $this->platform instanceof SQLitePlatform => [
                'CREATE TABLE plugin_events (organizer_reference VARCHAR(32) DEFAULT NULL, organizer_name VARCHAR(160) NOT NULL, title VARCHAR(160) NOT NULL, description CLOB NOT NULL, location VARCHAR(255) NOT NULL, starts_at DATETIME NOT NULL, ends_at DATETIME DEFAULT NULL, time_unconfirmed BOOLEAN DEFAULT 0 NOT NULL, url VARCHAR(2048) DEFAULT NULL, cover_asset_id VARCHAR(69) DEFAULT NULL, cover_alt VARCHAR(255) DEFAULT NULL, status VARCHAR(12) NOT NULL, version INTEGER DEFAULT 1 NOT NULL, updated_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX events_status_starts ON plugin_events (status, starts_at)',
                'CREATE INDEX events_organizer_starts ON plugin_events (organizer_reference, starts_at)',
                'CREATE INDEX events_cover_asset ON plugin_events (cover_asset_id)',
            ],
            $this->platform instanceof PostgreSQLPlatform => [
                'CREATE TABLE plugin_events (organizer_reference VARCHAR(32) DEFAULT NULL, organizer_name VARCHAR(160) NOT NULL, title VARCHAR(160) NOT NULL, description TEXT NOT NULL, location VARCHAR(255) NOT NULL, starts_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, ends_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, time_unconfirmed BOOLEAN DEFAULT false NOT NULL, url VARCHAR(2048) DEFAULT NULL, cover_asset_id VARCHAR(69) DEFAULT NULL, cover_alt VARCHAR(255) DEFAULT NULL, status VARCHAR(12) NOT NULL, version INT DEFAULT 1 NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX events_status_starts ON plugin_events (status, starts_at)',
                'CREATE INDEX events_organizer_starts ON plugin_events (organizer_reference, starts_at)',
                'CREATE INDEX events_cover_asset ON plugin_events (cover_asset_id)',
            ],
            $this->platform instanceof AbstractMySQLPlatform => [
                'CREATE TABLE plugin_events (organizer_reference VARCHAR(32) DEFAULT NULL, organizer_name VARCHAR(160) NOT NULL, title VARCHAR(160) NOT NULL, description LONGTEXT NOT NULL, location VARCHAR(255) NOT NULL, starts_at DATETIME NOT NULL, ends_at DATETIME DEFAULT NULL, time_unconfirmed TINYINT DEFAULT 0 NOT NULL, url VARCHAR(2048) DEFAULT NULL, cover_asset_id VARCHAR(69) DEFAULT NULL, cover_alt VARCHAR(255) DEFAULT NULL, status VARCHAR(12) NOT NULL, version INT DEFAULT 1 NOT NULL, updated_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, INDEX events_status_starts (status, starts_at), INDEX events_organizer_starts (organizer_reference, starts_at), INDEX events_cover_asset (cover_asset_id), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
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
