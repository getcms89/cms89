<?php

declare(strict_types=1);

namespace Cms89\Cms\Backups\Infrastructure;

use Cms89\Cms\Blog\Contracts\Event\PostDeleted;
use Cms89\Cms\Content\Contracts\Event\PageDeleted;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\Bundle\DoctrineBundle\Attribute\AsDoctrineListener;
use Doctrine\ORM\Event\PostPersistEventArgs;
use Doctrine\ORM\Event\PostRemoveEventArgs;
use Doctrine\ORM\Events;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;

/** Event handlers run in the same transaction as the version-checked deletion. */
#[AsDoctrineListener(event: Events::postRemove)]
#[AsDoctrineListener(event: Events::postPersist)]
final readonly class TrackDeletions
{
    public function __construct(private RetiredVersions $versions)
    {
    }

    #[AsEventListener]
    public function pageDeleted(PageDeleted $event): void
    {
        $this->versions->remember('content_pages', $event->version);
    }

    #[AsEventListener]
    public function postDeleted(PostDeleted $event): void
    {
        $this->versions->remember('blog_posts', $event->version);
    }

    public function postPersist(PostPersistEventArgs $event): void
    {
        $em = $event->getObjectManager();
        $entity = $event->getObject();
        $metadata = $em->getClassMetadata($entity::class);
        $table = $metadata->getTableName();
        if (!in_array($table, ['content_pages', 'blog_posts', 'blog_comment_settings', 'site_settings', 'theme_settings'], true)) {
            return;
        }

        // Doctrine inserts version one. These IDs can be reused after deletion or an empty restore.
        $id = $metadata->getIdentifierValues($entity);
        $db = $em->getConnection();
        if ('blog_posts' === $table && $db->fetchOne('SELECT 1 FROM blog_comments WHERE post_id = ? LIMIT 1', [$id['id']])) {
            throw new UserFacingError('A deleted post still has comments under this ID. Start a new post instead.');
        }
        $highest = $this->versions->highest($table, afterInsert: true);
        if ($highest > 0) {
            $db->update($table, [$metadata->getColumnName('version') => $highest + 1], $id);
            $metadata->setFieldValue($entity, 'version', $highest + 1);
            $em->getUnitOfWork()->setOriginalEntityProperty(spl_object_id($entity), 'version', $highest + 1);
        }
    }

    public function postRemove(PostRemoveEventArgs $event): void
    {
        $entity = $event->getObject();
        $metadata = $event->getObjectManager()->getClassMetadata($entity::class);
        if ('publishing_schedules' === $metadata->getTableName()) {
            $this->versions->remember($metadata->getTableName(), (int) $metadata->getFieldValue($entity, 'version'));
        }
    }
}
