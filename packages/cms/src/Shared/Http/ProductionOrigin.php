<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Http;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\DependencyInjection\Attribute\When;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

/** Match the deployment's public origin before routing can generate absolute URLs. */
#[When(env: 'prod')]
final readonly class ProductionOrigin
{
    public function __construct(#[Autowire('%env(DEFAULT_URI)%')] private string $uri)
    {
    }

    #[AsEventListener(priority: 250)]
    public function check(RequestEvent $event): void
    {
        $request = $event->getRequest();
        if (!$event->isMainRequest()) {
            return;
        }

        $origin = $request->getSchemeAndHttpHost();
        // Hosts with an explicit Symfony allowlist may serve public pages on aliases.
        // OAuth discovery and MCP always use the one configured issuer.
        if ([] !== Request::getTrustedHosts() && !preg_match('~^/(?:oauth|mcp|\.well-known)(?:/|$)~', $request->getPathInfo())) {
            return;
        }
        if (!preg_match('~^https?://~i', $this->uri) || $origin !== Request::create($this->uri)->getSchemeAndHttpHost()) {
            throw new BadRequestHttpException('This request does not match the configured site origin.');
        }
    }
}
