<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Persistence;

use Doctrine\Bundle\DoctrineBundle\Attribute\AsDoctrineListener;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\ORM\Event\LoadClassMetadataEventArgs;
use Doctrine\ORM\Events;

/** MySQL only permits expressions as JSON defaults. The entities always supply these fields. */
#[AsDoctrineListener(event: Events::loadClassMetadata)]
final class MySqlJsonDefaults
{
    public function loadClassMetadata(LoadClassMetadataEventArgs $event): void
    {
        $class = $event->getClassMetadata();
        if (!str_starts_with($class->name, 'Cms89\\Cms\\') || !$event->getObjectManager()->getConnection()->getDatabasePlatform() instanceof AbstractMySQLPlatform) {
            return;
        }

        foreach ($class->fieldMappings as $field) {
            if ('json' === $field->type && '[]' === ($field->options['default'] ?? null)) {
                unset($field->options['default']);
            }
        }
    }
}
