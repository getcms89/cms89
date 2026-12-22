<?php

declare(strict_types=1);

namespace App\Tests\Backups;

use Cms89\Cms\Backups\Application\ArchiveReader;
use Cms89\Cms\Backups\Contracts\BackupReviewChanged;
use Cms89\Cms\Shared\Error\UserFacingError;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Filesystem\Exception\IOException;
use Symfony\Component\Filesystem\Filesystem;

final class ArchiveReaderTest extends KernelTestCase
{
    private string $archive;

    protected function setUp(): void
    {
        $this->archive = tempnam(sys_get_temp_dir(), 'cms89-archive-');
    }

    protected function tearDown(): void
    {
        unlink($this->archive);
        parent::tearDown();
    }

    public function testUnsupportedVersionIsRejectedBeforeRestore(): void
    {
        TestArchive::write($this->archive, 1);

        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('archive format is not supported');
        (new ArchiveReader(new Filesystem()))->read($this->archive, static fn () => self::fail('Unsupported archive reached restore.'));
    }

    public function testLocalRestoreChecksItsOwnExpansionLimitBeforeCallingTheReader(): void
    {
        TestArchive::write($this->archive);
        $reader = new ArchiveReader(new Filesystem(), maxLocalBytes: 1);

        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('local archive exceeds its expanded size limit');
        $reader->read($this->archive, static fn () => self::fail('Oversized archive reached restore.'), uploaded: false);
    }

    public function testCleanupFailureDoesNotHideASuccessfulResult(): void
    {
        TestArchive::write($this->archive);
        $reader = $this->readerWithFailedCleanup();

        self::assertSame('recovery.zip', $reader->read($this->archive, static fn (): string => 'recovery.zip'));
    }

    public function testCleanupFailureDoesNotReplaceTheOriginalRestoreError(): void
    {
        TestArchive::write($this->archive);
        $reader = $this->readerWithFailedCleanup();

        $this->expectException(BackupReviewChanged::class);
        $reader->read($this->archive, static fn () => throw new BackupReviewChanged());
    }

    private function readerWithFailedCleanup(): ArchiveReader
    {
        $error = new IOException('Simulated cleanup failure.');
        $files = $this->createPartialMock(Filesystem::class, ['remove']);
        $files->expects(self::once())->method('remove')->willReturnCallback(static function (string $path) use ($error): never {
            (new Filesystem())->remove($path);

            throw $error;
        });
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects(self::once())->method('warning')->with('Could not remove unpacked backup files.', ['exception' => $error]);

        return new ArchiveReader($files, $logger);
    }
}
