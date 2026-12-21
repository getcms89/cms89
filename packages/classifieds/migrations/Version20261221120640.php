<?php

declare(strict_types=1);

namespace Cms89\Classifieds\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221120640 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the Classifieds schema';
    }

    public function up(Schema $schema): void
    {
        foreach (['plugin_classifieds_listings', 'plugin_classifieds_topics'] as $table) {
            $this->abortIf($schema->hasTable($table), 'Existing Classifieds tables. Verify the beta migration checkpoint before adopting the baseline.');
        }

        $statements = match (true) {
            $this->platform instanceof SQLitePlatform => [
                'CREATE TABLE plugin_classifieds_listings (status VARCHAR(20) NOT NULL, title VARCHAR(120) NOT NULL, description CLOB NOT NULL, author VARCHAR(60) NOT NULL, search_text CLOB DEFAULT \'\' NOT NULL, details CLOB NOT NULL, topic_values CLOB DEFAULT NULL, photos CLOB NOT NULL, published_at DATETIME DEFAULT NULL, expires_at DATETIME DEFAULT NULL, version INTEGER DEFAULT 1 NOT NULL, owner_id VARCHAR(32) NOT NULL, category VARCHAR(20) NOT NULL, currency VARCHAR(3) NOT NULL, submitted_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, topic_slug VARCHAR(80) DEFAULT NULL, PRIMARY KEY (id), FOREIGN KEY (topic_slug) REFERENCES plugin_classifieds_topics (slug) NOT DEFERRABLE INITIALLY IMMEDIATE)',
                'CREATE INDEX classifieds_status_dates ON plugin_classifieds_listings (status, published_at, expires_at)',
                'CREATE INDEX classifieds_owner_date ON plugin_classifieds_listings (owner_id, submitted_at)',
                'CREATE INDEX classifieds_topic ON plugin_classifieds_listings (topic_slug)',
                'CREATE TABLE plugin_classifieds_topics (fields CLOB NOT NULL, version INTEGER DEFAULT 1 NOT NULL, label VARCHAR(80) NOT NULL, description VARCHAR(320) NOT NULL, active BOOLEAN NOT NULL, slug VARCHAR(80) NOT NULL, PRIMARY KEY (slug))',
            ],
            $this->platform instanceof PostgreSQLPlatform => [
                'CREATE TABLE plugin_classifieds_listings (status VARCHAR(20) NOT NULL, title VARCHAR(120) NOT NULL, description TEXT NOT NULL, author VARCHAR(60) NOT NULL, search_text TEXT DEFAULT \'\' NOT NULL, details JSON NOT NULL, topic_values JSON DEFAULT NULL, photos JSON NOT NULL, published_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, expires_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, version INT DEFAULT 1 NOT NULL, owner_id VARCHAR(32) NOT NULL, category VARCHAR(20) NOT NULL, currency VARCHAR(3) NOT NULL, submitted_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, id VARCHAR(32) NOT NULL, topic_slug VARCHAR(80) DEFAULT NULL, PRIMARY KEY (id))',
                'CREATE INDEX classifieds_status_dates ON plugin_classifieds_listings (status, published_at, expires_at)',
                'CREATE INDEX classifieds_owner_date ON plugin_classifieds_listings (owner_id, submitted_at)',
                'CREATE INDEX classifieds_topic ON plugin_classifieds_listings (topic_slug)',
                'CREATE TABLE plugin_classifieds_topics (fields JSON NOT NULL, version INT DEFAULT 1 NOT NULL, label VARCHAR(80) NOT NULL, description VARCHAR(320) NOT NULL, active BOOLEAN NOT NULL, slug VARCHAR(80) NOT NULL, PRIMARY KEY (slug))',
                'ALTER TABLE plugin_classifieds_listings ADD FOREIGN KEY (topic_slug) REFERENCES plugin_classifieds_topics (slug)',
            ],
            $this->platform instanceof AbstractMySQLPlatform => [
                'CREATE TABLE plugin_classifieds_listings (status VARCHAR(20) NOT NULL, title VARCHAR(120) NOT NULL, description LONGTEXT NOT NULL, author VARCHAR(60) NOT NULL, search_text LONGTEXT NOT NULL, details JSON NOT NULL, topic_values JSON DEFAULT NULL, photos JSON NOT NULL, published_at DATETIME DEFAULT NULL, expires_at DATETIME DEFAULT NULL, version INT DEFAULT 1 NOT NULL, owner_id VARCHAR(32) NOT NULL, category VARCHAR(20) NOT NULL, currency VARCHAR(3) NOT NULL, submitted_at DATETIME NOT NULL, id VARCHAR(32) NOT NULL, topic_slug VARCHAR(80) DEFAULT NULL, INDEX classifieds_status_dates (status, published_at, expires_at), INDEX classifieds_owner_date (owner_id, submitted_at), INDEX classifieds_topic (topic_slug), PRIMARY KEY (id)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE plugin_classifieds_topics (fields JSON NOT NULL, version INT DEFAULT 1 NOT NULL, label VARCHAR(80) NOT NULL, description VARCHAR(320) NOT NULL, active TINYINT NOT NULL, slug VARCHAR(80) NOT NULL, PRIMARY KEY (slug)) DEFAULT CHARACTER SET utf8mb4',
                'ALTER TABLE plugin_classifieds_listings ADD FOREIGN KEY (topic_slug) REFERENCES plugin_classifieds_topics (slug)',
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
