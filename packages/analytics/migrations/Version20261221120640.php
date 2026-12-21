<?php

declare(strict_types=1);

namespace Cms89\Analytics\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261221120640 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create the Analytics schema';
    }

    public function up(Schema $schema): void
    {
        foreach (['plugin_analytics_daily', 'plugin_analytics_metrics', 'plugin_analytics_receipts', 'plugin_analytics_visits'] as $table) {
            $this->abortIf($schema->hasTable($table), 'Existing Analytics tables. Verify the beta migration checkpoint before adopting the baseline.');
        }

        $statements = match (true) {
            $this->platform instanceof SQLitePlatform => [
                'CREATE TABLE plugin_analytics_daily (views INTEGER NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, day VARCHAR(10) NOT NULL, PRIMARY KEY (kind, content_id, day))',
                'CREATE INDEX analytics_by_day ON plugin_analytics_daily (day)',
                'CREATE TABLE plugin_analytics_metrics (hits INTEGER NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, day VARCHAR(10) NOT NULL, metric VARCHAR(16) NOT NULL, bucket VARCHAR(64) NOT NULL, PRIMARY KEY (kind, content_id, day, metric, bucket))',
                'CREATE INDEX metrics_by_day ON plugin_analytics_metrics (day)',
                'CREATE TABLE plugin_analytics_receipts (day VARCHAR(10) NOT NULL, sampled INTEGER NOT NULL, digest VARCHAR(64) NOT NULL, PRIMARY KEY (digest))',
                'CREATE INDEX analytics_receipts_by_day ON plugin_analytics_receipts (day)',
                'CREATE TABLE plugin_analytics_visits (browser_id VARCHAR(64) NOT NULL, day VARCHAR(10) NOT NULL, repeat_visit INTEGER NOT NULL, last_seen INTEGER NOT NULL, is_last INTEGER NOT NULL, hits INTEGER NOT NULL, session_id VARCHAR(32) NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, origin VARCHAR(37) NOT NULL, PRIMARY KEY (session_id, kind, content_id, origin))',
                'CREATE INDEX visits_by_day ON plugin_analytics_visits (day)',
                'CREATE INDEX visits_by_browser ON plugin_analytics_visits (browser_id, is_last, last_seen)',
                'CREATE INDEX visits_by_activity ON plugin_analytics_visits (last_seen)',
                'CREATE INDEX visits_by_content ON plugin_analytics_visits (kind, content_id, day)',
            ],
            $this->platform instanceof PostgreSQLPlatform => [
                'CREATE TABLE plugin_analytics_daily (views INT NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, day VARCHAR(10) NOT NULL, PRIMARY KEY (kind, content_id, day))',
                'CREATE INDEX analytics_by_day ON plugin_analytics_daily (day)',
                'CREATE TABLE plugin_analytics_metrics (hits INT NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, day VARCHAR(10) NOT NULL, metric VARCHAR(16) NOT NULL, bucket VARCHAR(64) NOT NULL, PRIMARY KEY (kind, content_id, day, metric, bucket))',
                'CREATE INDEX metrics_by_day ON plugin_analytics_metrics (day)',
                'CREATE TABLE plugin_analytics_receipts (day VARCHAR(10) NOT NULL, sampled INT NOT NULL, digest VARCHAR(64) NOT NULL, PRIMARY KEY (digest))',
                'CREATE INDEX analytics_receipts_by_day ON plugin_analytics_receipts (day)',
                'CREATE TABLE plugin_analytics_visits (browser_id VARCHAR(64) NOT NULL, day VARCHAR(10) NOT NULL, repeat_visit INT NOT NULL, last_seen INT NOT NULL, is_last INT NOT NULL, hits INT NOT NULL, session_id VARCHAR(32) NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, origin VARCHAR(37) NOT NULL, PRIMARY KEY (session_id, kind, content_id, origin))',
                'CREATE INDEX visits_by_day ON plugin_analytics_visits (day)',
                'CREATE INDEX visits_by_browser ON plugin_analytics_visits (browser_id, is_last, last_seen)',
                'CREATE INDEX visits_by_activity ON plugin_analytics_visits (last_seen)',
                'CREATE INDEX visits_by_content ON plugin_analytics_visits (kind, content_id, day)',
            ],
            $this->platform instanceof AbstractMySQLPlatform => [
                'CREATE TABLE plugin_analytics_daily (views INT NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, day VARCHAR(10) NOT NULL, INDEX analytics_by_day (day), PRIMARY KEY (kind, content_id, day)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE plugin_analytics_metrics (hits INT NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, day VARCHAR(10) NOT NULL, metric VARCHAR(16) NOT NULL, bucket VARCHAR(64) NOT NULL, INDEX metrics_by_day (day), PRIMARY KEY (kind, content_id, day, metric, bucket)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE plugin_analytics_receipts (day VARCHAR(10) NOT NULL, sampled INT NOT NULL, digest VARCHAR(64) NOT NULL, INDEX analytics_receipts_by_day (day), PRIMARY KEY (digest)) DEFAULT CHARACTER SET utf8mb4',
                'CREATE TABLE plugin_analytics_visits (browser_id VARCHAR(64) NOT NULL, day VARCHAR(10) NOT NULL, repeat_visit INT NOT NULL, last_seen INT NOT NULL, is_last INT NOT NULL, hits INT NOT NULL, session_id VARCHAR(32) NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, origin VARCHAR(37) NOT NULL, INDEX visits_by_day (day), INDEX visits_by_browser (browser_id, is_last, last_seen), INDEX visits_by_activity (last_seen), INDEX visits_by_content (kind, content_id, day), PRIMARY KEY (session_id, kind, content_id, origin)) DEFAULT CHARACTER SET utf8mb4',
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
