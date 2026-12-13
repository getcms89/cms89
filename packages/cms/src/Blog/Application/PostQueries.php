<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Application;

use Cms89\Cms\Blog\Contracts\PostMissing;
use Cms89\Cms\Blog\Contracts\TaxonomyTerm;
use Cms89\Cms\Blog\Domain\PostRepository;
use Cms89\Cms\Shared\Error\UserFacingError;

final readonly class PostQueries
{
    public function __construct(private PostRepository $posts)
    {
    }

    /** @return list<array{id:string, title:string, slug:string, excerpt:string, publishedAt:\DateTimeImmutable, featuredImage:?array{src:string}}> */
    public function latest(?TaxonomyTerm $term = null): array
    {
        return $this->posts->publishedSummaries(
            20,
            'category' === $term?->type ? $term->id : null,
            'tag' === $term?->type ? $term->id : null,
        );
    }

    public function published(
        int $page = 1,
        int $perPage = 10,
        ?string $categoryId = null,
        ?string $tagId = null,
    ): PublishedPosts {
        if ($page < 1 || $perPage < 1 || $perPage > 100 || $page > 1000000) {
            throw new UserFacingError('Invalid blog page.');
        }

        return new PublishedPosts(
            array_map(PostViews::published(...), $this->posts->published(($page - 1) * $perPage, $perPage, $categoryId, $tagId)),
            $this->posts->publishedCount($categoryId, $tagId), $page, $perPage,
        );
    }

    /** @return list<string> */
    public function publishedCategoryIds(?string $tagId): array
    {
        return $this->posts->publishedCategoryIds($tagId);
    }

    public function publishedBySlug(string $slug): PublishedPost
    {
        return PostViews::published($this->posts->findPublishedBySlug($slug) ?? throw new PostMissing());
    }
}
