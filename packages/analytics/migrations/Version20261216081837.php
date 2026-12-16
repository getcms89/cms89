<?php

declare(strict_types=1);

namespace Cms89\Analytics\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261216081837 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Store aggregate daily views by content type and ID';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE plugin_analytics_daily (views INTEGER NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, day VARCHAR(10) NOT NULL, PRIMARY KEY (kind, content_id, day))');
        $this->addSql('CREATE INDEX analytics_by_day ON plugin_analytics_daily (day)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE plugin_analytics_daily');
    }

    public function isTransactional(): bool
    {
        return !$this->platform instanceof \Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
    }
}
