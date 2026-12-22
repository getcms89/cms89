<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\Application;

use Cms89\Cms\Site\Contracts\PagesWithSubAddresses;
use Cms89\Cms\Site\Domain\SiteSettingsRepository;
use Cms89\Cms\Site\Domain\UrlHistoryRepository;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final readonly class ResolveUrlRedirect
{
    public function __construct(
        private UrlHistoryRepository $history,
        private NavigationTargets $targets,
        private SiteSettingsRepository $settings,
        private UrlGeneratorInterface $urls,
        private PagesWithSubAddresses $subAddresses,
    ) {
    }

    /** @param ?string $pageSlug The page a matched route names, as in /{pageSlug}/contact */
    public function __invoke(string $path, ?string $pageSlug = null): ?string
    {
        $entry = $this->history->find($path);
        $suffix = '';
        // Without a route naming it, the first segment is the page only if addresses live below it, like the blog's.
        $named = null !== $pageSlug;
        $pageSlug ??= explode('/', $path, 3)[1] ?? '';
        if (null === $entry && '' !== $pageSlug && str_starts_with($path, '/'.$pageSlug.'/')) {
            $entry = $this->history->find('/'.$pageSlug);
            if ('page' !== $entry?->targetType || (!$named && !$this->subAddresses->has($entry->targetId))) {
                return null;
            }
            $suffix = substr($path, strlen($pageSlug) + 1);
        }
        if (null === $entry) {
            return null;
        }
        $target = $this->targets->find($entry->targetType, $entry->targetId);
        if (null === $target || 'published' !== $target->status || null === $target->url) {
            return null;
        }
        $url = '' === $suffix && 'page' === $entry->targetType && $entry->targetId === $this->settings->get()?->getHomepageId()
            ? $this->urls->generate('cms89_home') : $target->url;
        if (!str_starts_with($url, '/') || str_starts_with($url, '//') || preg_match('/[\x00-\x20\x7f\\\\]/', $url)) {
            return null;
        }
        $source = rtrim($this->urls->getContext()->getBaseUrl(), '/').$path;

        return $url.$suffix === $source ? null : $url.$suffix;
    }
}
