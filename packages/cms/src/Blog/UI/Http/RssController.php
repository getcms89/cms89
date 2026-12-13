<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\UI\Http;

use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Contracts\BlogRoutes;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class RssController extends AbstractController
{
    #[Route('/feed.xml', name: 'blog_rss', methods: ['GET'])]
    #[Route('/{blog}/{type}/{slug}/feed.xml', name: 'blog_term_rss', methods: ['GET'], requirements: [BlogRoutes::PARAMETER => BlogRoutes::ADDRESS, 'type' => 'category|tag', 'slug' => BlogRoutes::ADDRESS], condition: BlogRoutes::CONDITION, priority: BlogRoutes::PRIORITY)]
    public function __invoke(Request $request, PostQueries $posts, TaxonomyCatalog $terms, ?string $type = null, ?string $slug = null): Response
    {
        $term = null;
        if (null !== $type && null !== $slug) {
            $term = $terms->bySlug($type, $slug) ?? throw $this->createNotFoundException();
        }

        $xml = $this->renderView('@blog/public/rss.xml.twig', ['term' => $term, 'posts' => $posts->latest($term)]);
        // Pasted text can contain characters that XML 1.0 forbids even as numeric entities.
        $xml = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x{FFFE}\x{FFFF}]/u', '', $xml) ?? $xml;
        $response = new Response($xml, headers: ['Content-Type' => 'application/rss+xml; charset=UTF-8']);
        $response->setPublic()->setMaxAge(60)->setEtag(hash('sha256', $xml));
        $response->isNotModified($request);

        return $response;
    }
}
