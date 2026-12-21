<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Infrastructure\Storage;

use Cms89\Cms\Media\Domain\DocumentStorage;
use Cms89\Cms\Media\Domain\StoredDocument;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Filesystem\Filesystem;

#[AsAlias(DocumentStorage::class)]
final readonly class LocalDocumentStorage implements DocumentStorage
{
    public const MAX_BYTES = 10000000;

    public function __construct(
        private Filesystem $filesystem,
        #[Autowire('%kernel.project_dir%/var/files_%kernel.environment%')]
        private string $directory,
    ) {
    }

    public function store(string $temporaryPath): StoredDocument
    {
        $bytes = is_file($temporaryPath) ? filesize($temporaryPath) : false;
        if (false === $bytes || $bytes < 1 || $bytes > self::MAX_BYTES) {
            throw new UserFacingError('Choose a PDF below 10 MB.');
        }
        $head = file_get_contents($temporaryPath, false, null, 0, 8);
        $tail = file_get_contents($temporaryPath, false, null, max(0, $bytes - 1024));
        if (false === $head || !str_starts_with($head, '%PDF-') || false === $tail || !str_contains($tail, '%%EOF')
            || 'application/pdf' !== (new \finfo(FILEINFO_MIME_TYPE))->file($temporaryPath)) {
            throw new UserFacingError('Choose a valid PDF document.');
        }
        $blobKey = hash_file('sha256', $temporaryPath).'.pdf';
        $path = $this->directory.'/'.$blobKey;
        $created = !is_file($path);
        $this->filesystem->dumpFile($path, file_get_contents($temporaryPath));

        return new StoredDocument($blobKey, $path, 'application/pdf', $bytes, new \DateTimeImmutable(), $created);
    }

    public function remove(string $blobKey): void
    {
        if (preg_match('/^[a-f0-9]{64}\.pdf$/D', $blobKey)) {
            $this->filesystem->remove($this->directory.'/'.$blobKey);
        }
    }

    public function find(string $blobKey): ?StoredDocument
    {
        if (!preg_match('/^[a-f0-9]{64}\.pdf$/D', $blobKey)) {
            return null;
        }
        $path = $this->directory.'/'.$blobKey;
        if (!is_file($path)) {
            return null;
        }

        return new StoredDocument($blobKey, $path, 'application/pdf', filesize($path), new \DateTimeImmutable('@'.filemtime($path)));
    }
}
