<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Persistence;

use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Query\QueryBuilder;

/** Paginate a module-owned projection of editorial titles and slugs. */
final readonly class LibraryPagination
{
    private const PAGE_SIZE = 25;

    public function __construct(private Connection $db)
    {
    }

    /** MySQL's default collation ignores case and accents in editorial text. */
    public function exact(string $expression): string
    {
        return $this->db->getDatabasePlatform() instanceof AbstractMySQLPlatform ? 'CAST('.$expression.' AS BINARY)' : $expression;
    }

    /** @return array{items: list<array<string, mixed>>, counts: array<string, int>, total: int, page: int, pages: int} */
    public function read(QueryBuilder $rows, string $search, string $status, int $requestedPage): array
    {
        $search = trim($search);
        if ('' !== $search) {
            $fold = 'LOWER';
            $native = $this->db->getNativeConnection();
            if ($native instanceof \PDO && 'sqlite' === $native->getAttribute(\PDO::ATTR_DRIVER_NAME)) {
                $native->sqliteCreateFunction('cms89_library_lower', mb_strtolower(...), 1, \PDO::SQLITE_DETERMINISTIC);
                $fold = 'cms89_library_lower';
            }
            $text = $this->db->getDatabasePlatform()->getConcatExpression('title', "' '", 'slug');
            $rows->andWhere($fold.'('.$text.") LIKE :query ESCAPE '!'")
                ->setParameter('query', LikePattern::contains(mb_strtolower($search)));
        }
        $counts = ['draft' => 0, 'published' => 0];
        foreach ((clone $rows)->select('status', 'COUNT(*)')->groupBy('status')->executeQuery()->fetchAllKeyValue() as $key => $count) {
            $counts[$key] = (int) $count;
        }
        $counts['all'] = array_sum($counts);
        if ('all' !== $status) {
            $rows->andWhere('status = :status')->setParameter('status', $status);
        }
        $total = $counts[$status];
        $pages = max(1, (int) ceil($total / self::PAGE_SIZE));
        $page = min($requestedPage, $pages);
        $items = $rows->orderBy('updated_at', 'DESC')->addOrderBy('id', 'DESC')
            ->setFirstResult(($page - 1) * self::PAGE_SIZE)->setMaxResults(self::PAGE_SIZE)
            ->executeQuery()->fetchAllAssociative();

        return ['items' => $items, 'counts' => $counts, 'total' => $total, 'page' => $page, 'pages' => $pages];
    }
}
