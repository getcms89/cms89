<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Persistence;

use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Domain\PostStatus;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\DBAL\ArrayParameterType;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\SQLitePlatform;

final readonly class PostTaxonomyReferences
{
    public function __construct(private Connection $connection)
    {
    }

    public function replace(Post $post): void
    {
        $draft = $post->getTaxonomyIds();
        $published = PostStatus::Published === $post->getStatus() ? $post->getPublishedTaxonomyIds() : [];
        $ids = array_unique([...$draft, ...$published]);
        if ($ids) {
            // The post write already holds SQLite's writer lock. Lock the terms on server databases.
            $terms = $this->connection->createQueryBuilder()->select('id')->from('blog_taxonomy_terms')
                ->where('id IN (:ids)')->setParameter('ids', array_values($ids), ArrayParameterType::STRING)->orderBy('id');
            if (!$this->connection->getDatabasePlatform() instanceof SQLitePlatform) {
                $terms->forUpdate();
            }
            if (count($terms->fetchFirstColumn()) !== count($ids)) {
                throw new UserFacingError('A category or tag no longer exists. Choose another term.');
            }
        }
        $this->remove($post->getId());
        foreach ($ids as $id) {
            $this->connection->insert('blog_post_taxonomies', [
                'post_id' => $post->getId(), 'term_id' => $id,
                'draft' => (int) in_array($id, $draft, true), 'published' => (int) in_array($id, $published, true),
            ]);
        }
    }

    public function remove(string $id): void
    {
        $this->connection->delete('blog_post_taxonomies', ['post_id' => $id]);
    }
}
