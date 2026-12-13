<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\Application;

use Cms89\Cms\Media\Contracts\GalleryLibrary;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Cms89\Cms\Site\Contracts\SitemapProvider;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

/** Editorial suggestions only. Never fetch a URL supplied in a document. */
final readonly class DraftChecks
{
    /** @param iterable<SitemapProvider> $sitemaps */
    public function __construct(
        private MediaLibrary $media,
        private GalleryLibrary $galleries,
        private UrlGeneratorInterface $urls,
        private PublicationWorkflow $publishing,
        #[AutowireIterator('app.sitemap_provider')]
        private iterable $sitemaps,
    ) {
    }

    /**
     * @param array<string, mixed> $draft
     *
     * @return array{type:string,id:string,version:int,scheduled:bool,issues:list<string>}
     */
    public function review(array $draft): array
    {
        $type = $draft['type'];
        $id = $draft['id'];
        $issues = [];
        if ('post' === $type) {
            if ('' === trim($draft['excerpt'])) {
                $issues[] = 'Write a short excerpt for the post list.';
            }
            if (null === $draft['featuredImage']) {
                $issues[] = 'Consider adding a featured image.';
            }
        }
        if ('' === trim($draft['seo']['description'] ?? '')) {
            $issues[] = 'Consider adding a search description.';
        }
        $images = [];
        foreach (['Featured image' => $draft['featuredImage'] ?? null, 'Social image' => $draft['seo']['socialImage'] ?? null] as $label => $image) {
            if ($image) {
                $images[$label] = $image;
            }
        }
        $links = [];
        $level = $draft['showTitle'] ? 1 : 0;
        foreach ($this->nodes($draft['document']) as $path => $node) {
            $attrs = $node['attrs'] ?? [];
            if ('heading' === $node['type']) {
                $next = $attrs['level'];
                if (1 === $next && $draft['showTitle']) {
                    $issues[] = "$path repeats the title heading level.";
                } elseif ($next > $level + 1) {
                    $issues[] = "$path skips a heading level.";
                }
                if ('' === trim(implode('', array_column($node['content'] ?? [], 'text')))) {
                    $issues[] = "$path is an empty heading.";
                }
                $level = $next;
            }
            if ('image' === $node['type']) {
                $images[$path] = $attrs;
            }
            if ('file' === $node['type'] && null === $this->media->binary(basename($attrs['src']))) {
                $issues[] = "$path has a missing PDF file.";
            }
            if ('gallery' === $node['type']) {
                $members = $attrs['images'];
                if (isset($attrs['galleryId'])) {
                    $gallery = $this->galleries->resolve($attrs['galleryId']);
                    if (!$gallery) {
                        $issues[] = "$path has a missing gallery.";
                        continue;
                    }
                    $members = $gallery->images;
                }
                foreach ($members as $i => $image) {
                    $images[$path.' image '.($i + 1)] = $image;
                }
            }
            foreach ([$node, ...($node['marks'] ?? [])] as $part) {
                if (isset($part['attrs']['href'])) {
                    $links[$part['attrs']['href']] = true;
                }
            }
        }
        foreach ($images as $label => $image) {
            if ('' === trim($image['alt'] ?? '')) {
                $issues[] = "$label has empty alt text. Check that the image is decorative.";
            }
            if (null === $this->media->binary(basename($image['src']))) {
                $issues[] = "$label has a missing image file.";
            }
        }
        foreach ($this->unlistedLinks(array_keys($links)) as $link) {
            $issues[] = "Check the internal link $link. It is absent from the public sitemap.";
        }

        return ['type' => $type, 'id' => $id, 'version' => $draft['version'],
            'scheduled' => null !== $this->publishing->state($type, $id)['schedule'], 'issues' => $issues];
    }

    /**
     * @param array<string, mixed> $node
     *
     * @return iterable<string, array<string, mixed>>
     */
    private function nodes(array $node, string $path = 'Block'): iterable
    {
        foreach ($node['content'] ?? [] as $i => $child) {
            $label = $path.' '.($i + 1);
            yield $label => $child;
            yield from $this->nodes($child, $label);
        }
    }

    /**
     * @param list<int|string> $links
     *
     * @return list<int|string>
     */
    private function unlistedLinks(array $links): array
    {
        $home = $this->urls->generate('cms89_home', [], UrlGeneratorInterface::ABSOLUTE_URL);
        $host = parse_url($home, PHP_URL_HOST);
        $paths = [];
        foreach ($links as $href) {
            $parts = parse_url((string) $href);
            $path = $parts['path'] ?? '';
            if (str_starts_with($path, '/') && '/' !== $path && 0 === strcasecmp($parts['host'] ?? $host, $host)) {
                $paths[$path] = $href;
            }
        }
        if ($paths) {
            foreach ($this->sitemaps as $provider) {
                foreach ($provider->entries() as $entry) {
                    unset($paths[parse_url($entry->url, PHP_URL_PATH)]);
                }
            }
        }

        return array_values($paths);
    }
}
