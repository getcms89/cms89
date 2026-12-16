<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Publishing;

use Cms89\Cms\Blog\Application\EditPosts;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Domain\PostRepository;
use Cms89\Cms\Publishing\Contracts\PublicationDraft;
use Cms89\Cms\Publishing\Contracts\PublicationSource;
use Cms89\Cms\Publishing\Contracts\ReviewDraft;
use Cms89\Cms\Publishing\Contracts\ReviewDraftSource;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\DBAL\Connection;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('app.publication_source')]
final readonly class PostPublicationSource implements PublicationSource, ReviewDraftSource
{
    public function __construct(
        private PostRepository $posts,
        private EditPosts $editor,
        private TaxonomyCatalog $terms,
        private Connection $db,
    ) {
    }

    public function type(): string
    {
        return 'post';
    }

    public function editorRoute(): string
    {
        return 'admin_post_editor_edit';
    }

    private function get(string $id): Post
    {
        return $this->posts->find($id) ?? throw new UserFacingError('This post is no longer available.');
    }

    public function draft(string $id): PublicationDraft
    {
        $post = $this->get($id);
        $check = clone $post;
        $check->publish();

        return new PublicationDraft($id, $post->getTitle(), $post->getVersion(), $post->getStatus()->value, $post->draftSnapshot()->toArray());
    }

    public function reviewDraft(string $id): ?ReviewDraft
    {
        $row = $this->db->fetchAssociative('SELECT draft_version, title, text, excerpt FROM blog_posts WHERE id = ?', [$id]);

        return false === $row ? null : new ReviewDraft((int) $row['draft_version'], $row['title'], $row['text'], $row['excerpt']);
    }

    public function publish(string $id, array $snapshot, ?\DateTimeImmutable $at = null): void
    {
        $this->editor->publishSnapshot($id, $snapshot, $at);
    }

    public function preview(string $id, array $s): array
    {
        $this->get($id);
        $terms = [];
        foreach ($s['taxonomyIds'] as $termId) {
            if ($term = $this->terms->find($termId)) {
                $terms[] = $term;
            }
        }

        return ['template' => '@editor/preview.html.twig', 'values' => ['preview_type' => 'post', 'preview_title' => $s['title'], 'document' => $s['document'], 'show_title' => $s['showTitle'], 'show_date' => $s['showDate'], 'seo' => $s['seo'], 'excerpt' => $s['excerpt'], 'featured_image' => $s['featuredImage'], 'post_terms' => $terms, 'reading_options' => $s['reading'] ?? [], 'preview_post_id' => $id, 'preview_dates' => $this->editor->previewDates($id, $s)]];
    }
}
