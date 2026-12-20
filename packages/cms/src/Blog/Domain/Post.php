<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Domain;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\JsonValue;

final class Post
{
    private string $id;
    private string $title;
    private string $slug;
    private array $document;
    private string $text;
    private string $excerpt = '';
    private array $seo = [];
    private array $publishedSeo = [];
    private ?string $seriesId = null;
    private ?string $publishedSeriesId = null;
    private bool $showToc = false;
    private bool $publishedShowToc = false;
    private array $taxonomyIds = [];
    private array $publishedTaxonomyIds = [];
    private ?array $featuredImage = null;
    private ?array $publishedFeaturedImage = null;
    private bool $showTitle = true;
    private bool $showDate = true;
    private ?string $publishedTitle = null;
    private ?string $publishedSlug = null;
    private ?array $publishedDocument = null;
    private ?string $publishedText = null;
    private ?string $publishedExcerpt = null;
    private bool $publishedShowTitle = true;
    private bool $publishedShowDate = true;
    private int $version = 1;
    private PostStatus $status = PostStatus::Draft;
    private \DateTimeImmutable $createdAt;
    private \DateTimeImmutable $updatedAt;
    private ?\DateTimeImmutable $publishedAt = null;
    private ?\DateTimeImmutable $publishedUpdatedAt = null;

    /** The application supplies a document normalized by the shared content format. */
    public function __construct(
        string $id,
        string $title,
        string $slug,
        array $document,
        string $text,
        bool $showTitle = true,
        bool $showDate = true,
        string $excerpt = '',
        ?array $featuredImage = null,
    ) {
        if (!preg_match('/^[a-f0-9]{32}$/D', $id)) {
            throw new UserFacingError('Invalid post ID.');
        }
        $this->id = $id;
        $this->createdAt = new \DateTimeImmutable();
        $this->revise($title, $slug, $document, $text, $showTitle, $showDate, $excerpt, $featuredImage);
    }

    public function revise(
        string $title,
        string $slug,
        array $document,
        string $text,
        bool $showTitle,
        bool $showDate,
        string $excerpt,
        ?array $featuredImage = null,
    ): void {
        $title = trim($title);
        $slug = trim($slug);
        $excerpt = trim($excerpt);
        if ('' === $title || mb_strlen($title) > 200) {
            throw new UserFacingError('A title must contain between 1 and 200 characters.');
        }
        if (strlen($slug) > 160 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) {
            throw new UserFacingError('Use up to 160 lowercase letters, numbers, and single hyphens for the URL.');
        }
        if (mb_strlen($excerpt) > 500) {
            throw new UserFacingError('Use up to 500 characters for the excerpt.');
        }
        $this->title = $title;
        $this->slug = $slug;
        $this->document = $document;
        $this->text = $text;
        $this->showTitle = $showTitle;
        $this->showDate = $showDate;
        $this->excerpt = $excerpt;
        $this->featuredImage = $featuredImage;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /** The application normalizes metadata before this domain boundary. */
    public function setSeo(array $seo): void
    {
        if ($seo !== $this->seo) {
            $this->seo = $seo;
            $this->updatedAt = new \DateTimeImmutable();
        }
    }

    public function setTaxonomyIds(array $ids): void
    {
        if (!array_is_list($ids) || count($ids) > 50) {
            throw new UserFacingError('Choose up to 50 categories and tags.');
        }
        foreach ($ids as $id) {
            if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/D', $id)) {
                throw new UserFacingError('Choose valid categories and tags.');
            }
        }
        $ids = array_values(array_unique($ids));
        sort($ids);
        if ($ids !== $this->taxonomyIds) {
            $this->taxonomyIds = $ids;
            $this->updatedAt = new \DateTimeImmutable();
        }
    }

    public function getSeo(): array
    {
        return $this->seo;
    }

    public function getPublishedSeo(): array
    {
        return $this->publishedSeo;
    }

    public function getTaxonomyIds(): array
    {
        return $this->taxonomyIds;
    }

    public function getPublishedTaxonomyIds(): array
    {
        return $this->publishedTaxonomyIds;
    }

    public function setReading(array $options): void
    {
        $options = ReadingOptions::normalize($options);
        $this->seriesId = $options['seriesId'];
        $this->showToc = $options['showToc'];
    }

    public function getReading(): array
    {
        return ['seriesId' => $this->seriesId, 'showToc' => $this->showToc];
    }

    public function getPublishedReading(): array
    {
        return ['seriesId' => $this->publishedSeriesId, 'showToc' => $this->publishedShowToc];
    }

    public function draftSnapshot(): PostSnapshot
    {
        return new PostSnapshot(
            $this->title, $this->slug, $this->document, $this->text, $this->showTitle, $this->showDate,
            $this->excerpt, $this->featuredImage, $this->taxonomyIds, $this->seo, $this->getReading(),
        );
    }

