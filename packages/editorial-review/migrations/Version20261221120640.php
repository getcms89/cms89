<?php

declare(strict_types=1);

namespace Cms89\EditorialReview\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221120640 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the Editorial Review schema';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf($schema->hasTable('plugin_editorial_reviews'), 'Existing Editorial Review tables. Verify the beta migration checkpoint before adopting the baseline.');

        $statements = match (true) {
            $this->platform instanceof SQLitePlatform => [
                'CREATE TABLE plugin_editorial_reviews (version INTEGER NOT NULL, settings_version INTEGER NOT NULL, content_hash VARCHAR(64) NOT NULL, findings CLOB NOT NULL, content_type VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, PRIMARY KEY (content_type, content_id))',
            ],
            $this->platform instanceof PostgreSQLPlatform => [
                'CREATE TABLE plugin_editorial_reviews (version INT NOT NULL, settings_version INT NOT NULL, content_hash VARCHAR(64) NOT NULL, findings JSON NOT NULL, content_type VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, PRIMARY KEY (content_type, content_id))',
            ],
            $this->platform instanceof AbstractMySQLPlatform => [
                'CREATE TABLE plugin_editorial_reviews (version INT NOT NULL, settings_version INT NOT NULL, content_hash VARCHAR(64) NOT NULL, findings JSON NOT NULL, content_type VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, PRIMARY KEY (content_type, content_id)) DEFAULT CHARACTER SET utf8mb4',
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
