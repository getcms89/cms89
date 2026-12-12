<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\UI\Presentation;

use Cms89\Cms\Blog\Application\PostFeedSettings;
use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Application\PostViews;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Cms89\Cms\Content\Contracts\BlockPresentation;
use Cms89\Cms\Content\Contracts\DynamicBlockRenderer;
use Cms89\Cms\Site\Contracts\SiteIdentityProvider;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Contracts\Translation\TranslatorInterface;

#[AutoconfigureTag('app.document_block_renderer')]
final readonly class BlogPostsBlockRenderer implements DynamicBlockRenderer
{
    public function __construct(
        private PostQueries $posts,
        private UrlGeneratorInterface $urls,
        private TaxonomyCatalog $taxonomy,
        private RequestStack $requests,
        private SiteIdentityProvider $site,
        private TranslatorInterface $translator,
    ) {
    }

    public function name(): string
    {
        return 'blog.posts';
    }

    public function present(array $settings, array $context): BlockPresentation
    {
        $settings = PostFeedSettings::normalize($settings);
        $page = $context['pageNumber'] ?? 1;
        if (!is_int($page) || $page < 1 || $page > 100000 || (!$settings['showPagination'] && $page > 1 && !($context['hasPagination'] ?? false))) {
            throw new NotFoundHttpException();
        }
        $page = $settings['showPagination'] ? $page : 1;
        $base = $context['paginationUrl'] ?? $this->urls->generate('blog_index');
        $url = static function (int $number = 1, ?string $category = null) use ($base): string {
            $parameters = array_filter(['category' => $category, 'page' => $number > 1 ? $number : null], static fn ($value) => null !== $value);

            return [] === $parameters ? $base : $base.(str_contains($base, '?') ? '&' : '?').http_build_query($parameters);
        };

        $tabs = [];
        $categoryUrls = [];
        $active = null;
        $terms = null;
        $preview = (bool) ($context['mediaPreview'] ?? false);
        if ($settings['categoryTabs'] && $settings['showPagination'] && null === $settings['categoryId']) {
            $eligible = array_fill_keys($this->posts->publishedCategoryIds($settings['tagId']), true);
            $requested = $preview ? null : ($this->requests->getCurrentRequest()?->query->all()['category'] ?? null);
            $terms = $this->taxonomy->list();
            foreach ($terms as $term) {
                if (!isset($eligible[$term->id])) {
                    continue;
                }
                $categoryUrl = $url(category: $term->slug);
                $tabs[] = ['label' => $term->name, 'url' => $categoryUrl, 'current' => $requested === $term->slug];
                if (!$preview) {
                    $categoryUrls[$term->id] = $categoryUrl;
                }
                if ($requested === $term->slug) {
                    $active = $term;
                }
            }
            if ([] !== $tabs) {
                array_unshift($tabs, ['label' => '' !== $settings['allCategoriesLabel'] ? $settings['allCategoriesLabel'] : $this->translator->trans('All categories', domain: 'site_blog', locale: $this->site->language()), 'url' => $url(), 'current' => null === $active]);
            }
        }

        $archive = $this->posts->published($page, $settings['pageSize'], $active->id ?? $settings['categoryId'], $settings['tagId']);
        if ($page > 1 && [] === $archive->items) {
            throw new NotFoundHttpException();
        }
        $totalPages = $settings['showPagination'] ? max(1, (int) ceil($archive->total / $archive->perPage)) : 1;
        $termViews = [];
        if ([] !== $archive->items) {
            foreach ($terms ??= $this->taxonomy->list() as $term) {
                $route = 'category' === $term->type ? 'blog_category' : 'blog_tag';
                $termViews[$term->id] = [
                    'type' => $term->type, 'name' => $term->name, 'slug' => $term->slug,
                    'url' => $categoryUrls[$term->id] ?? $this->urls->generate($route, ['slug' => $term->slug]),
                ];
            }
        }
        $metadata = [];
        foreach ($archive->items as $post) {
            $categories = $tags = [];
            foreach ($post->taxonomyIds as $id) {
                if (!isset($termViews[$id])) {
                    continue;
                }
                $term = $termViews[$id];
                $item = ['name' => $term['name'], 'slug' => $term['slug'], 'url' => $term['url']];
                if ('category' === $term['type']) {
                    $categories[] = $item;
                } else {
                    $tags[] = $item;
                }
            }
            $metadata[$post->id] = [
                'categories' => $categories, 'tags' => $tags,
                'readingMinutes' => PostViews::readingMinutes($post->plainText),
            ];
        }

        return new BlockPresentation('@blog/blocks/posts.html.twig', [
            'archive' => $archive,
            'settings' => $settings,
            'post_metadata' => $metadata,
            'total_pages' => $totalPages,
            'previous_url' => $page > 1 ? $url($page - 1, $active?->slug) : null,
            'next_url' => $page < $totalPages ? $url($page + 1, $active?->slug) : null,
            'category_tabs' => $tabs,
            'category_tabs_preview' => $preview,
        ]);
    }
}
