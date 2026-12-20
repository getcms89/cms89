<?php

declare(strict_types=1);

namespace App\Tests\Backups;

use Cms89\Cms\Backups\Application\ArchiveReader;
use Cms89\Cms\Backups\Application\BackupData;
use Cms89\Cms\Backups\Application\SiteBackups;
use Cms89\Cms\Backups\Contracts\BackupReviewChanged;
use Cms89\Cms\Shared\Error\UserFacingError;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;

final class SiteBackupsTest extends KernelTestCase
{
    public function testThemeChangesAndBackupAreMutuallyExclusive(): void
    {
        $files = new Filesystem();
        $directory = sys_get_temp_dir().'/cms89-backup-test-'.bin2hex(random_bytes(16));
        $locks = new LockFactory(new InMemoryStore());
        $theme = $locks->createLock('cms89.themes.manage');
        $data = $this->createMock(BackupData::class);
        $data->expects(self::once())->method('export')->willReturnCallback(static function () use ($theme): never {
            self::assertFalse($theme->acquire());
            throw new \RuntimeException('Simulated export failure.');
        });
        $backups = new SiteBackups($data, new ArchiveReader($files), $files, $locks, [], $directory);
        try {
            self::assertTrue($theme->acquire());
            try {
                $backups->export();
                self::fail('A theme change must block backup creation.');
            } catch (UserFacingError $error) {
                self::assertStringContainsString('Appearance', $error->getMessage());
            }
            $theme->release();
            try {
                $backups->export();
                self::fail('The simulated export failure must propagate.');
            } catch (\RuntimeException $error) {
                self::assertSame('Simulated export failure.', $error->getMessage());
            }
            self::assertTrue($theme->acquire());
        } finally {
            $theme->release();
            $files->remove($directory);
        }
    }

    public static function failures(): iterable
    {
        yield 'site changed at final check' => [new BackupReviewChanged(), 2];
        yield 'other restore error' => [new \RuntimeException('Restore could not finish.'), 3];
    }

    #[DataProvider('failures')]
    public function testRestoreFailureKeepsPriorRecoveryAndOnlyDiscardsTheUnusedStaleCopy(\Exception $failure, int $archiveCount): void
    {
        $files = new Filesystem();
        $directory = sys_get_temp_dir().'/cms89-backup-test-'.bin2hex(random_bytes(16));
        $data = $this->createMock(BackupData::class);
        $data->method('schema')->willReturn('test');
        $data->method('acceptsSchema')->willReturnCallback(static fn (string $hash): bool => 'test' === $hash);
        $data->method('fingerprint')->willReturn('approved');
        $data->method('export')->willReturnCallback(static fn (callable $write): array => ['content_pages' => $write('content_pages', [])]);
        $data->method('validate')->willReturn(['content_pages' => 0]);
        $data->expects(self::exactly(2))->method('restore')->willReturnOnConsecutiveCalls(null, $this->throwException($failure));
        $backups = new SiteBackups($data, new ArchiveReader($files), $files, new LockFactory(new InMemoryStore()), [], $directory);

        try {
            $archive = $backups->export();
            $priorRecovery = $backups->restore($archive, 'approved');
            try {
                $backups->restore($archive, 'approved');
                self::fail('The final restore check should fail.');
            } catch (\Exception $error) {
                self::assertSame($failure, $error);
            }
            self::assertFileExists($archive);
            self::assertFileExists($priorRecovery);
            self::assertCount($archiveCount, glob($directory.'/*.zip'));
        } finally {
            $files->remove($directory);
        }
    }
}
