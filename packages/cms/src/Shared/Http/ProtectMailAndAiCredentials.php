<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Http;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\HttpKernel\Profiler\Profiler;

/** SMTP passwords and API keys must not be recorded in a development profiler snapshot. */
#[AsEventListener(event: KernelEvents::REQUEST, priority: 64)]
final readonly class ProtectMailAndAiCredentials
{
    public function __construct(#[Autowire(service: 'profiler')] private ?Profiler $profiler = null)
    {
    }

    public function __invoke(RequestEvent $event): void
    {
        $request = $event->getRequest();
        if (!$request->isMethod('POST')) {
            return;
        }

        $path = rtrim(rawurldecode($request->getPathInfo()), '/');
        if ('/admin/site/email' === $path || str_starts_with($path, '/admin/ai')) {
            $this->profiler?->disable();
        }
    }
}
