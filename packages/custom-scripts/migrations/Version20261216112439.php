<?php

declare(strict_types=1);

namespace Cms89\CustomScripts\Migrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261216112439 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Store custom script revisions independently of the plugin settings';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE plugin_custom_script_revisions (snapshot '.$this->platform->getJsonTypeDeclarationSQL([]).' NOT NULL, id VARCHAR(32) NOT NULL, PRIMARY KEY (id))');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE plugin_custom_script_revisions');
    }

    public function isTransactional(): bool
    {
        return !$this->platform instanceof \Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
    }
}
