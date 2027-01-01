<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Application;

use Cms89\Cms\Blog\Contracts\EditConflict;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostMissing;
use Cms89\Cms\Blog\Contracts\PostRevisionEditor;
use Cms89\Cms\Blog\Contracts\SeriesCatalog;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Cms89\Cms\Blog\Domain\DuplicateSlug;
use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Domain\PostRepository;
use Cms89\Cms\Blog\Domain\PostSnapshot;
use Cms89\Cms\Blog\Domain\ReadingOptions;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Contracts\SeoMetadata;
use Cms89\Cms\Shared\Error\UserFacingError;

final readonly class EditPosts implements PostRevisionEditor
{
    public function __construct(
        private PostRepository $posts,
        private DocumentFormat $documents,
        private ?TaxonomyCatalog $taxonomies = null,
        private ?SeriesCatalog $series = null,
    ) {
    }

    public function validateSeo(array $seo): array
    {
        return SeoMetadata::normalize($seo, $this->documents);
    }

    public function validateReading(array $reading): array
    {
        $reading = ReadingOptions::normalize($reading);
        if (null !== $reading['seriesId'] && null === $this->series?->find($reading['seriesId'])) {
            throw new UserFacingError('The selected series is no longer available.');
        }

        return $reading;
    }

    public function validateDocument(array $document): array
    {
        return $this->documents->normalize($document);
    }

    public function validateFeaturedImage(?array $featuredImage): ?array
    {
        if (null === $featuredImage) {
            return null;
        }
        $document = $this->documents->normalize([
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'image', 'attrs' => $featuredImage]],
        ]);

        return $document['content'][0]['attrs'];
    }

    public function get(string $id): EditorPost
    {
        return PostViews::editor($this->posts->find($id) ?? throw new PostMissing());
    }

    public function save(
        string $id,
        int $version,
        string $title,
        string $slug,
        array $document,
        bool $showTitle = true,
        bool $showDate = true,
        string $excerpt = '',
        ?array $featuredImage = null,
        array $taxonomyIds = [],
        ?array $seo = null,
        ?array $reading = null,
        ?\Closure $checkAssignments = null,
    ): EditorPost {
        $document = $this->documents->normalize($document);
        $featuredImage = $this->validateFeaturedImage($featuredImage);
        $seo = null === $seo ? null : $this->validateSeo($seo);
        if (!array_is_list($taxonomyIds) || count($taxonomyIds) > 50) {
            throw new UserFacingError('Choose up to 50 categories and tags.');
        }
        foreach ($taxonomyIds as $termId) {
            if (!is_string($termId) || null === $this->taxonomies?->find($termId)) {
                throw new UserFacingError('A category or tag no longer exists. Choose another term.');
            }
        }
        $reading = null === $reading ? null : $this->validateReading($reading);
        $post = $this->posts->find($id);
        if (null !== $post) {
            self::expect($post, $version);
        } elseif (0 !== $version) {
            throw new PostMissing();
        }
        $title = '' === trim($title) ? 'Untitled post' : $title;
        $slug = '' === trim($slug) ? 'post-'.substr($id, 0, 12) : trim($slug);
        $existing = $this->posts->findBySlug($slug);
        if (null !== $existing && $existing->getId() !== $id) {
            throw new DuplicateSlug();
        }
        $text = $this->documents->plainText($document);
        if (null === $post) {
            $post = new Post($id, $title, $slug, $document, $text, $showTitle, $showDate, $excerpt, $featuredImage);
        } else {
            $post->revise($title, $slug, $document, $text, $showTitle, $showDate, $excerpt, $featuredImage);
        }
        $post->setTaxonomyIds($taxonomyIds);
        if (null !== $seo) {
            $post->setSeo(self::matchingSeo($post, $seo));
        }
        if (null !== $reading) {
            $post->setReading($reading);
        }
        $this->posts->save($post, $checkAssignments);

        return PostViews::editor($post);
    }

    /**
     * Keep the live representation when a legacy empty SEO object and editor defaults are equivalent.
     *
     * @param array<string, mixed> $seo
     *
     * @return array<string, mixed>
     */
    private static function matchingSeo(Post $post, array $seo): array
    {
        $published = $post->getPublishedSeo();
        if (null !== $post->getPublishedAt() && SeoMetadata::matches($seo, $published)) {
            return $published;
        }

        return $seo;
    }

    public function previewDates(string $id, array $snapshot, bool $minor = false): ?array
    {
        $post = $this->posts->find($id);
        if (null === $post || null === ($published = $post->getPublishedAt())) {
            return null;
        }
        $ids = array_values(array_unique($snapshot['taxonomyIds']));
        sort($ids);
        $candidate = new PostSnapshot(
            trim($snapshot['title']), trim($snapshot['slug'] ?? $post->getSlug()), $snapshot['document'], '',
            $snapshot['showTitle'], $snapshot['showDate'], trim($snapshot['excerpt']), $snapshot['featuredImage'],
            $ids, self::matchingSeo($post, $snapshot['seo']), ReadingOptions::normalize($snapshot['reading'] ?? []),
        );

        return [
            'publishedAt' => $published,
            'modifiedAt' => !$minor && $post->hasUnpublishedChanges($candidate)
                ? new \DateTimeImmutable()
                : ($post->getPublishedUpdatedAt() ?? $published),
        ];
    }

    public function publish(string $id, int $version, bool $minor = false): EditorPost
    {
        $post = $this->posts->find($id) ?? throw new PostMissing();
        self::expect($post, $version);
        $post->setSeo(self::matchingSeo($post, $post->getSeo()));
        $post->publish(minor: $minor);
        $this->posts->save($post);

        return PostViews::editor($post);
    }

    public function unpublish(string $id, int $version): EditorPost
    {
        $post = $this->posts->find($id) ?? throw new PostMissing();
        self::expect($post, $version);
        $post->unpublish();
        $this->posts->save($post);

        return PostViews::editor($post);
    }

    /**
     * Publishes a scheduled snapshot without losing the draft saved since.
     *
     * @param array<string, mixed> $snapshot A PostSnapshot's stored form
     */
    public function publishSnapshot(string $id, array $snapshot, ?\DateTimeImmutable $at = null): void
    {
        $post = $this->posts->find($id) ?? throw new UserFacingError('This post is no longer available.');
        $document = $this->documents->normalize($snapshot['document']);
        $scheduled = new PostSnapshot(
            $snapshot['title'], $snapshot['slug'], $document, $this->documents->plainText($document),
            $snapshot['showTitle'], $snapshot['showDate'], $snapshot['excerpt'], $snapshot['featuredImage'],
            $snapshot['taxonomyIds'], self::matchingSeo($post, $snapshot['seo']), $snapshot['reading'] ?? [],
        );
        $other = $this->posts->findBySlug($scheduled->slug);
        if (null !== $other && $other->getId() !== $id) {
            throw new UserFacingError('The scheduled address is now used by another post.');
        }
        if (null !== ($seriesId = $scheduled->reading['seriesId'] ?? null) && null === $this->series?->find($seriesId)) {
            throw new UserFacingError('The scheduled series was removed. Update the schedule.');
        }
        foreach ($scheduled->taxonomyIds as $term) {
            if (null === $this->taxonomies?->find($term)) {
                throw new UserFacingError('A scheduled category or tag was removed. Update the schedule.');
            }
        }
        $post->publishSnapshot($scheduled, $at);
        // The restored draft may have been autosaved before empty SEO was normalized.
        $post->setSeo(self::matchingSeo($post, $post->getSeo()));
        $this->posts->save($post);
    }

    public static function expect(Post $post, int $version): void
    {
        if ($post->getVersion() !== $version) {
            throw new EditConflict();
        }
    }
}
