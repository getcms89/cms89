<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Search;

use Cms89\Cms\Search\Contracts\SearchBatch;
use Cms89\Cms\Search\Contracts\SearchItem;
use Cms89\Cms\Search\Contracts\SearchPage;
use Cms89\Cms\Search\Contracts\SearchProvider;
use Cms89\Cms\Search\Contracts\SearchText;
use Cms89\Cms\Shared\Persistence\LikePattern;
use Doctrine\DBAL\Connection;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

#[AutoconfigureTag('app.search_provider')]
final readonly class PostSearchProvider implements SearchProvider
{
    public function __construct(private Connection $connection, private UrlGeneratorInterface $urls)
    {
    }

    public function type(): string
    {
        return 'post';
    }

    public function label(): string
    {
        return 'Blog posts';
    }

    public function search(string $query, int $limit): SearchBatch
    {
        $query = SearchText::query($query);
        if ($limit < 1 || $limit > SearchPage::MAX_PAGES * SearchPage::PER_PAGE) {
            throw new \InvalidArgumentException('Choose a bounded search result window.');
        }
        if ('' === $query) {
            return new SearchBatch([], 0);
        }
        $fold = $this->foldFunction();
        $phrase = LikePattern::contains(SearchText::fold($query));
        $titleMatch = "$fold(COALESCE(published_title, '')) LIKE :phrase ESCAPE '!'";
        $body = "COALESCE(published_text, '')";
        $where = "status = 'published' AND published_title IS NOT NULL AND published_slug IS NOT NULL AND published_at IS NOT NULL
            AND ($titleMatch OR $fold(COALESCE(published_excerpt, '')) LIKE :phrase ESCAPE '!' OR $fold($body) LIKE :phrase ESCAPE '!')";
        $total = (int) $this->connection->fetchOne('SELECT COUNT(*) FROM blog_posts WHERE '.$where, ['phrase' => $phrase]);
        $platform = $this->connection->getDatabasePlatform();
        // SQLite folds in PHP, which can change lengths, so it locates the match in the raw text.
        $position = 'LOWER' === $fold
            ? $platform->getLocateExpression('LOWER('.$body.')', ':needle')
            : 'cms89_search_locate('.$body.', :needle)';
        $context = SearchText::CONTEXT + 1;
        $snippet = $platform->getSubstringExpression($body, "(CASE WHEN $position > $context THEN $position - $context ELSE 1 END)", '360');
        $sql = $platform->modifyLimitQuery(
            "SELECT id, published_title, published_slug, published_at, published_show_date, published_excerpt,
                CASE WHEN TRIM(published_excerpt) <> '' AND $titleMatch THEN '' ELSE $snippet END AS snippet,
                CASE WHEN $titleMatch THEN 1 ELSE 0 END AS score
             FROM blog_posts WHERE $where ORDER BY score DESC, published_at DESC, id DESC",
            $limit,
        );
        $items = array_map(fn (array $row): SearchItem => new SearchItem(
            (string) $row['id'], 'post', (string) $row['published_title'],
            $this->urls->generate('blog_post', ['slug' => $row['published_slug']]),
            SearchText::excerpt((string) $row['snippet'], $query, (string) $row['published_excerpt'], (bool) $row['score']), (string) $row['published_at'],
            (bool) $row['published_show_date'], (int) $row['score'],
        ), $this->connection->fetchAllAssociative($sql, ['phrase' => $phrase, 'needle' => SearchText::fold($query)]));

        return new SearchBatch($items, $total);
    }

    private function foldFunction(): string
    {
        $native = $this->connection->getNativeConnection();
        if ($native instanceof \PDO && 'sqlite' === $native->getAttribute(\PDO::ATTR_DRIVER_NAME)) {
            $native->sqliteCreateFunction('cms89_search_fold', SearchText::fold(...), 1, \PDO::SQLITE_DETERMINISTIC);
            $native->sqliteCreateFunction('cms89_search_locate', SearchText::locate(...), 2, \PDO::SQLITE_DETERMINISTIC);

            return 'cms89_search_fold';
        }

        return 'LOWER';
    }
}
