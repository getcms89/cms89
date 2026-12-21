<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Domain;

/**
 * An included theme the administrator removed from Appearance. Included themes come
 * back with every CMS89 update, so removing one hides it instead of deleting it.
 */
final class RemovedTheme
{
    private \DateTimeImmutable $removedAt;

    public function __construct(private string $themeId)
    {
        $this->removedAt = new \DateTimeImmutable();
    }
}
