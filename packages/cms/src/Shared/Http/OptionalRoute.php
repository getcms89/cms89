<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Http;

use Symfony\Component\Routing\Exception\ExceptionInterface as RoutingException;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

/** A plugin's optional link must not prevent the host from rendering a page. */
final readonly class OptionalRoute
{
    public function __construct(private UrlGeneratorInterface $urls)
    {
    }

    /** @param array<string, mixed> $parameters */
    public function generate(?string $route, array $parameters = []): ?string
    {
        if (null === $route) {
            return null;
        }
        try {
            $url = $this->urls->generate($route, $parameters);
        } catch (RoutingException) {
            return null;
        }

        // With strict requirements disabled Symfony can return an empty URL.
        return '' === $url ? null : $url;
    }
}
