<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\UI\Http;

use Cms89\Cms\Blog\Application\BlogDiscovery;
use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Contracts\PostDiscussion;
use Cms89\Cms\Blog\Contracts\PostPages;
use Cms89\Cms\Blog\Contracts\PostReference;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Twig\Environment;

#[AsAlias(PostPages::class)]
final readonly class PostPage implements PostPages
{
    public function __construct(
        private PostQueries $posts,
        private BlogDiscovery $discovery,
        private TaxonomyCatalog $terms,
        private Environment $twig,
        private ?PostDiscussion $discussion = null,
    ) {
    }

    public function render(string $slug, Request $request, Response $response = new Response(), int $feedPage = 1): Response
    {
        $post = $this->posts->publishedBySlug($slug);

        return $response->setContent($this->twig->render('@blog/public/post.html.twig', [
            'post' => $post,
            'more_posts' => isset($post->reading['seriesId']) ? [] : $this->discovery->related($post),
            'post_terms' => array_values(array_filter($this->terms->list(), static fn ($term) => in_array($term->id, $post->taxonomyIds, true))),
            'feed_page' => $feedPage,
            'discussion_html' => $this->discussion?->render(new PostReference($post->id, $post->title, $post->title, $post->slug), $request) ?? '',
        ]));
    }
}
