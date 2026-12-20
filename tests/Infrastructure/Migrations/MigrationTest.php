<?php

declare(strict_types=1);

namespace App\Tests\Infrastructure\Migrations;

use App\Tests\Support\TestDatabase;
use Doctrine\DBAL\Connection;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Process\Process;

/**
 * A fresh install must migrate to the current mappings. A data-upgrade test only needs to stay
 * until every site that could still run that migration has run it.
 */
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
        $this->console('doctrine:schema:validate');
        $this->migrate();
    }

    public function testAiUpgradeMovesTheConfirmedChoiceIntoAiSettingsAndStripsPluginCopies(): void
    {
        $this->migrate('Cms89\\Cms\\Migrations\\Version20261206120000');
        $this->pluginState('ai-moderation', [
            'provider' => 'mistral', 'model' => 'mistral-small-latest', 'aiEnabled' => false, 'sharedConfigured' => true,
            'keyRevision' => 3, 'automaticCommentsReady' => true, 'rules' => 'Be kind.', 'action' => 'hold',
        ]);
        $this->pluginState('editorial-review', ['provider' => 'anthropic', 'model' => 'claude-haiku-4-5', 'keyRevision' => 1]);
        $this->pluginState('classifieds', ['aiProvider' => 'openai', 'aiModel' => 'gpt-4o', 'title' => 'Swap shop']);
        $this->pluginState('contact-form', ['provider' => 'kept-because-it-is-not-ai']);

        $this->migrate();
        self::assertSame(
            ['id' => 'ai', 'version' => 1, 'enabled' => 0, 'provider' => 'mistral', 'model' => 'mistral-small-latest', 'key_revision' => 0],
            array_map(static fn (mixed $value): mixed => is_numeric($value) ? (int) $value : $value, $this->connection->fetchAssociative('SELECT id, version, enabled, provider, model, key_revision FROM ai_settings')),
        );
        // Moderation saved before the processing choice existed keeps running in the background.
        self::assertSame(['rules' => 'Be kind.', 'action' => 'hold', 'processing' => 'background'], $this->pluginSettings('ai-moderation'));
        self::assertSame([], $this->pluginSettings('editorial-review'));
        self::assertSame(['title' => 'Swap shop'], $this->pluginSettings('classifieds'));
        self::assertSame(['provider' => 'kept-because-it-is-not-ai'], $this->pluginSettings('contact-form'));
        $this->console('doctrine:schema:validate');

        $this->migrate('Cms89\\Cms\\Migrations\\Version20261206120000');
        self::assertNotContains('ai_settings', $this->connection->createSchemaManager()->listTableNames());
        $this->migrate();
        self::assertSame(0, (int) $this->connection->fetchOne('SELECT COUNT(*) FROM ai_settings'));
    }

    public function testAiUpgradeWithoutAConfirmedChoiceStartsFromTheFirstPluginThatHadOne(): void
    {
        $this->migrate('Cms89\\Cms\\Migrations\\Version20261206120000');
        $this->pluginState('ai-moderation', ['provider' => 'openai', 'model' => 'gpt-4o-mini', 'processing' => 'request']);
        $this->pluginState('editorial-review', ['provider' => 'unknown', 'model' => 'gpt-4o']);
        $this->pluginState('events', ['aiProvider' => 'anthropic', 'aiModel' => 'claude-haiku-4-5']);

        $this->migrate();
        $row = $this->connection->fetchAssociative('SELECT enabled, provider, model FROM ai_settings');
        self::assertIsArray($row);
        self::assertSame(['enabled' => 1, 'provider' => 'anthropic', 'model' => 'claude-haiku-4-5'], [...$row, 'enabled' => (int) $row['enabled']]);
        self::assertSame(['processing' => 'request'], $this->pluginSettings('ai-moderation'));
        self::assertSame([], $this->pluginSettings('events'));
    }

    public function testAiUpgradeOfASiteThatNeverUsedAiLeavesAiSettingsEmpty(): void
    {
        $this->migrate('Cms89\\Cms\\Migrations\\Version20261206120000');
        $this->pluginState('ai-moderation', []);
        $this->migrate();
        self::assertSame(0, (int) $this->connection->fetchOne('SELECT COUNT(*) FROM ai_settings'));
        self::assertSame([], $this->pluginSettings('ai-moderation'));
    }

    public function testContactFormUpgradeDropsTheOldContactPageText(): void
    {
        $this->migrate('Cms89\\ContactForm\\Migrations\\Version20261206120000');
        $this->pluginState('contact-form', ['heading' => 'Say hello', 'introduction' => 'Write to me.', 'buttonLabel' => 'Send']);
        $this->migrate();
        self::assertSame(['buttonLabel' => 'Send'], $this->pluginSettings('contact-form'));
    }

    /** @param array<string, mixed> $settings */
    private function pluginState(string $id, array $settings): void
    {
        $this->connection->insert('plugin_states', ['id' => $id, 'version' => 2, 'enabled' => 0, 'settings' => json_encode((object) $settings, JSON_THROW_ON_ERROR)]);
    }

    /** @return array<string, mixed> */
    private function pluginSettings(string $id): array
    {
        return json_decode((string) $this->connection->fetchOne('SELECT settings FROM plugin_states WHERE id = ?', [$id]), true, flags: JSON_THROW_ON_ERROR);
    }

    private function migrate(string $version = 'latest'): void
    {
        $this->console('doctrine:migrations:migrate', $version, '--allow-no-migration');
    }

    private function console(string ...$arguments): void
    {
        $process = new Process([PHP_BINARY, $this->project.'/bin/console', ...$arguments, '--no-interaction'], $this->project, [
            'APP_ENV' => 'test', 'APP_DEBUG' => '1', 'DATABASE_URL' => 'sqlite:///'.$this->database,
        ]);
        $process->setTimeout(60);
        $process->mustRun();
        self::assertTrue($process->isSuccessful(), $process->getOutput().$process->getErrorOutput());
    }
}
