<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\Domain;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteIdentity;

final class SiteSettings
{
    private string $id = 'site';
    private int $version = 1;
    private ?string $homepageId = null;
    /** @var list<array<string, mixed>> */
    private array $items = [];
    private array $identity = [];

    /** @param list<array<string, mixed>> $items */
    public function replace(?string $homepageId, array $items): void
    {
        if (null !== $homepageId && !preg_match('/^[a-f0-9]{32}$/D', $homepageId)) {
            throw new UserFacingError('Choose a valid homepage.');
        }
        $items = MenuTree::validate($items);
        $this->homepageId = $homepageId;
        $this->items = $items;
    }

    public function replaceIdentity(array $identity): void
    {
        $this->identity = SiteIdentity::normalize($identity);
    }

    public function getIdentity(): array
    {
        return SiteIdentity::normalize($this->identity);
    }

    /** The public website's language, read without rebuilding the whole identity. */
    public function getLanguage(): string
    {
        $language = $this->identity['language'] ?? null;

        return is_string($language) ? $language : SiteIdentity::defaults()['language'];
    }

    public function getId(): string
    {
        return $this->id;
    }

    public function getVersion(): int
    {
        return $this->version;
    }

    public function getHomepageId(): ?string
    {
        return $this->homepageId;
    }

    /** @return list<array<string, mixed>> */
    public function getItems(): array
    {
        // MySQL reorders JSON object keys. Preserve the same shape for strict no-op comparisons.
        return MenuTree::validate($this->items);
    }
}
