<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Infrastructure\Persistence;

use Cms89\Cms\Content\Contracts\PageLibrary;
use Cms89\Cms\Content\Contracts\PagePublicationDate;
use Cms89\Cms\Content\Contracts\PublishedPageTitles;
use Cms89\Cms\Content\Contracts\SeoMetadata;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Shared\JsonValue;
use Cms89\Cms\Shared\Persistence\JsonText;
use Cms89\Cms\Shared\Persistence\LibraryPagination;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(PageLibrary::class)]
#[AsAlias(PublishedPageTitles::class)]
#[AsAlias(PagePublicationDate::class)]
final readonly class DoctrinePageLibrary implements PageLibrary, PublishedPageTitles, PagePublicationDate
{
    public function __construct(private Connection $db, private LibraryPagination $pagination)
    {
    }

    public function publishedAt(string $id): ?\DateTimeImmutable
    {
        $at = $this->db->fetchOne("SELECT published_at FROM content_pages WHERE status = 'published' AND id = ?", [$id]);

        return is_string($at) ? new \DateTimeImmutable($at) : null;
    }

    public function publishedTitles(array $ids): array
    {
        $titles = [];
        foreach (array_chunk(array_unique($ids), 500) as $batch) {
            $titles += $this->db->executeQuery(
                "SELECT id, published_title FROM content_pages WHERE status = 'published' AND id IN (?)",
                [$batch], [ArrayParameterType::STRING],
            )->fetchAllKeyValue();
        }

        return $titles;
    }

    public function feature(string $routeKey): ?array
    {
        // The live address, which a feature page keeps while unpublished; the draft's until it is first published.
        return $this->db->fetchAssociative('SELECT id, status, COALESCE(published_slug, slug) AS slug FROM content_pages WHERE route_key = ?', [$routeKey]) ?: null;
    }

    public function list(string $search, string $status, int $page): array
    {
        // PostgreSQL lowercases unquoted aliases.
        $as = $this->db->getDatabasePlatform()->quoteSingleIdentifier(...);
        $exact = $this->pagination->exact(...);
        $json = fn (string $column): string => $exact(JsonText::of($this->db->getDatabasePlatform(), $column));
        $rows = $this->db->createQueryBuilder()->from('content_pages')->select(
            'id', 'title', 'slug', 'status', 'draft_version AS version', 'route_key AS '.$as('routeKey'),
            'updated_at AS '.$as('updatedAt'), 'published_slug AS '.$as('publishedSlug'),
            "CASE
                WHEN status <> 'published' THEN 0
                WHEN {$exact('title')} <> published_title OR {$exact('slug')} <> published_slug OR show_title <> published_show_title OR show_date <> published_show_date THEN 1
                WHEN {$json('sidebar')} <> {$json('published_sidebar')} OR {$json('seo')} <> {$json('published_seo')} THEN NULL
                WHEN {$json('draft_document')} = {$json('published_document')} THEN 0
                WHEN draft_document IS NOT NULL AND published_document IS NOT NULL AND {$exact('content')} <> published_content THEN 1
                WHEN draft_document IS NULL AND published_document IS NULL AND {$exact('content')} = published_content THEN 0
                ELSE NULL END AS {$as('hasUnpublishedChanges')}",
        );
        $result = $this->pagination->read($rows, $search, $status, $page);
        // Older pages can use plain text or an earlier JSON representation. Resolve
        // ambiguous comparisons (including formatting-only edits) for this page of results.
        $ambiguous = [];
        foreach ($result['items'] as $index => $row) {
            if (null === $row['hasUnpublishedChanges']) {
                $ambiguous[$row['id']] = $index;
            }
        }
        if ([] !== $ambiguous) {
            $documents = $this->db->executeQuery('SELECT id, sidebar, published_sidebar, seo, published_seo, content, published_content, draft_document, published_document FROM content_pages WHERE id IN (?)', [array_keys($ambiguous)], [ArrayParameterType::STRING]);
            foreach ($documents->iterateAssociative() as $row) {
                $draft = $this->document($row['draft_document'], $row['content']);
                $published = $this->document($row['published_document'], $row['published_content'] ?? '');
                $result['items'][$ambiguous[$row['id']]]['hasUnpublishedChanges'] = !JsonValue::equals($draft, $published)
                    || !JsonValue::equals(json_decode($row['sidebar'], true, flags: JSON_THROW_ON_ERROR), json_decode($row['published_sidebar'], true, flags: JSON_THROW_ON_ERROR))
                    || !SeoMetadata::matches(json_decode($row['seo'], true, flags: JSON_THROW_ON_ERROR), json_decode($row['published_seo'], true, flags: JSON_THROW_ON_ERROR));
            }
        }

        return $result;
    }

    private function document(?string $json, string $text): array
    {
        return null === $json ? Document::fromPlainText($text)->toArray() : Document::fromArray(json_decode($json, true, flags: JSON_THROW_ON_ERROR))->toArray();
    }
}
