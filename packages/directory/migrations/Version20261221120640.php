<?php

declare(strict_types=1);

namespace Cms89\Directory\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221120640 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the Directory schema';
    }

    public function up(Schema $schema): void
    {
        foreach (['plugin_directory_categories', 'plugin_directory_entries', 'plugin_directory_ownership_invitations', 'plugin_directory_photos'] as $table) {
            $this->abortIf($schema->hasTable($table), 'Existing Directory tables. Verify the beta migration checkpoint before adopting the baseline.');
        }

        $statements = match (true) {
            $this->platform instanceof SQLitePlatform => [
                'CREATE TABLE plugin_directory_categories (name VARCHAR(100) NOT NULL, name_key VARCHAR(64) NOT NULL, version INTEGER DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX directory_category_name ON plugin_directory_categories (name_key)',
                'CREATE TABLE plugin_directory_entries (version INTEGER DEFAULT 1 NOT NULL, updated_at DATETIME NOT NULL, navigation_id VARCHAR(32) NOT NULL, name VARCHAR(160) NOT NULL, address VARCHAR(255) NOT NULL, description CLOB NOT NULL, links CLOB NOT NULL, latitude DOUBLE PRECISION DEFAULT NULL, longitude DOUBLE PRECISION DEFAULT NULL, owner_id VARCHAR(32) DEFAULT NULL, published BOOLEAN NOT NULL, slug VARCHAR(120) NOT NULL, category_id VARCHAR(32) NOT NULL, PRIMARY KEY (slug), FOREIGN KEY (category_id) REFERENCES plugin_directory_categories (id) NOT DEFERRABLE INITIALLY IMMEDIATE)',
                'CREATE INDEX directory_published_name ON plugin_directory_entries (published, name)',
                'CREATE INDEX directory_owner ON plugin_directory_entries (owner_id)',
                'CREATE INDEX directory_category_entries ON plugin_directory_entries (category_id)',
                'CREATE UNIQUE INDEX directory_navigation_id ON plugin_directory_entries (navigation_id)',
                'CREATE TABLE plugin_directory_ownership_invitations (email VARCHAR(254) NOT NULL, token_hash VARCHAR(64) NOT NULL, expires_at DATETIME NOT NULL, entry_slug VARCHAR(120) NOT NULL, PRIMARY KEY (entry_slug), FOREIGN KEY (entry_slug) REFERENCES plugin_directory_entries (slug) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)',
                'CREATE UNIQUE INDEX directory_invitation_token ON plugin_directory_ownership_invitations (token_hash)',
                'CREATE TABLE plugin_directory_photos (asset_id VARCHAR(69) NOT NULL, alt VARCHAR(255) NOT NULL, position INTEGER NOT NULL, credit VARCHAR(180) NOT NULL, credit_url VARCHAR(2048) DEFAULT NULL, id VARCHAR(32) NOT NULL, entry_slug VARCHAR(120) NOT NULL, PRIMARY KEY (id), FOREIGN KEY (entry_slug) REFERENCES plugin_directory_entries (slug) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE)',
                'CREATE INDEX directory_photo_asset ON plugin_directory_photos (asset_id)',
                'CREATE INDEX directory_photo_entry ON plugin_directory_photos (entry_slug)',
            ],
            $this->platform instanceof PostgreSQLPlatform => [
                'CREATE TABLE plugin_directory_categories (name VARCHAR(100) NOT NULL, name_key VARCHAR(64) NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))',
                'CREATE UNIQUE INDEX directory_category_name ON plugin_directory_categories (name_key)',
                'CREATE TABLE plugin_directory_entries (version INT DEFAULT 1 NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, navigation_id VARCHAR(32) NOT NULL, name VARCHAR(160) NOT NULL, address VARCHAR(255) NOT NULL, description TEXT NOT NULL, links JSON NOT NULL, latitude DOUBLE PRECISION DEFAULT NULL, longitude DOUBLE PRECISION DEFAULT NULL, owner_id VARCHAR(32) DEFAULT NULL, published BOOLEAN NOT NULL, slug VARCHAR(120) NOT NULL, category_id VARCHAR(32) NOT NULL, PRIMARY KEY (slug))',
                'CREATE INDEX directory_published_name ON plugin_directory_entries (published, name)',
                'CREATE INDEX directory_owner ON plugin_directory_entries (owner_id)',
                'CREATE INDEX directory_category_entries ON plugin_directory_entries (category_id)',
                'CREATE UNIQUE INDEX directory_navigation_id ON plugin_directory_entries (navigation_id)',
                'CREATE TABLE plugin_directory_ownership_invitations (email VARCHAR(254) NOT NULL, token_hash VARCHAR(64) NOT NULL, expires_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, entry_slug VARCHAR(120) NOT NULL, PRIMARY KEY (entry_slug))',
                'CREATE UNIQUE INDEX directory_invitation_token ON plugin_directory_ownership_invitations (token_hash)',
                'CREATE TABLE plugin_directory_photos (asset_id VARCHAR(69) NOT NULL, alt VARCHAR(255) NOT NULL, position INT NOT NULL, credit VARCHAR(180) NOT NULL, credit_url VARCHAR(2048) DEFAULT NULL, id VARCHAR(32) NOT NULL, entry_slug VARCHAR(120) NOT NULL, PRIMARY KEY (id))',
                'CREATE INDEX directory_photo_asset ON plugin_directory_photos (asset_id)',
                'CREATE INDEX directory_photo_entry ON plugin_directory_photos (entry_slug)',
                'ALTER TABLE plugin_directory_entries ADD FOREIGN KEY (category_id) REFERENCES plugin_directory_categories (id)',
                'ALTER TABLE plugin_directory_ownership_invitations ADD FOREIGN KEY (entry_slug) REFERENCES plugin_directory_entries (slug) ON DELETE CASCADE',
                'ALTER TABLE plugin_directory_photos ADD FOREIGN KEY (entry_slug) REFERENCES plugin_directory_entries (slug) ON DELETE CASCADE',
            ],
            $this->platform instanceof AbstractMySQLPlatform => [
                'CREATE TABLE plugin_directory_categories (name VARCHAR(100) NOT NULL, name_key VARCHAR(64) NOT NULL, version INT DEFAULT 1 NOT NULL, id VARCHAR(32) NOT NULL, UNIQUE INDEX directory_category_name (name_key), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE plugin_directory_entries (version INT DEFAULT 1 NOT NULL, updated_at DATETIME NOT NULL, navigation_id VARCHAR(32) NOT NULL, name VARCHAR(160) NOT NULL, address VARCHAR(255) NOT NULL, description LONGTEXT NOT NULL, links JSON NOT NULL, latitude DOUBLE PRECISION DEFAULT NULL, longitude DOUBLE PRECISION DEFAULT NULL, owner_id VARCHAR(32) DEFAULT NULL, published TINYINT NOT NULL, slug VARCHAR(120) NOT NULL, category_id VARCHAR(32) NOT NULL, INDEX directory_published_name (published, name), INDEX directory_owner (owner_id), INDEX directory_category_entries (category_id), UNIQUE INDEX directory_navigation_id (navigation_id), PRIMARY KEY (slug)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE plugin_directory_ownership_invitations (email VARCHAR(254) NOT NULL, token_hash VARCHAR(64) NOT NULL, expires_at DATETIME NOT NULL, entry_slug VARCHAR(120) NOT NULL, UNIQUE INDEX directory_invitation_token (token_hash), PRIMARY KEY (entry_slug)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE plugin_directory_photos (asset_id VARCHAR(69) NOT NULL, alt VARCHAR(255) NOT NULL, position INT NOT NULL, credit VARCHAR(180) NOT NULL, credit_url VARCHAR(2048) DEFAULT NULL, id VARCHAR(32) NOT NULL, entry_slug VARCHAR(120) NOT NULL, INDEX directory_photo_asset (asset_id), INDEX directory_photo_entry (entry_slug), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'ALTER TABLE plugin_directory_entries ADD FOREIGN KEY (category_id) REFERENCES plugin_directory_categories (id)',
                'ALTER TABLE plugin_directory_ownership_invitations ADD FOREIGN KEY (entry_slug) REFERENCES plugin_directory_entries (slug) ON DELETE CASCADE',
                'ALTER TABLE plugin_directory_photos ADD FOREIGN KEY (entry_slug) REFERENCES plugin_directory_entries (slug) ON DELETE CASCADE',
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
