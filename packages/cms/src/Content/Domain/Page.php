<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Domain;

use Cms89\Cms\Content\Contracts\SeoMetadata;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\JsonValue;

final class Page
{
    private string $id;
    private string $title;
    private string $slug;
    private string $content;
    private ?string $routeKey = null;
    private array $seo = [];
    private array $publishedSeo = [];
    private array $sidebar = [];
    private array $publishedSidebar = [];
    private ?array $draftDocument = null;
    private ?string $publishedTitle = null;
    private ?string $publishedSlug = null;
    private ?string $publishedContent = null;
    private ?array $publishedDocument = null;
    private bool $showTitle = true;
    private bool $showDate = true;
    private bool $publishedShowTitle = true;
    private bool $publishedShowDate = true;
    private int $version = 1;
    private PageStatus $status = PageStatus::Draft;
    private \DateTimeImmutable $createdAt;
    private \DateTimeImmutable $updatedAt;
    private ?\DateTimeImmutable $publishedAt = null;
    private ?\DateTimeImmutable $publishedUpdatedAt = null;

    public function __construct(
        string $title,
        string $slug,
        string $content,
        ?string $id = null,
        ?Document $document = null,
        ?string $routeKey = null,
    ) {
        if (null !== $routeKey && !preg_match('/^[a-z][a-z0-9_.-]{0,79}$/D', $routeKey)) {
            throw new UserFacingError('Invalid feature page route.');
        }
        $this->routeKey = $routeKey;
        $this->id = $id ?? bin2hex(random_bytes(16));
        if (!preg_match('/^[a-f0-9]{32}$/D', $this->id)) {
            throw new UserFacingError('Invalid page ID.');
        }
        $this->createdAt = new \DateTimeImmutable();
        if (null === $document) {
            $this->revise($title, $slug, $content);
        } else {
            $this->reviseDocument($title, $slug, $document);
        }
    }

    public function revise(string $title, string $slug, string $content): void
    {
        if ('' === trim($content)) {
            throw new UserFacingError('Page content is required.');
        }
        $this->reviseDocument($title, $slug, Document::fromPlainText($content));
    }

