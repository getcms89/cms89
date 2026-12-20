<?php

declare(strict_types=1);

namespace App\Tests\Backups;

use Cms89\Cms\Backups\Application\ArchiveReader;
use Cms89\Cms\Backups\Application\BackupData;
use Cms89\Cms\Backups\Application\RestoreReviewArchives;
use Cms89\Cms\Backups\Application\RestoreReviewUnavailable;
use Cms89\Cms\Backups\Application\SiteBackups;
use Psr\Log\NullLogger;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Clock\MockClock;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\FlockStore;

final class RestoreReviewArchivesTest extends KernelTestCase
{
    private Filesystem $files;
    private LockFactory $locks;
    private MockClock $clock;
    private RestoreReviewArchives $reviews;
    private string $root;
    private string $uploads;

    protected function setUp(): void
    {
        $this->files = new Filesystem();
        $this->root = sys_get_temp_dir().'/cms89-review-test-'.bin2hex(random_bytes(16));
        $backups = $this->root.'/archives';
        $this->uploads = $backups.'/review-uploads';
        $this->files->mkdir($this->uploads, 0o700);
        $this->locks = new LockFactory(new FlockStore($this->root));
        $this->clock = new MockClock('2026-11-28T12:00:00+00:00');
        $logger = new NullLogger();
        $data = $this->createStub(BackupData::class);
        $data->method('schema')->willReturn('test');
        $data->method('acceptsSchema')->willReturnCallback(static fn (string $hash): bool => 'test' === $hash);
        $data->method('validate')->willReturn(['content_pages' => 0]);
        $data->method('fingerprint')->willReturn('original');
        $service = new SiteBackups($data, new ArchiveReader($this->files, $logger), $this->files, $this->locks, [], $backups);
        $this->reviews = new RestoreReviewArchives($service, $this->files, $this->locks, $this->clock, $logger, $this->uploads);
    }

    protected function tearDown(): void
    {
        $this->files->remove($this->root);
        parent::tearDown();
    }

    public function testReviewLifetimeStartsWhenTheArchiveIsStaged(): void
    {
        $upload = $this->root.'/upload.zip';
        $payload = '{}';
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($upload, \ZipArchive::CREATE | \ZipArchive::EXCL));
        $zip->addFromString('content.json', $payload);
        $zip->addFromString('manifest.json', json_encode([
            'format' => 'cms89-content', 'version' => 1, 'schema' => 'test',
            'createdAt' => '2026-11-28T11:00:00+00:00', 'files' => ['content.json' => hash('sha256', $payload)],
        ], JSON_THROW_ON_ERROR));
        self::assertTrue($zip->close());
        $this->files->touch($upload, $this->clock->now()->getTimestamp() - 86400);

        $pending = $this->reviews->stage(new UploadedFile($upload, 'site.zip', test: true));
        $staged = $this->uploads.'/'.$pending['id'].'.zip';
        self::assertSame($this->clock->now()->getTimestamp() + 1800, $pending['expires']);
        self::assertSame($staged, $this->reviews->useArchive($pending, static fn (string $path): string => $path));

        $this->clock->sleep(1799);
        self::assertSame(0, $this->reviews->prune());
        $this->clock->sleep(1);
        try {
            $this->reviews->useArchive($pending, static fn (string $path): string => $path);
            self::fail('The review is unavailable at the expiry time.');
        } catch (RestoreReviewUnavailable) {
            self::assertFileExists($staged);
        }
        self::assertSame(1, $this->reviews->prune());
        self::assertFileDoesNotExist($staged);
    }

    public function testPruneSkipsActiveReviewsAndOtherFiles(): void
    {
        $oldId = str_repeat('a', 32);
        $activeId = str_repeat('b', 32);
        $old = $this->uploads.'/'.$oldId.'.zip';
        $active = $this->uploads.'/'.$activeId.'.zip';
        $fresh = $this->uploads.'/'.str_repeat('c', 32).'.zip';
        $recovery = $this->root.'/archives/'.$oldId.'.zip';
        $unknown = $this->uploads.'/other.zip';
        $link = $this->uploads.'/'.str_repeat('d', 32).'.zip';
        $cutoff = $this->clock->now()->getTimestamp() - 1800;
        foreach ([$old, $active, $recovery, $unknown] as $path) {
            $this->files->dumpFile($path, 'archive');
            $this->files->touch($path, $cutoff);
        }
        $this->files->dumpFile($fresh, 'fresh archive');
        $this->files->touch($fresh, $cutoff + 1);
        $this->files->symlink($recovery, $link);
        $lock = $this->locks->createLock('cms89.backup-review.bb');
        self::assertTrue($lock->acquire());
        try {
            self::assertSame(1, $this->reviews->prune());
            self::assertFileDoesNotExist($old);
            foreach ([$active, $fresh, $recovery, $unknown, $link] as $path) {
                self::assertFileExists($path);
            }
        } finally {
            $lock->release();
        }
        self::assertSame(1, $this->reviews->prune());
        self::assertFileDoesNotExist($active);
    }
}
