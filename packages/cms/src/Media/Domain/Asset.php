<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Domain;

use Cms89\Cms\Media\Contracts\ExternalVideo;
use Cms89\Cms\Shared\Error\UserFacingError;

final class Asset
{
    private string $searchName;
    private string $scope = 'site';
    private string $title = '';
    private string $alt = '';
    private string $caption = '';
    private ?string $searchText = null;
    private int $version = 1;
    private bool $archived = false;
    private ?\DateTimeImmutable $updatedAt = null;
    private \DateTimeImmutable $createdAt;

    public function __construct(
        private string $id,
        private ?string $blobKey,
        private string $name,
        private string $mimeType,
        private int $width,
        private int $height,
        private int $bytes,
        private ?string $folderId = null,
        ?\DateTimeImmutable $createdAt = null,
        private ?string $sourceUrl = null,
    ) {
        $extension = match ($mimeType) {
            'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp',
            'application/pdf' => 'pdf', 'video/youtube', 'video/vimeo' => 'vid',
            default => throw new UserFacingError('Invalid media type.'),
        };
        if (!preg_match('/^[a-f0-9]{64}\.'.$extension.'$/D', $id)) {
            throw new UserFacingError('Invalid media identifier.');
        }
        if ('vid' === $extension) {
            $video = ExternalVideo::fromUrl($sourceUrl ?? '');
            if ($id !== $video->id() || 'video/'.$video->provider !== $mimeType || null !== $blobKey || 0 !== $width || 0 !== $height || 0 !== $bytes) {
                throw new UserFacingError('Invalid video metadata.');
            }
            $this->sourceUrl = $video->sourceUrl;
        } elseif (null !== $sourceUrl || null === $blobKey || !preg_match('/^[a-f0-9]{64}\.'.$extension.'$/D', $blobKey)
            || $bytes < 1 || ('pdf' === $extension ? 0 !== $width || 0 !== $height : $width < 1 || $height < 1)) {
            throw new UserFacingError('Invalid media metadata.');
        }
        $this->name = self::normalizeName($name);
        $this->searchName = mb_strtolower($this->name);
        $this->createdAt = $createdAt ?? new \DateTimeImmutable();
        $this->move($folderId);
    }

    public static function normalizeName(string $name): string
    {
        $name = basename(str_replace('\\', '/', $name));
        $name = mb_substr(trim(preg_replace('/[\x00-\x1f\x7f]/u', '', $name) ?? ''), 0, 200);
        if ('' === $name || mb_strlen($name) > 200) {
            throw new UserFacingError('Media names must contain 1 to 200 characters.');
        }

        return $name;
    }

    public function move(?string $folderId): void
    {
        if (null !== $folderId && !preg_match('/^[a-f0-9]{32}$/D', $folderId)) {
            throw new UserFacingError('Choose a valid media collection.');
        }
        $this->folderId = $folderId;
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function update(string $name, string $alt, string $caption): void
    {
        $name = trim($name);
        $alt = trim($alt);
        $caption = trim($caption);
        if ('' === $name || mb_strlen($name) > 200 || preg_match('/[\x00-\x1f\x7f]/u', $name)
            || mb_strlen($alt) > 500 || mb_strlen($caption) > 1000 || str_contains($alt.$caption, "\0")) {
            throw new UserFacingError('Use a name of 1 to 200 characters, alternative text up to 500 characters, and a caption up to 1,000 characters.');
        }
        if ('image' !== $this->getKind() && '' !== $alt) {
            throw new UserFacingError('Alternative text is available for images only.');
        }
        $this->title = $name;
        $this->alt = $alt;
        $this->caption = $caption;
        $this->searchName = mb_strtolower($name);
        $this->searchText = mb_strtolower(implode("\n", [$name, $this->name, $alt, $caption]));
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function setArchived(bool $archived): void
    {
        $this->archived = $archived;
        // Even an explicit no-op must check the expected version under concurrency.
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function getDisplayName(): string
    {
        return '' === $this->title ? $this->name : $this->title;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getAlt(): string
    {
        return $this->alt;
    }

    public function getCaption(): string
    {
        return $this->caption;
    }

    public function startAfter(int $retiredVersion): void
    {
        $this->version = max($this->version, $retiredVersion + 1);
    }

    public function getVersion(): int
    {
        return $this->version;
    }

    public function isArchived(): bool
    {
        return $this->archived;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt ?? $this->createdAt;
    }

    public function getId(): string
    {
        return $this->id;
    }

    public function getBlobKey(): ?string
    {
        return $this->blobKey;
    }

    public function getSourceUrl(): ?string
    {
        return $this->sourceUrl;
    }

    public function getKind(): string
    {
        return null !== $this->sourceUrl ? 'video' : ('application/pdf' === $this->mimeType ? 'document' : 'image');
    }

    public function getSearchText(): ?string
    {
        return $this->searchText;
    }

    public function getSearchName(): string
    {
        return $this->searchName;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getMimeType(): string
    {
        return $this->mimeType;
    }

    public function getWidth(): int
    {
        return $this->width;
    }

    public function getHeight(): int
    {
        return $this->height;
    }

    public function getBytes(): int
    {
        return $this->bytes;
    }

    public function getFolderId(): ?string
    {
        return $this->folderId;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getScope(): string
    {
        return $this->scope;
    }
}
