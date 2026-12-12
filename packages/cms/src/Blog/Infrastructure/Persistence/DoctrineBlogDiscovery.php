<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Persistence;

use Cms89\Cms\Blog\Application\BlogDiscovery;
use Cms89\Cms\Blog\Application\PublishedPost;
use Cms89\Cms\Blog\Contracts\DiscoveredPost;
use Cms89\Cms\Blog\Contracts\PostSearchResults;
use Cms89\Cms\Blog\Contracts\PublishedCategory;
use Cms89\Cms\Blog\Domain\TagName;
use Cms89\Cms\Shared\Persistence\LikePattern;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\ParameterType;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(BlogDiscovery::class)]
final readonly class DoctrineBlogDiscovery implements BlogDiscovery
{
    private const string COLUMNS = 'id, published_title, published_slug, published_excerpt, published_text, published_at, published_show_date';
    private const string LIVE = "status = 'published' AND published_title IS NOT NULL AND published_slug IS NOT NULL AND published_at IS NOT NULL";

    public function __construct(private Connection $connection)
    {
    }

    public function recent(int $limit = 5): array
    {
        if ($limit < 1 || $limit > 10) {
            throw new \InvalidArgumentException('Show between 1 and 10 recent posts.');
        }
        $sql = $this->connection->getDatabasePlatform()->modifyLimitQuery(
            'SELECT '.self::COLUMNS.' FROM blog_posts WHERE '.self::LIVE.' ORDER BY published_at DESC, id DESC',
            $limit,
        );

        return array_map(self::post(...), $this->connection->fetchAllAssociative($sql));
    }

    public function related(PublishedPost $post): array
    {
        $parameters = ['current' => $post->id];
        $types = [];
        $score = '';
        if ($post->taxonomyIds) {
            $score = '(SELECT COUNT(*) FROM blog_post_taxonomies r
                WHERE r.post_id = blog_posts.id AND r.published = :published AND r.term_id IN (:terms)) DESC, ';
            $parameters += ['terms' => $post->taxonomyIds, 'published' => true];
            $types = ['terms' => ArrayParameterType::STRING, 'published' => ParameterType::BOOLEAN];
        }
        $sql = $this->connection->getDatabasePlatform()->modifyLimitQuery(
            'SELECT id, published_title, published_slug, published_at, published_show_date FROM blog_posts WHERE '.self::LIVE.
            ' AND id <> :current ORDER BY '.$score.'published_at DESC, id DESC', 3,
        );

        return array_map(self::post(...), $this->connection->fetchAllAssociative($sql, $parameters, $types));
    }

    public function categories(): array
    {
        $rows = $this->connection->fetchAllAssociative(
            "SELECT t.id, t.name, t.slug, COUNT(DISTINCT p.id) AS post_count
             FROM blog_taxonomy_terms t
             INNER JOIN blog_post_taxonomies r ON r.term_id = t.id AND r.published = :published
             INNER JOIN blog_posts p ON p.id = r.post_id AND p.status = 'published'
             WHERE t.type = 'category'
             GROUP BY t.id, t.name, t.slug ORDER BY t.name, t.id",
            ['published' => true],
            ['published' => ParameterType::BOOLEAN],
        );

        return array_map(static fn (array $row): PublishedCategory => new PublishedCategory(
            (string) $row['id'], (string) $row['name'], (string) $row['slug'], (int) $row['post_count'],
        ), $rows);
    }

    public function search(string $query, int $page = 1, int $perPage = 10): PostSearchResults
    {
        if (preg_match('/[\p{Cc}]/u', $query)) {
            throw new \InvalidArgumentException('Use a search query without control characters.');
        }
        $query = \Normalizer::normalize($query) ?: $query;
        $query = trim(preg_replace('/\s+/u', ' ', $query) ?? '');
        if (mb_strlen($query) > 100 || preg_match('/[\p{Cc}]/u', $query)) {
            throw new \InvalidArgumentException('Use a search query of at most 100 characters.');
        }
        if ($page < 1 || $page > 100000 || $perPage < 1 || $perPage > 100) {
            throw new \InvalidArgumentException('Invalid search page.');
        }
        if ('' === $query) {
            return new PostSearchResults([], 0, $page, $perPage, $query);
        }
        $fold = $this->foldFunction();
        $phrase = LikePattern::escape(TagName::key($query));
        $parameters = ['phrase' => '%'.$phrase.'%'];
        $where = self::LIVE." AND (
            $fold(COALESCE(published_title, '')) LIKE :phrase ESCAPE '!' OR
            $fold(COALESCE(published_excerpt, '')) LIKE :phrase ESCAPE '!' OR
            $fold(COALESCE(published_text, '')) LIKE :phrase ESCAPE '!')";
        $total = (int) $this->connection->fetchOne('SELECT COUNT(*) FROM blog_posts WHERE '.$where, $parameters);
        $sql = $this->connection->getDatabasePlatform()->modifyLimitQuery(
            'SELECT '.self::COLUMNS.' FROM blog_posts WHERE '.$where.' ORDER BY published_at DESC, id DESC',
            $perPage,
            ($page - 1) * $perPage,
        );
        $items = array_map(self::post(...), $this->connection->fetchAllAssociative($sql, $parameters));

        return new PostSearchResults($items, $total, $page, $perPage, $query);
    }

    /** SQLite's built-in LOWER only folds ASCII. This connection-local function keeps Unicode search consistent with tags. */
    private function foldFunction(): string
    {
        $native = $this->connection->getNativeConnection();
        if ($native instanceof \PDO && 'sqlite' === $native->getAttribute(\PDO::ATTR_DRIVER_NAME)) {
            $native->sqliteCreateFunction('cms89_blog_fold', static fn (?string $value): string => TagName::key($value ?? ''), 1, \PDO::SQLITE_DETERMINISTIC);

            return 'cms89_blog_fold';
        }

        return 'LOWER';
    }

    private static function post(array $row): DiscoveredPost
    {
        $excerpt = (string) ($row['published_excerpt'] ?? '');
        if ('' === $excerpt) {
            $excerpt = trim(preg_replace('/\s+/u', ' ', (string) ($row['published_text'] ?? '')) ?? '');
            if (mb_strlen($excerpt) > 220) {
                $excerpt = mb_substr($excerpt, 0, 219).'…';
            }
        }

        return new DiscoveredPost(
            (string) $row['id'], (string) $row['published_title'], (string) $row['published_slug'],
            $excerpt, (string) $row['published_at'], (bool) $row['published_show_date'],
        );
    }
}
