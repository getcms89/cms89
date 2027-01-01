<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\History;

use Cms89\Cms\Blog\Contracts\EditConflict;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\Contracts\PostMissing;
use Cms89\Cms\Blog\Contracts\SeriesCatalog;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Cms89\Cms\History\Contracts\RevisionConflict;
use Cms89\Cms\History\Contracts\RevisionContentMissing;
use Cms89\Cms\History\Contracts\RevisionDocument;
use Cms89\Cms\History\Contracts\RevisionRestorePreview;
use Cms89\Cms\History\Contracts\RevisionSource;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

#[AutoconfigureTag('app.revision_source')]
final readonly class PostRevisionSource implements RevisionSource, RevisionRestorePreview
{
    public function __construct(
        private PostEditor $editor,
        private UrlGeneratorInterface $urls,
        private TaxonomyCatalog $taxonomy,
        private ?SeriesCatalog $series = null,
    ) {
    }

    public function name(): string
    {
        return 'post';
    }

    public function current(string $id): RevisionDocument
    {
        try {
            return $this->document($this->editor->get($id));
        } catch (PostMissing) {
            throw new RevisionContentMissing();
        }
    }

    public function previewRestore(RevisionDocument $current, array $snapshot): array
    {
        try {
            $snapshot['document'] = $this->editor->validateDocument($snapshot['document']);
        } catch (UserFacingError) {
            // Obsolete blocks remain reviewable. The editor still validates on save.
        }

        return $snapshot;
    }

    public function restorePreviewed(string $id, int $version, array $snapshot): RevisionDocument
    {
        return $this->restore($id, $version, $snapshot);
    }

    public function restore(string $id, int $version, array $snapshot): RevisionDocument
    {
        try {
            $item = $this->editor->save(
                $id, $version, $snapshot['title'], $snapshot['slug'], $snapshot['document'],
                showTitle: $snapshot['showTitle'] ?? true,
                showDate: $snapshot['showDate'] ?? true,
                excerpt: $snapshot['excerpt'] ?? '',
                featuredImage: $snapshot['featuredImage'] ?? null,
                taxonomyIds: $snapshot['taxonomyIds'] ?? [],
                seo: $snapshot['seo'] ?? [],
                reading: $snapshot['reading'] ?? [],
            );

            return $this->document($item);
        } catch (EditConflict) {
            throw new RevisionConflict();
        } catch (PostMissing) {
            throw new RevisionContentMissing();
        }
    }

    private function document(EditorPost $item): RevisionDocument
    {
        $snapshot = [
            'title' => $item->title, 'slug' => $item->slug, 'document' => $item->document,
            'showTitle' => $item->showTitle, 'showDate' => $item->showDate,
            'seo' => $item->seo,
            'excerpt' => $item->excerpt, 'featuredImage' => $item->featuredImage,
            'taxonomyIds' => $item->taxonomyIds, 'reading' => $item->reading,
        ];

        $labels = $slugs = [];
        foreach ($this->taxonomy->list() as $term) {
            $slugs[$term->id] = $term->slug;
            $labels[$term->id] = ucfirst($term->type).': '.$term->name;
        }

        $series = $this->series?->all() ?? [];

        return new RevisionDocument($item->id, $item->title, $item->version, $snapshot, $this->urls->generate('admin_post_editor_edit', ['id' => $item->id]), [
            'taxonomyIds' => $labels, 'taxonomySlugs' => $slugs,
            'series' => array_column($series, 'title', 'id'),
            'seriesSlugs' => array_column($series, 'slug', 'id'),
        ]);
    }
}
