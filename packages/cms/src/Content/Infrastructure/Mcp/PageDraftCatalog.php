<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Infrastructure\Mcp;

use Cms89\Cms\Content\Contracts\PageMissing;
use Cms89\Cms\Content\Contracts\PublishedPages;
use Cms89\Cms\Mcp\Contracts\DraftCatalog;
use Cms89\Cms\Shared\Persistence\LikePattern;
use Doctrine\DBAL\Connection;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('app.mcp_draft_catalog')]
final readonly class PageDraftCatalog implements DraftCatalog
{
    public function __construct(private Connection $db, private PublishedPages $pages)
    {
    }

    public function type(): string
    {
        return 'page';
    }

    public function published(string $id): ?array
    {
        try {
            $data = get_object_vars($this->pages->byId($id));
        } catch (PageMissing) {
            return null;
        }
        unset($data['content']);

        return $data;
    }

    public function search(string $query, int $offset, int $limit): array
    {
        // PostgreSQL lowercases unquoted aliases.
        $as = $this->db->getDatabasePlatform()->quoteSingleIdentifier(...);
        $q = $this->db->createQueryBuilder()->from('content_pages');
        if ('' !== $query) {
            $q->where("LOWER(title) LIKE :query ESCAPE '!' OR LOWER(slug) LIKE :query ESCAPE '!'")->setParameter('query', LikePattern::contains(mb_strtolower($query)));
        }
        $total = (int) (clone $q)->select('COUNT(*)')->executeQuery()->fetchOne();
        $rows = $q->select('id', 'title', 'slug', 'status', 'draft_version AS version', 'updated_at AS '.$as('updatedAt'), 'route_key AS '.$as('routeKey'))->orderBy('updated_at', 'DESC')->addOrderBy('id', 'ASC')->setFirstResult($offset)->setMaxResults($limit)->executeQuery()->fetchAllAssociative();
        foreach ($rows as &$row) {
            $row['version'] = (int) $row['version'];
        }

        return ['items' => $rows, 'total' => $total, 'offset' => $offset, 'limit' => $limit];
    }

    public function slugInUse(string $slug): bool
    {
        return false !== $this->db->fetchOne('SELECT 1 FROM content_pages WHERE slug = ? OR published_slug = ?', [$slug, $slug]);
    }
}
