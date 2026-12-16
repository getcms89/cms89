<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Contracts;

/** What another module may know about a post it refers to, such as the post a comment belongs to. */
final readonly class PostReference
{
    public function __construct(
        public string $id,
        /** The working title, for administrators. */
        public string $title,
        /** The title visitors saw when the post was last published. */
        public ?string $publishedTitle,
        /** The public address, set only while the post is published. */
        public ?string $slug,
        public ?\DateTimeImmutable $publishedAt = null,
        public ?\DateTimeImmutable $modifiedAt = null,
    ) {
    }

    public function isPublished(): bool
    {
        return null !== $this->slug;
    }
}
