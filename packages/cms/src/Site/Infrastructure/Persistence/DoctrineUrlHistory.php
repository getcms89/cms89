<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\Infrastructure\Persistence;

use Cms89\Cms\Site\Contracts\PublishedUrlHistory;
use Cms89\Cms\Site\Domain\UrlHistory;
use Cms89\Cms\Site\Domain\UrlHistoryRepository;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\DBAL\Types\Types;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(PublishedUrlHistory::class)]
#[AsAlias(UrlHistoryRepository::class)]
final readonly class DoctrineUrlHistory implements PublishedUrlHistory, UrlHistoryRepository
{
    public function __construct(private Connection $connection)
    {
    }

    public function remember(string $path, string $targetType, string $targetId): void
    {
        $entry = new UrlHistory($path, $targetType, $targetId);
        $path = self::key($path);
        $values = ['target_type' => $entry->targetType, 'target_id' => $entry->targetId, 'recorded_at' => $entry->recordedAt];
        $types = ['recorded_at' => Types::DATETIME_IMMUTABLE];
        if (0 < $this->connection->update('site_url_history', $values, ['path' => $path], $types)) {
            return;
        }
        try {
            $this->connection->insert('site_url_history', ['path' => $path, ...$values], $types);
        } catch (UniqueConstraintViolationException) {
            $this->connection->update('site_url_history', $values, ['path' => $path], $types);
        }
    }

    public function find(string $path): ?UrlHistory
    {
        if (!UrlHistory::validPath($path)) {
            return null;
        }
        $row = $this->connection->fetchAssociative('SELECT * FROM site_url_history WHERE path = ?', [self::key($path)]);

        return false === $row ? null : new UrlHistory($path, $row['target_type'], $row['target_id'], new \DateTimeImmutable($row['recorded_at']));
    }

    private static function key(string $path): string
    {
        // Keep existing paths readable. Two 160-character slugs can exceed the 255-character primary key.
        return strlen($path) <= 255 ? $path : 'sha256:'.hash('sha256', $path);
    }
}
