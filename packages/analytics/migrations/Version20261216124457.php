<?php

declare(strict_types=1);

namespace Cms89\Analytics\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261216124457 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Aggregate consented browser sessions and navigation between published items';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE plugin_analytics_visits (browser_id VARCHAR(64) NOT NULL, day VARCHAR(10) NOT NULL, repeat_visit INTEGER NOT NULL, last_seen INTEGER NOT NULL, is_last INTEGER NOT NULL, hits INTEGER NOT NULL, session_id VARCHAR(32) NOT NULL, kind VARCHAR(4) NOT NULL, content_id VARCHAR(32) NOT NULL, origin VARCHAR(37) NOT NULL, PRIMARY KEY (session_id, kind, content_id, origin))');
        $this->addSql('CREATE INDEX visits_by_day ON plugin_analytics_visits (day)');
        $this->addSql('CREATE INDEX visits_by_browser ON plugin_analytics_visits (browser_id, is_last, last_seen)');
        $this->addSql('CREATE INDEX visits_by_activity ON plugin_analytics_visits (last_seen)');
        $this->addSql('CREATE INDEX visits_by_content ON plugin_analytics_visits (kind, content_id, day)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE plugin_analytics_visits');
    }

    public function isTransactional(): bool
    {
        return !$this->platform instanceof \Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
    }
}
