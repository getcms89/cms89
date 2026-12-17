<?php

declare(strict_types=1);

namespace Cms89\Analytics\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261217113627 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Deduplicate consented Hybrid views and reading samples';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE plugin_analytics_receipts (day VARCHAR(10) NOT NULL, sampled INTEGER NOT NULL, digest VARCHAR(64) NOT NULL, PRIMARY KEY (digest))');
        $this->addSql('CREATE INDEX analytics_receipts_by_day ON plugin_analytics_receipts (day)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE plugin_analytics_receipts');
    }

    public function isTransactional(): bool
    {
        return !$this->platform instanceof \Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
    }
}
