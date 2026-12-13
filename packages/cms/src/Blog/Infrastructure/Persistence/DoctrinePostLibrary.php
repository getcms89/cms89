<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Persistence;

use Cms89\Cms\Blog\Contracts\PostLibrary;
use Cms89\Cms\Shared\Persistence\JsonText;
use Cms89\Cms\Shared\Persistence\LibraryPagination;
use Doctrine\DBAL\Connection;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(PostLibrary::class)]
final readonly class DoctrinePostLibrary implements PostLibrary
{
    public function __construct(private Connection $db, private LibraryPagination $pagination)
    {
    }

    public function list(string $search, string $status, int $page, string $category = '', string $tag = '', string $series = ''): array
    {
        // PostgreSQL lowercases unquoted aliases.
        $as = $this->db->getDatabasePlatform()->quoteSingleIdentifier(...);
        $json = fn (string $column): string => JsonText::of($this->db->getDatabasePlatform(), $column);
        $rows = $this->db->createQueryBuilder()->from('blog_posts')->select(
            'id', 'title', 'slug', 'status', 'draft_version AS version', 'updated_at AS '.$as('updatedAt'), 'published_slug AS '.$as('publishedSlug'),
            "CASE WHEN status = 'published' AND (title <> published_title OR slug <> published_slug
                OR {$json('document')} <> {$json('published_document')} OR excerpt <> published_excerpt
                OR COALESCE({$json('featured_image')}, '') <> COALESCE({$json('published_featured_image')}, '')
                OR show_title <> published_show_title OR show_date <> published_show_date
                OR {$json('seo')} <> {$json('published_seo')} OR {$json('taxonomy_ids')} <> {$json('published_taxonomy_ids')}
                OR COALESCE(series_id, '') <> COALESCE(published_series_id, '') OR show_toc <> published_show_toc)
                THEN 1 ELSE 0 END AS {$as('hasUnpublishedChanges')}",
        );

        // Match the editable version, like the title and slug in this list.
        foreach (['category' => $category, 'tag' => $tag] as $type => $id) {
            if ('' !== $id) {
                $rows->andWhere("EXISTS (SELECT 1 FROM blog_post_taxonomies r
                    JOIN blog_taxonomy_terms t ON t.id = r.term_id
                    WHERE r.post_id = blog_posts.id AND r.draft AND t.type = '$type' AND r.term_id = :$type)")
                    ->setParameter($type, $id);
            }
        }
        if ('' !== $series) {
            $rows->andWhere('series_id = :series')->setParameter('series', $series);
        }

        return $this->pagination->read($rows, $search, $status, $page);
    }
}
