<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Infrastructure\Routing;

use Cms89\Cms\Content\Contracts\Event\PagePublished;
use Cms89\Cms\Content\Contracts\Event\PageUnpublished;
use Cms89\Cms\Content\Contracts\PageLibrary;
use Symfony\Bundle\FrameworkBundle\Routing\Attribute\AsRoutingConditionService;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Contracts\Service\ResetInterface;

/**
 * The first path segment of every blog URL: the Blog page's address, /blog until someone renames it.
 * Read once per request, and again after a page is published or unpublished.
 */
#[AutoconfigureTag('app.mcp_reset')]
#[AsRoutingConditionService(alias: 'blog_address')]
final class BlogAddress implements ResetInterface
{
    public const string DEFAULT = 'blog';
    public const string PAGE = 'blog.index';

    private ?string $current = null;

    public function __construct(private readonly PageLibrary $pages)
    {
    }

    public function current(): string
    {
        return $this->current ??= $this->pages->feature(self::PAGE)['slug'] ?? self::DEFAULT;
    }

    /** The route condition in BlogRoutes::CONDITION. */
    public function is(mixed $segment): bool
    {
        return $segment === $this->current();
    }

    #[AsEventListener(PagePublished::class)]
    #[AsEventListener(PageUnpublished::class)]
    public function reset(): void
    {
        $this->current = null;
    }
}
