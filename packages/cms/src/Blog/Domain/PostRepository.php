<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Domain;

interface PostRepository
{
    public function find(string $id): ?Post;

    public function findBySlug(string $slug): ?Post;

    public function findPublishedBySlug(string $slug): ?Post;

    /** @return list<Post> */
    public function all(): array;

    /** @return list<Post> */
    public function published(int $offset, int $limit, ?string $categoryId = null, ?string $tagId = null): array;

    /** @return list<array{id:string, title:string, slug:string, excerpt:string, publishedAt:\DateTimeImmutable, featuredImage:?array{src:string}}> */
    public function publishedSummaries(int $limit, ?string $categoryId, ?string $tagId): array;

    public function publishedCount(?string $categoryId = null, ?string $tagId = null): int;

    /** @return list<string> */
    public function publishedCategoryIds(?string $tagId): array;

    /** @param (\Closure(): void)|null $checkAssignments Recheck reviewed assignments inside the write transaction. */
    public function save(Post $post, ?\Closure $checkAssignments = null): void;

    public function remove(Post $post): void;
}
