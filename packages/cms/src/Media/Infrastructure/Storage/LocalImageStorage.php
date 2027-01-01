<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Infrastructure\Storage;

use Cms89\Cms\Media\Domain\ImageStorage;
use Cms89\Cms\Media\Domain\StoredImage;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Filesystem\Filesystem;

#[AsAlias(ImageStorage::class)]
final readonly class LocalImageStorage implements ImageStorage
{
    public function __construct(
        private Filesystem $filesystem,
        #[Autowire('%kernel.project_dir%/var/images_%kernel.environment%')]
        private string $directory,
    ) {
    }

    public function store(string $temporaryPath): StoredImage
    {
        $size = @getimagesize($temporaryPath);
        $extension = match ($size['mime'] ?? '') {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            default => throw new UserFacingError('Choose a JPEG, PNG, or WebP image.'),
        };
        $bytes = filesize($temporaryPath);
        if ($bytes > 2000000 || $size[0] * $size[1] > 20000000) {
            throw new UserFacingError('Images must be below 2 MB and 20 megapixels.');
        }
        $blobKey = hash_file('sha256', $temporaryPath).'.'.$extension;
        $path = $this->directory.'/'.$blobKey;
        $created = !is_file($path);
        $this->filesystem->dumpFile($path, file_get_contents($temporaryPath));

        return new StoredImage($blobKey, $path, $size['mime'], $size[0], $size[1], $bytes, new \DateTimeImmutable(), $created);
    }

    public function exists(string $blobKey): bool
    {
        return 1 === preg_match('/^[a-f0-9]{64}\.(jpg|png|webp)$/D', $blobKey) && is_file($this->directory.'/'.$blobKey);
    }

    public function find(string $blobKey): ?StoredImage
    {
        if (!$this->exists($blobKey)) {
            return null;
        }
        $path = $this->directory.'/'.$blobKey;
        $size = @getimagesize($path);
        if (false === $size || !in_array($size['mime'], ['image/jpeg', 'image/png', 'image/webp'], true)) {
            return null;
        }

        return new StoredImage($blobKey, $path, $size['mime'], $size[0], $size[1], filesize($path), new \DateTimeImmutable('@'.filemtime($path)));
    }

    public function remove(string $blobKey): void
    {
        if (preg_match('/^[a-f0-9]{64}\.(jpg|png|webp)$/D', $blobKey)) {
            $this->filesystem->remove($this->directory.'/'.$blobKey);
        }
    }

    public function existing(): iterable
    {
        if (!is_dir($this->directory)) {
            return;
        }
        foreach (new \DirectoryIterator($this->directory) as $entry) {
            if (!$entry->isFile()) {
                continue;
            }
            $file = $this->find($entry->getFilename());
            if (null !== $file) {
                yield $file;
            }
        }
    }
}
