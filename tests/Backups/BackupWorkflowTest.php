<?php

declare(strict_types=1);

namespace App\Tests\Backups;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Backups\Application\BackupData;
use Cms89\Cms\Backups\Application\SiteBackups;
use Cms89\Cms\Backups\Contracts\BackupReviewChanged;
use Cms89\Cms\Backups\Contracts\RetainedMediaAssets;
use Cms89\Cms\Backups\Infrastructure\DoctrineBackupData;
use Cms89\Cms\Blog\Application\ManageSeries;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\EditConflict;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Contracts\PublishedPages;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Mcp\Application\Connections;
use Cms89\Cms\Mcp\Domain\Action;
use Cms89\Cms\Mcp\Domain\McpStore;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Cms89\Cms\Publishing\Domain\PublicationRepository;
use Cms89\Cms\Publishing\Domain\PublicationStatus;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\DriverException as DbalException;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class BackupWorkflowTest extends WebTestCase
{
    private array $cleanup = [];

    protected function tearDown(): void
    {
        foreach ($this->cleanup as $path) {
            if (is_file($path)) {
                unlink($path);
            }
        }parent::tearDown();
    }

    private function doc(string $text): array
    {
        return ['type' => 'doc', 'version' => 1, 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }

    private function archive(): string
    {
        $path = self::getContainer()->get(SiteBackups::class)->export();
        $this->cleanup[] = $path;

        return $path;
    }

    public function testRestoringDeletedPageCannotReuseAnOpenEditorsVersion(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $pages = self::getContainer()->get(PageEditor::class);
        $repo = self::getContainer()->get(PageRepository::class);
        $data = self::getContainer()->get(BackupData::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'First', 'original', $this->doc('First'));
        $archive = $data->export(static fn (string $table, iterable $rows): array => iterator_to_array($rows, false));
        $open = $pages->save($page->id, $page->version, 'Second', 'original', $page->document);
        $repo->remove($repo->find($page->id));
        $data->restore($archive, $data->fingerprint());
        self::assertGreaterThan($open->version, $pages->get($page->id)->version);
        $this->expectException(EditConflict::class);
        $pages->save($page->id, $open->version, 'Stale', 'original', $page->document);
    }

    public function testReconfiguringAfterAnEmptyRestoreRejectsTheOldModerationForm(): void
    {
        self::bootKernel();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $data = self::getContainer()->get(BackupData::class);
        $settings = self::getContainer()->get(\Cms89\Cms\Comments\Application\ManageCommentSettings::class);
        $empty = $data->export(static fn (string $table, iterable $rows): array => iterator_to_array($rows, false));
        $settings->configure(false, 0);
        $old = $settings->get();
        $data->restore($empty, $data->fingerprint());
        $settings->configure(true, 0);
        self::assertGreaterThan($old->version, $settings->get()->version);
        $this->expectException(\Cms89\Cms\Comments\Application\CommentConflict::class);
        $settings->configure(false, $old->version);
    }

    public function testRestoredCancelledScheduleRejectsTheOldRevision(): void
    {
        self::bootKernel();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'First', 'original', $this->doc('First'));
        $workflow = self::getContainer()->get(PublicationWorkflow::class);
        $data = self::getContainer()->get(BackupData::class);
        $first = $workflow->schedule('page', $page->id, $page->version, new \DateTimeImmutable('+1 day'))['schedule'];
        $archive = $data->export(static fn (string $table, iterable $rows): array => iterator_to_array($rows, false));
        $later = $workflow->schedule('page', $page->id, $page->version, new \DateTimeImmutable('+2 days'), $first['revision'])['schedule'];
        $workflow->cancel('page', $page->id, $later['revision']);
        $data->restore($archive, $data->fingerprint());
        $this->expectException(\Cms89\Cms\Publishing\Contracts\ScheduleConflict::class);
        $workflow->cancel('page', $page->id, $later['revision']);
    }

    public function testRecreationSeesVersionsRetiredAfterTheTransactionStarted(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $db = $em->getConnection();
        if ($db->getDatabasePlatform() instanceof SQLitePlatform) {
            self::markTestSkipped('Requires concurrent server transactions.');
        }
        TestDatabase::reset($em);
        $other = DriverManager::getConnection($db->getParams());
        $db->beginTransaction();
        try {
            $db->fetchOne('SELECT COUNT(*) FROM content_pages');
            (new \Cms89\Cms\Shared\Persistence\RetiredVersions($other))->remember('content_pages', 7);
            $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'New', 'new-page', $this->doc('New'));
            self::assertGreaterThan(7, $page->version);
        } finally {
            $db->rollBack();
            $other->close();
        }
    }

    public function testServerExportSeesOneSnapshotAndRestoreExcludesConcurrentWrites(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $db = $em->getConnection();
        if ($db->getDatabasePlatform() instanceof SQLitePlatform) {
            self::markTestSkipped('Exercises PostgreSQL and InnoDB isolation.');
        }
        TestDatabase::reset($em);
        $other = DriverManager::getConnection($db->getParams());
        $other->executeStatement($db->getDatabasePlatform() instanceof PostgreSQLPlatform ? "SET lock_timeout = '500ms'" : 'SET innodb_lock_wait_timeout = 1');
        $post = self::getContainer()->get(PostEditor::class)->save(bin2hex(random_bytes(16)), 0, 'First', 'original', $this->doc('First'));
        $probe = new class($other) implements RetainedMediaAssets {
            public bool $blocked = false;

            public function __construct(private Connection $writer)
            {
            }

            public function assetIds(): iterable
            {
                try {
                    $this->writer->executeStatement("UPDATE blog_posts SET title = 'Race'");
                } catch (DbalException $error) {
                    if (!in_array($error->getSQLState(), ['55P03', 'HY000'], true)) {
                        throw $error;
                    }
                    $this->blocked = true;
                }

                return [];
            }
        };
        $data = new DoctrineBackupData($em, [$probe]);
        try {
            $archive = $data->export(static function (string $table, iterable $rows) use ($other, $post): array {
                $values = iterator_to_array($rows, false);
                if ('content_pages' === $table) {
                    $other->update('blog_posts', ['title' => 'Second'], ['id' => $post->id]);
                }

                return $values;
            });
            self::assertSame('First', $archive['blog_posts'][0]['title']);
            self::assertSame('Second', $db->fetchOne('SELECT title FROM blog_posts'));
            $data->restore($archive, $data->fingerprint());
            self::assertTrue($probe->blocked);
            self::assertSame('First', $db->fetchOne('SELECT title FROM blog_posts'));
        } finally {
            $other->close();
        }
    }

    public function testRoundTripRestoresContentAndMediaWhilePreservingAccountsAndPluginSecrets(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $owner = self::getContainer()->get(ManageUsers::class)->create('backup@example.test', 'test-password-123', 'admin');
        $connection = self::getContainer()->get(Connections::class)->create($owner->id, 'Backup test', ['read'])['connection'];
        $receipts = self::getContainer()->get(McpStore::class);
        $action = new Action($connection, 'fixture-request', hash('sha256', 'fixture'), 'fixture-tool', [], new \DateTimeImmutable());
        $receipts->record($action);
        $media = self::getContainer()->get(MediaLibrary::class);
        $tmp = tempnam(sys_get_temp_dir(), 'backup-image-');
        $img = imagecreatetruecolor(15, 12);
        imagepng($img, $tmp);
        imagedestroy($img);
        try {
            $image = $media->upload($tmp, 'Original.png');
        } finally {
            unlink($tmp);
        }
        $original = $media->binary($image->id)->path;
        $pages = self::getContainer()->get(PageEditor::class);
        $doc = $this->doc('Original public body');
        $doc['content'][] = ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$image->id, 'alt' => 'Archive photo']];
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Original page', 'archived-page', $doc);
        $page = $pages->publish($page->id, $page->version);
        $series = self::getContainer()->get(ManageSeries::class)->save(null, 0, 'Archive series', '', '');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A draft', 'archived-draft', $this->doc('PRIVATE saved body'), reading: ['seriesId' => $series['id'], 'showToc' => true]);
        $workflow = self::getContainer()->get(PublicationWorkflow::class);
        $workflow->schedule('post', $post->id, $post->version, new \DateTimeImmutable('+1 day'));
        $workflow->shareIfCurrent('page', $page->id, $page->version, 7, null);
        $archive = $this->archive();
        $zip = new \ZipArchive();
        $zip->open($archive);
        $manifest = json_decode($zip->getFromName('manifest.json'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame(2, $manifest['version']);
        foreach (['evergreen', 'mosaic'] as $id) {
            $version = self::getContainer()->get(ThemeCatalog::class)->get($id)->version;
            self::assertTrue(version_compare($version, '1.8.0', '>'), $id);
            self::assertArrayHasKey("themes/$id/$version/theme.json", $manifest['files']);
        }
        self::assertArrayNotHasKey('tables/identity_users.ndjson', $manifest['files']);
        self::assertArrayNotHasKey('tables/mcp_connections.ndjson', $manifest['files']);
        self::assertArrayNotHasKey('tables/mcp_actions.ndjson', $manifest['files']);
        self::assertArrayNotHasKey('tables/plugin_states.ndjson', $manifest['files']);
        self::assertArrayNotHasKey('tables/publishing_previews.ndjson', $manifest['files']);
        self::assertNotFalse($zip->locateName('media/'.basename($original)));
        $zip->close();
        $page = $pages->save($page->id, $page->version, 'Later title', $page->slug, $this->doc('Later text'));
        $pages->publish($page->id, $page->version);
        $currentVersion = $pages->get($page->id)->version;
        (self::getContainer()->get(CreateAdministrator::class))('new-admin@example.test', 'new-password-123');
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('contact-form', $plugins->get('contact-form')->version);
        $usersBefore = $em->getConnection()->fetchAllAssociative('SELECT * FROM identity_users ORDER BY id');
        $pluginBefore = $em->getConnection()->fetchAllAssociative('SELECT * FROM plugin_states ORDER BY id');
        unlink($original);
        $backups = self::getContainer()->get(SiteBackups::class);
        $review = $backups->review($archive);
        // The automatic recovery copy requires current originals, just like an export.
        file_put_contents($original, $zipBytes = $this->bytes($archive, 'media/'.basename($original)));
        $recovery = $backups->restore($archive, $review['fingerprint']);
        $this->cleanup[] = $recovery;
        self::assertFileExists($recovery);
        self::assertSame($zipBytes, file_get_contents($original));
        self::assertSame('Original page', $pages->get($page->id)->title);
        self::assertGreaterThan($currentVersion, $pages->get($page->id)->version);
        self::assertSame('Original page', self::getContainer()->get(PublishedPages::class)->bySlug('archived-page')->title);
        self::assertSame($usersBefore, $em->getConnection()->fetchAllAssociative('SELECT * FROM identity_users ORDER BY id'));
        self::assertSame($action->id, $receipts->action($connection->id, 'fixture-request')?->id);
        self::assertSame($connection->id, $receipts->byTokenHash($connection->tokenHash)?->id);
        self::assertSame($pluginBefore, $em->getConnection()->fetchAllAssociative('SELECT * FROM plugin_states ORDER BY id'));
        self::assertSame(PublicationStatus::Paused, self::getContainer()->get(PublicationRepository::class)->schedule('post', $post->id)->status);
        self::assertNull($workflow->state('page', $page->id)['preview']);
        self::assertSame($series['id'], $posts->get($post->id)->reading['seriesId']);
        $recoveryReview = $backups->review($recovery);
        self::assertSame(1, $recoveryReview['counts']['content_pages']);
    }

    private function bytes(string $archive, string $name): string
    {
        $z = new \ZipArchive();
        $z->open($archive);
        $s = $z->getFromName($name);
        $z->close();

        return $s;
    }

    public function testRestoreIntoAnEmptyInstallationRecreatesMissingMediaOriginals(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $media = self::getContainer()->get(MediaLibrary::class);
        $tmp = tempnam(sys_get_temp_dir(), 'restore-original-');
        $image = imagecreatetruecolor(17, 13);
        imagepng($image, $tmp);
        imagedestroy($image);
        try {
            $asset = $media->upload($tmp, 'Recovered.png');
        } finally {
            unlink($tmp);
        }
        $original = $media->binary($asset->id)->path;
        $bytes = file_get_contents($original);
        $archive = $this->archive();
        TestDatabase::reset($em);
        unlink($original);
        (self::getContainer()->get(CreateAdministrator::class))('destination@example.test', 'new-password-123');
        $backup = self::getContainer()->get(SiteBackups::class);
        $review = $backup->review($archive);
        $this->cleanup[] = $backup->restore($archive, $review['fingerprint']);
        self::assertSame($bytes, file_get_contents($original));
        self::assertNotNull($media->find($asset->id));
        self::assertSame('destination@example.test', $em->getConnection()->fetchOne('SELECT email FROM identity_users'));
    }

    public function testDamagedAndUnsafeArchivesCannotChangeTheSiteAndStaleReviewsAreRejected(): void
    {
        self::bootKernel();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $pages = self::getContainer()->get(PageEditor::class);
        $p = $pages->save(bin2hex(random_bytes(16)), 0, 'Keep me', 'keep-me', $this->doc('Keep this content'));
        $archive = $this->archive();
        $backups = self::getContainer()->get(SiteBackups::class);
        $review = $backups->review($archive);
        $pages->save($p->id, $p->version, 'Newer title', $p->slug, $p->document);
        try {
            $backups->restore($archive, $review['fingerprint']);
            self::fail('A stale review must fail.');
        } catch (BackupReviewChanged $e) {
            self::assertStringContainsString('changed since the review', $e->getMessage());
        }
        $data = self::getContainer()->get(BackupData::class);
        $tables = $data->export(static fn (string $table, iterable $rows): array => iterator_to_array($rows, false));
        try {
            $data->restore($tables, $review['fingerprint']);
            self::fail('The restore transaction must also reject a stale review.');
        } catch (BackupReviewChanged) {
            self::assertSame('Newer title', $pages->get($p->id)->title);
        }
        $zip = new \ZipArchive();
        $zip->open($archive);
        $zip->addFromString('../escape.txt', 'bad');
        $zip->close();
        try {
            $backups->review($archive);
            self::fail('Unsafe paths must fail.');
        } catch (UserFacingError $e) {
            self::assertStringContainsString('unsafe', $e->getMessage());
        }
        $safe = $this->archive();
        $zip->open($safe);
        $zip->addFromString('tables/content_pages.ndjson', '{}');
        $zip->close();
        try {
            $backups->review($safe);
            self::fail('Checksum mismatch must fail.');
        } catch (UserFacingError $e) {
            self::assertStringContainsString('checksum', $e->getMessage());
        }
        self::assertSame('Newer title', $pages->get($p->id)->title);
    }

    public function testExistingVersionOneArchiveCanStillBeReviewedAndRestored(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        if (!$em->getConnection()->getDatabasePlatform() instanceof SQLitePlatform) {
            self::markTestSkipped('The fixture was exported from SQLite; archives restore into the same kind of database.');
        }
        TestDatabase::reset($em);
        // Exported by d98a7a8 from a site with one published page and no bundled files.
        $archive = __DIR__.'/fixtures/content-v1.zip';
        $backups = self::getContainer()->get(SiteBackups::class);
        $review = $backups->review($archive);
        self::assertSame(1, $review['counts']['content_pages']);
        $this->cleanup[] = $backups->restore($archive, $review['fingerprint']);
        $page = self::getContainer()->get(PublishedPages::class)->bySlug('earlier');
        self::assertSame('Earlier edition', $page->title);
        self::assertSame('Earlier text', $page->content);
    }

    public function testAdminCanDownloadReviewAndRestoreWithPasswordAndCsrfProtection(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('restore@example.test', 'test-password-123');
        $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'Restore me', 'restore-me', $this->doc('Saved content'));
        $archive = $this->archive();
        $browser->request('GET', '/admin/backups');
        self::assertResponseRedirects('http://localhost/login');
        $browser->request('GET', '/login');
        $browser->submitForm('Sign in', ['_username' => 'restore@example.test', '_password' => 'test-password-123']);
        $browser->request('GET', '/admin/backups');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[aria-current="page"][href="/admin/backups"]');
        $browser->request('POST', '/admin/backups/export');
        self::assertResponseStatusCodeSame(403);
        $browser->request('GET', '/admin/backups');
        $browser->submitForm('Review archive', ['restore_upload[archive]' => $archive]);
        self::assertResponseStatusCodeSame(303);
        $browser->followRedirect();
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main', 'Replace site content');
        $browser->submitForm('Restore content', ['restore_confirm[confirm]' => '1', 'restore_confirm[password]' => 'wrong']);
        self::assertResponseStatusCodeSame(422);
        $browser->submitForm('Restore content', ['restore_confirm[confirm]' => '1', 'restore_confirm[password]' => 'test-password-123']);
        self::assertResponseStatusCodeSame(303);
        $browser->followRedirect();
        self::assertSelectorTextContains('main', 'Content restored');
        self::assertSame('Restore me', self::getContainer()->get(PageEditor::class)->get($page->id)->title);
        $link = $browser->getCrawler()->selectLink('Download recovery archive →')->link();
        $browser->click($link);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'application/zip');
    }
}
