<?php

declare(strict_types=1);

namespace Cms89\Cms\Migrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261220005236 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Keep the highest retired editor version outside content backups';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE backup_retired_versions (highest INTEGER NOT NULL, source VARCHAR(40) NOT NULL, PRIMARY KEY (source))');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE backup_retired_versions');
    }

    public function isTransactional(): bool
    {
        return !$this->platform instanceof AbstractMySQLPlatform;
    }
}
