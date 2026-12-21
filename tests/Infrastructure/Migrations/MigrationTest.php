<?php

declare(strict_types=1);

namespace App\Tests\Infrastructure\Migrations;

use App\Tests\Support\TestDatabase;
use Doctrine\DBAL\Connection;
use PHPUnit\Framework\Attributes\RequiresPhpExtension;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Process\Process;

final class MigrationTest extends KernelTestCase
{
    private string $database;
    private string $project;
    private Connection $connection;

    protected function setUp(): void
    {
        $this->project = self::bootKernel()->getProjectDir();
        $database = tempnam(sys_get_temp_dir(), 'cms89-migration-');
        if (false === $database) {
            throw new \RuntimeException('Unable to create an isolated migration database.');
        }
        $this->database = $database;
        $this->connection = TestDatabase::isolatedSqlite($database);
    }

    protected function tearDown(): void
    {
        $this->connection->close();
        unlink($this->database);
        parent::tearDown();
    }

    public function testFreshDatabaseMigratesToTheCurrentMappings(): void
    {
        $this->migrate();
        $tables = $this->connection->createSchemaManager()->listTableNames();
        foreach (['backup_retired_versions', 'content_pages', 'identity_users', 'media_assets', 'media_folders', 'content_media_references', 'blog_posts', 'blog_media_references', 'blog_comments', 'blog_taxonomy_terms', 'blog_post_taxonomies', 'content_patterns', 'pattern_media_references', 'history_revisions', 'identity_account_settings', 'identity_account_tokens', 'theme_settings', 'theme_area_media_references'] as $table) {
            self::assertContains($table, $tables);
        }
        self::assertSame(9, (int) $this->connection->fetchOne('SELECT COUNT(*) FROM doctrine_migration_versions'));
        self::assertSame(0, (int) $this->connection->fetchOne('SELECT COUNT(*) FROM ai_settings'));
        $this->command('doctrine:schema:validate')->mustRun();
    }

    public function testSqliteBlogAndRevisionAreCreatedOnlyOnce(): void
    {
        $this->migrate();
        $page = $this->connection->fetchAssociative("SELECT * FROM content_pages WHERE route_key = 'blog.index'");
        self::assertIsArray($page);
        self::assertSame('blog', $page['published_slug']);
        self::assertSame('published', $page['status']);
        $document = json_decode($page['published_document'], true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('blog.posts', $document['content'][1]['attrs']['name']);
        $snapshot = $this->connection->fetchOne("SELECT snapshot FROM history_revisions WHERE type = 'page' AND content_id = ? AND content_version = ?", [$page['id'], $page['draft_version']]);
        self::assertSame($document, json_decode($snapshot, true, flags: JSON_THROW_ON_ERROR)['document']);

        $this->connection->update('content_pages', ['title' => 'My saved draft'], ['id' => $page['id']]);
        $this->migrate();
        self::assertSame(['My saved draft'], $this->connection->fetchFirstColumn('SELECT title FROM content_pages'));
        self::assertSame(1, (int) $this->connection->fetchOne('SELECT COUNT(*) FROM history_revisions'));
    }

    public function testMissingBaselineRecordDoesNotResetExistingTables(): void
    {
        $this->migrate();
        $this->connection->insert('backup_retired_versions', ['source' => 'page', 'highest' => 17]);
        $this->connection->delete('doctrine_migration_versions', ['version' => 'Cms89\\Cms\\Migrations\\Version20261221120640']);
        $process = $this->command('doctrine:migrations:migrate');
        self::assertNotSame(0, $process->run());
        self::assertStringContainsString('Existing CMS89 core tables', $process->getErrorOutput().$process->getOutput());
        self::assertSame(17, (int) $this->connection->fetchOne('SELECT highest FROM backup_retired_versions'));
        self::assertSame(8, (int) $this->connection->fetchOne('SELECT COUNT(*) FROM doctrine_migration_versions'));
    }

    #[RequiresPhpExtension('sqlite3')]
    #[RequiresPhpExtension('zlib')]
    public function testOfflineAdoptionReplacesOnlyTheMigrationHistory(): void
    {
        // Empty SQLite install after all 56 migrations at 428015d, including the default blog.
        file_put_contents($this->database, gzdecode(file_get_contents(__DIR__.'/fixtures/428015d.db.gz')));
        self::assertSame(56, (int) $this->connection->fetchOne('SELECT COUNT(*) FROM doctrine_migration_versions'));
        $this->connection->update('content_pages', ['title' => 'Unpublished edit'], ['route_key' => 'blog.index']);
        $this->connection->insert('backup_retired_versions', ['source' => 'page', 'highest' => 17]);
        $this->connection->insert('plugin_directory_categories', ['id' => str_repeat('a', 32), 'name' => 'Books', 'name_key' => 'books']);
        $before = hash_file('sha256', $this->database);

        $target = $this->database.'.copy';
        $this->adopt($target)->mustRun();
        $copy = TestDatabase::isolatedSqlite($target);
        try {
            self::assertSame($before, hash_file('sha256', $this->database));
            self::assertSame(9, (int) $copy->fetchOne('SELECT COUNT(*) FROM doctrine_migration_versions'));
            $this->command('doctrine:migrations:up-to-date', '--fail-on-unregistered')
                ->mustRun(env: ['DATABASE_URL' => 'sqlite:///'.$target]);
            foreach ($this->connection->createSchemaManager()->listTableNames() as $table) {
                if ('doctrine_migration_versions' !== $table) {
                    $query = 'SELECT * FROM '.$this->connection->quoteSingleIdentifier($table);
                    self::assertSame($this->connection->fetchAllAssociative($query), $copy->fetchAllAssociative($query), $table);
                }
            }

            $converted = hash_file('sha256', $target);
            self::assertNotSame(0, $this->adopt($target)->run());
            self::assertSame($converted, hash_file('sha256', $target));
        } finally {
            $copy->close();
            unlink($target);
        }
    }

    #[RequiresPhpExtension('sqlite3')]
    public function testOfflineAdoptionRefusesAnUnknownCheckpointAndLeavesTheSourceIntact(): void
    {
        $this->migrate();
        $before = hash_file('sha256', $this->database);
        $target = $this->database.'.copy';
        $process = $this->adopt($target);
        self::assertNotSame(0, $process->run());
        self::assertStringContainsString('Unexpected schema or migration history', $process->getErrorOutput().$process->getOutput());
        self::assertFileDoesNotExist($target);
        self::assertSame($before, hash_file('sha256', $this->database));
    }

    #[RequiresPhpExtension('sqlite3')]
    public function testFailedSqliteBackupRemovesTheIncompleteOutput(): void
    {
        file_put_contents($this->database, 'Invalid SQLite database');
        $target = $this->database.'.copy';
        self::assertNotSame(0, $this->adopt($target)->run());
        self::assertFileDoesNotExist($target);
        self::assertSame('Invalid SQLite database', file_get_contents($this->database));
    }

    private function adopt(string $target): Process
    {
        return new Process([PHP_BINARY, 'tools/adopt-sqlite-baselines.php', $this->database, $target], $this->project);
    }

    private function migrate(): void
    {
        $this->command('doctrine:migrations:migrate', '--allow-no-migration')->mustRun();
    }

    private function command(string ...$arguments): Process
    {
        return new Process([PHP_BINARY, $this->project.'/bin/console', ...$arguments, '--no-interaction'], $this->project, [
            'APP_ENV' => 'test', 'APP_DEBUG' => '1', 'DATABASE_URL' => 'sqlite:///'.$this->database,
        ]);
    }
}