    public function reviseDocument(string $title, string $slug, Document $document): void
    {
        $title = trim($title);
        $slug = trim($slug);
        if ('' === $title || mb_strlen($title) > 200) {
            throw new UserFacingError('A title must contain between 1 and 200 characters.');
        }
        if (strlen($slug) > 160 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) {
            throw new UserFacingError('Use up to 160 lowercase letters, numbers, and single hyphens for the slug.');
        }
        if (in_array($slug, ['admin', 'login', 'logout', 'account', 'register', 'verify-email', 'forgot-password', 'reset-password'], true)) {
            throw new UserFacingError('This slug is reserved.');
        }
        $this->title = $title;
        $this->slug = $slug;
        $this->content = $document->toPlainText();
        $this->draftDocument = $document->toArray();
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function setDisplay(bool $showTitle, bool $showDate): void
    {
        if ($this->showTitle !== $showTitle || $this->showDate !== $showDate) {
            $this->showTitle = $showTitle;
            $this->showDate = $showDate;
            $this->updatedAt = new \DateTimeImmutable();
        }
    }

    public function isShowTitle(): bool
    {
        return $this->showTitle;
    }

    public function isShowDate(): bool
    {
        return $this->showDate;
    }

    public function isPublishedShowTitle(): bool
    {
        return $this->publishedShowTitle;
    }

    public function isPublishedShowDate(): bool
    {
        return $this->publishedShowDate;
    }

    /** The application normalizes metadata before this domain boundary. */
    public function setSeo(array $seo): void
    {
        if ($seo !== $this->seo) {
            $this->seo = $seo;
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

    /** The application validates preference structure and theme policy. */
    public function setSidebar(array $sidebar): void
    {
        if ($sidebar !== $this->sidebar) {
            $this->sidebar = $sidebar;
            $this->updatedAt = new \DateTimeImmutable();
        }
    }

    public function getSidebar(): array
    {
        return $this->sidebar;
    }

    public function getPublishedSidebar(): array
    {
        return $this->publishedSidebar;
    }

    public function draftSnapshot(): PageSnapshot
    {
        return new PageSnapshot($this->title, $this->slug, $this->getDocument(), $this->showTitle, $this->showDate, $this->seo, $this->sidebar);
    }

    /** Publishes an earlier snapshot, such as a scheduled one, and keeps the current draft. */
    public function publishSnapshot(PageSnapshot $snapshot, ?\DateTimeImmutable $at = null): void
    {
        $draft = $this->draftSnapshot();
        try {
            $this->restore($snapshot);
            $this->publish($at);
        } finally {
            $this->restore($draft);
        }
    }

    private function restore(PageSnapshot $snapshot): void
    {
        $this->reviseDocument($snapshot->title, $snapshot->slug, $snapshot->document);
        $this->setDisplay($snapshot->showTitle, $snapshot->showDate);
        $this->setSeo($snapshot->seo);
        $this->setSidebar($snapshot->sidebar);
    }

    public function publish(?\DateTimeImmutable $at = null): void
    {
        if (null === $this->routeKey && '' === trim($this->getDocument()->toPlainText()) && !$this->getDocument()->hasDynamicBlocks()) {
            throw new UserFacingError('Add some content before publishing.');
        }
        $this->publishedSeo = $this->seo;
        $this->publishedSidebar = $this->sidebar;
        $this->publishedShowTitle = $this->showTitle;
        $this->publishedShowDate = $this->showDate;
        $this->publishedTitle = $this->title;
        $this->publishedSlug = $this->slug;
        $this->publishedContent = $this->content;
        $this->publishedDocument = $this->getDocument()->toArray();
        $this->status = PageStatus::Published;
        $this->publishedAt ??= $at ?? new \DateTimeImmutable();
        $this->publishedUpdatedAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function unpublish(): void
    {
        $this->status = PageStatus::Draft;
        $this->publishedAt = null;
        $this->publishedUpdatedAt = null;
        $this->publishedTitle = $this->publishedContent = null;
        // A feature page keeps its live address: what lives under it, like the blog's posts, stays online.
        if (null === $this->routeKey) {
            $this->publishedSlug = null;
        }
        $this->publishedDocument = null;
        $this->publishedSeo = [];
        $this->publishedSidebar = [];
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function hasUnpublishedChanges(): bool
    {
        return PageStatus::Published === $this->status && (
            !JsonValue::equals($this->sidebar, $this->publishedSidebar)
            || !SeoMetadata::matches($this->seo, $this->publishedSeo)
            || $this->showTitle !== $this->publishedShowTitle
            || $this->showDate !== $this->publishedShowDate
            || $this->title !== $this->publishedTitle
            || $this->slug !== $this->publishedSlug
            || !JsonValue::equals($this->getDocument()->toArray(), $this->getPublishedDocument()->toArray())
        );
    }

    public function getDocument(): Document
    {
        return null === $this->draftDocument ? Document::fromPlainText($this->content) : Document::fromArray($this->draftDocument);
    }

    public function getPublishedDocument(): Document
    {
        return null === $this->publishedDocument
            ? Document::fromPlainText($this->publishedContent ?? '')
            : Document::fromArray($this->publishedDocument);
    }

    public function getRouteKey(): ?string
    {
        return $this->routeKey;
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

    public function getContent(): string
    {
        return $this->content;
    }

    public function getVersion(): int
    {
        return $this->version;
    }

    public function getPublishedTitle(): ?string
    {
        return $this->publishedTitle;
    }

    public function getPublishedSlug(): ?string
    {
        return $this->publishedSlug;
    }

    public function getPublishedContent(): ?string
    {
        return $this->publishedContent;
    }

    public function getStatus(): PageStatus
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
}