    /** Publishes an earlier snapshot, such as a scheduled one, and keeps the current draft. */
    public function publishSnapshot(PostSnapshot $snapshot, ?\DateTimeImmutable $at = null): void
    {
        $draft = $this->draftSnapshot();
        try {
            $this->restore($snapshot);
            $this->publish($at);
        } finally {
            $this->restore($draft);
        }
    }

    private function restore(PostSnapshot $snapshot): void
    {
        $this->revise(
            $snapshot->title, $snapshot->slug, $snapshot->document, $snapshot->text, $snapshot->showTitle,
            $snapshot->showDate, $snapshot->excerpt, $snapshot->featuredImage,
        );
        $this->setSeo($snapshot->seo);
        $this->setTaxonomyIds($snapshot->taxonomyIds);
        $this->setReading($snapshot->reading);
    }

    public function publish(?\DateTimeImmutable $at = null, bool $minor = false): void
    {
        if ('' === trim($this->text)) {
            throw new UserFacingError('Add some content before publishing.');
        }
        $first = null === $this->publishedAt;
        $changed = $this->hasUnpublishedChanges();
        $this->publishedSeo = $this->seo;
        $this->publishedTaxonomyIds = $this->taxonomyIds;
        $this->publishedSeriesId = $this->seriesId;
        $this->publishedShowToc = $this->showToc;
        $this->publishedTitle = $this->title;
        $this->publishedSlug = $this->slug;
        $this->publishedDocument = $this->document;
        $this->publishedText = $this->text;
        $this->publishedExcerpt = $this->excerpt;
        $this->publishedFeaturedImage = $this->featuredImage;
        $this->publishedShowTitle = $this->showTitle;
        $this->publishedShowDate = $this->showDate;
        $this->status = PostStatus::Published;
        $this->publishedAt ??= $at ?? new \DateTimeImmutable();
        // A fresh object also signals a publication to DoctrinePostRepository when the visible date stays put.
        $this->publishedUpdatedAt = !$first && $changed && !$minor
            ? new \DateTimeImmutable()
            : clone ($this->publishedUpdatedAt ?? $this->publishedAt);
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function unpublish(): void
    {
        $this->status = PostStatus::Draft;
        $this->publishedAt = null;
        $this->publishedUpdatedAt = null;
        $this->publishedTitle = $this->publishedSlug = $this->publishedText = $this->publishedExcerpt = null;
        $this->publishedDocument = null;
        $this->publishedFeaturedImage = null;
        $this->publishedSeo = [];
        $this->publishedTaxonomyIds = [];
        $this->publishedSeriesId = null;
        $this->publishedShowToc = false;
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function hasUnpublishedChanges(?PostSnapshot $candidate = null): bool
    {
        if (PostStatus::Published !== $this->status) {
            return false;
        }
        $candidate ??= $this->draftSnapshot();

        return $candidate->reading !== $this->getPublishedReading()
            || !JsonValue::equals($candidate->seo, $this->publishedSeo)
            || $candidate->taxonomyIds !== $this->publishedTaxonomyIds
            || $candidate->title !== $this->publishedTitle
            || $candidate->slug !== $this->publishedSlug
            || !JsonValue::equals($candidate->document, $this->publishedDocument)
            || $candidate->excerpt !== $this->publishedExcerpt
            || !JsonValue::equals($candidate->featuredImage, $this->publishedFeaturedImage)
            || $candidate->showTitle !== $this->publishedShowTitle
            || $candidate->showDate !== $this->publishedShowDate;
    }

    public function getId(): string
    {
        return $this->id;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getSlug(): string
    {
        return $this->slug;
    }

    public function getDocument(): array
    {
        return $this->document;
    }

    public function getExcerpt(): string
    {
        return $this->excerpt;
    }

    public function getFeaturedImage(): ?array
    {
        return $this->featuredImage;
    }

    public function getPublishedFeaturedImage(): ?array
    {
        return $this->publishedFeaturedImage;
    }

    public function isShowTitle(): bool
    {
        return $this->showTitle;
    }

    public function isShowDate(): bool
    {
        return $this->showDate;
    }

    public function getVersion(): int
    {
        return $this->version;
    }

    public function getStatus(): PostStatus
    {
        return $this->status;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function getPublishedUpdatedAt(): ?\DateTimeImmutable
    {
        return $this->publishedUpdatedAt;
    }

    public function getPublishedAt(): ?\DateTimeImmutable
    {
        return $this->publishedAt;
    }

    public function getPublishedTitle(): ?string
    {
        return $this->publishedTitle;
    }

    public function getPublishedSlug(): ?string
    {
        return $this->publishedSlug;
    }

    public function getPublishedDocument(): ?array
    {
        return $this->publishedDocument;
    }

    public function getPublishedText(): ?string
    {
        return $this->publishedText;
    }

    public function getPublishedExcerpt(): ?string
    {
        return $this->publishedExcerpt;
    }

    public function isPublishedShowTitle(): bool
    {
        return $this->publishedShowTitle;
    }

    public function isPublishedShowDate(): bool
    {
        return $this->publishedShowDate;
    }
}
