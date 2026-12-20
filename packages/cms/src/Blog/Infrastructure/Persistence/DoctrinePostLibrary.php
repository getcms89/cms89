<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Persistence;

use Cms89\Cms\Blog\Contracts\PostLibrary;
use Cms89\Cms\Shared\JsonValue;
use Cms89\Cms\Shared\Persistence\JsonText;
use Cms89\Cms\Shared\Persistence\LibraryPagination;
use Doctrine\DBAL\ArrayParameterType;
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
        $exact = $this->pagination->exact(...);
        $json = fn (string $column): string => $exact(JsonText::of($this->db->getDatabasePlatform(), $column));
        $rows = $this->db->createQueryBuilder()->from('blog_posts')->select(
            'id', 'title', 'slug', 'status', 'draft_version AS version', 'updated_at AS '.$as('updatedAt'), 'published_slug AS '.$as('publishedSlug'),
            "CASE WHEN status <> 'published' THEN 0
                WHEN {$exact('title')} <> published_title OR {$exact('slug')} <> published_slug OR {$exact('excerpt')} <> published_excerpt
                    OR show_title <> published_show_title OR show_date <> published_show_date
                    OR COALESCE(series_id, '') <> COALESCE(published_series_id, '') OR show_toc <> published_show_toc
                    OR {$json('taxonomy_ids')} <> {$json('published_taxonomy_ids')} THEN 1
                WHEN {$json('document')} <> {$json('published_document')}
                    OR COALESCE({$json('featured_image')}, '') <> COALESCE({$json('published_featured_image')}, '')
                    OR {$json('seo')} <> {$json('published_seo')} THEN NULL
                ELSE 0 END AS {$as('hasUnpublishedChanges')}",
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

        $result = $this->pagination->read($rows, $search, $status, $page);
        // Only fetch JSON for visible rows where differing text might just mean reordered keys.
        $ambiguous = [];
        foreach ($result['items'] as $index => $item) {
            if (null === $item['hasUnpublishedChanges']) {
                $ambiguous[$item['id']] = $index;
            }
        }
        if ([] !== $ambiguous) {
            $values = $this->db->executeQuery(
                'SELECT id, document, published_document, featured_image, published_featured_image, seo, published_seo
                 FROM blog_posts WHERE id IN (?)',
                [array_keys($ambiguous)], [ArrayParameterType::STRING],
            );
            foreach ($values->iterateAssociative() as $row) {
                $result['items'][$ambiguous[$row['id']]]['hasUnpublishedChanges'] = self::jsonChanged($row);
            }
        }

        return $result;
    }

    /** @param array<string, string|null> $row */
    private static function jsonChanged(array $row): bool
    {
        foreach (['document', 'featured_image', 'seo'] as $field) {
            $draft = $row[$field];
            $published = $row['published_'.$field];
            if ($draft !== $published && !JsonValue::equals(
                json_decode($draft ?? 'null', true, flags: JSON_THROW_ON_ERROR),
                json_decode($published ?? 'null', true, flags: JSON_THROW_ON_ERROR),
            )) {
                return true;
            }
        }

        return false;
    }
}
