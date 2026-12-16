<?php

declare(strict_types=1);

namespace Cms89\Analytics\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261216104431 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Daily audience and reading totals for opt-in analytics';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE plugin_analytics_metrics (hits INTEGER NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, day VARCHAR(10) NOT NULL, metric VARCHAR(16) NOT NULL, bucket VARCHAR(64) NOT NULL, PRIMARY KEY (kind, content_id, day, metric, bucket))');
        $this->addSql('CREATE INDEX metrics_by_day ON plugin_analytics_metrics (day)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE plugin_analytics_metrics');
    }

    public function isTransactional(): bool
    {
        return !$this->platform instanceof \Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
    }
}
