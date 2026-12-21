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
    private const ARCHIVE = __DIR__.'/fixtures/content-v1.zip';

    public function testLocalRestoreChecksItsOwnExpansionLimitBeforeCallingTheReader(): void
    {
        $reader = new ArchiveReader(new Filesystem(), maxLocalBytes: 1);

        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('local archive exceeds its expanded size limit');
        $reader->read(self::ARCHIVE, static fn () => self::fail('Oversized archive reached restore.'), uploaded: false);
    }

    public function testCleanupFailureDoesNotHideASuccessfulResult(): void
    {
        $reader = $this->readerWithFailedCleanup();

        self::assertSame('recovery.zip', $reader->read(self::ARCHIVE, static fn (): string => 'recovery.zip'));
    }

    public function testCleanupFailureDoesNotReplaceTheOriginalRestoreError(): void
    {
        $reader = $this->readerWithFailedCleanup();

        $this->expectException(BackupReviewChanged::class);
        $reader->read(self::ARCHIVE, static fn () => throw new BackupReviewChanged());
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
