<?php

declare(strict_types=1);

namespace Cms89\AiModeration\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221120640 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the AI Moderation schema';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf($schema->hasTable('plugin_ai_comment_reviews'), 'Existing AI Moderation tables. Verify the beta migration checkpoint before adopting the baseline.');

        $statements = match (true) {
            $this->platform instanceof SQLitePlatform => [
                'CREATE TABLE plugin_ai_comment_reviews (version INTEGER DEFAULT 1 NOT NULL, generation VARCHAR(32) NOT NULL, comment_version INTEGER NOT NULL, plugin_version INTEGER NOT NULL, provider VARCHAR(20) NOT NULL, model VARCHAR(120) NOT NULL, body_hash VARCHAR(64) NOT NULL, state VARCHAR(20) NOT NULL, reason VARCHAR(500) NOT NULL, categories CLOB NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, checked_at DATETIME DEFAULT NULL, comment_id VARCHAR(32) NOT NULL, PRIMARY KEY (comment_id))',
                'CREATE INDEX ai_review_state_updated ON plugin_ai_comment_reviews (state, updated_at, comment_id)',
            ],
            $this->platform instanceof PostgreSQLPlatform => [
                'CREATE TABLE plugin_ai_comment_reviews (version INT DEFAULT 1 NOT NULL, generation VARCHAR(32) NOT NULL, comment_version INT NOT NULL, plugin_version INT NOT NULL, provider VARCHAR(20) NOT NULL, model VARCHAR(120) NOT NULL, body_hash VARCHAR(64) NOT NULL, state VARCHAR(20) NOT NULL, reason VARCHAR(500) NOT NULL, categories JSON NOT NULL, created_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, updated_at TIMESTAMP(0) WITHOUT TIME ZONE NOT NULL, checked_at TIMESTAMP(0) WITHOUT TIME ZONE DEFAULT NULL, comment_id VARCHAR(32) NOT NULL, PRIMARY KEY (comment_id))',
                'CREATE INDEX ai_review_state_updated ON plugin_ai_comment_reviews (state, updated_at, comment_id)',
            ],
            $this->platform instanceof AbstractMySQLPlatform => [
                'CREATE TABLE plugin_ai_comment_reviews (version INT DEFAULT 1 NOT NULL, generation VARCHAR(32) NOT NULL, comment_version INT NOT NULL, plugin_version INT NOT NULL, provider VARCHAR(20) NOT NULL, model VARCHAR(120) NOT NULL, body_hash VARCHAR(64) NOT NULL, state VARCHAR(20) NOT NULL, reason VARCHAR(500) NOT NULL, categories JSON NOT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, checked_at DATETIME DEFAULT NULL, comment_id VARCHAR(32) NOT NULL, INDEX ai_review_state_updated (state, updated_at, comment_id), PRIMARY KEY (comment_id)) DEFAULT CHARACTER SET utf8mb4',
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
