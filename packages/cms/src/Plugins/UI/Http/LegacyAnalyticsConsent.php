<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\UI\Http;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\ScriptPermissions;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;

/** Protect older Analytics installations during upgrades, including requests from already-open tabs. */
#[AsEventListener]
final readonly class LegacyAnalyticsConsent
{
    public function __construct(private PluginManager $plugins, private ScriptPermissions $permissions)
    {
    }

    public function __invoke(RequestEvent $event): void
    {
        $request = $event->getRequest();
        $attributes = $request->attributes;
        if ('analytics_view' !== $attributes->get('_route') || true === $attributes->get('_cms89_checks_consent')) {
            return;
        }

        // API 4.1 only supported independent Basic counting and returned empty settings.
        if (!$this->plugins->isEnabled('analytics')
            || ('basic' !== ($this->plugins->settings('analytics')['mode'] ?? 'basic')
                && !$this->permissions->allows('analytics', $request->query->has('automatic')))) {
            $event->setResponse(new Response(null, 204, ['Cache-Control' => 'no-store']));
        }
    }
}
