<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\UI\Http;

use Cms89\Cms\Blog\Application\DeletePost;
use Cms89\Cms\Blog\Contracts\EditConflict;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\Contracts\PostLibrary;
use Cms89\Cms\Blog\Contracts\PostMissing;
use Cms89\Cms\Blog\Contracts\SeriesCatalog;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Cms89\Cms\Content\Contracts\PageLibrary;
use Cms89\Cms\Publishing\Contracts\PublicationOperations;
use Cms89\Cms\Publishing\Contracts\PublicationQueue;
use Cms89\Cms\Publishing\Contracts\ScheduleConflict;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Http\LibraryQuery;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_EDITOR')]
#[Route('/admin/posts')]
final class AdminPostController extends AbstractController
{
    #[Route('', name: 'admin_posts', methods: ['GET'])]
    public function index(
        Request $request,
        PostLibrary $posts,
        TaxonomyCatalog $taxonomy,
        SeriesCatalog $series,
        PageLibrary $pages,
        PublicationQueue $queue,
        SiteConfiguration $site,
        #[MapQueryString(validationFailedStatusCode: 400)] LibraryQuery $query = new LibraryQuery(),
    ): Response {
        $library = $posts->list($query->q, $query->status, $query->page, $query->category, $query->tag, $query->series);
        $choices = ['category' => [], 'tag' => [], 'series' => array_column($series->all(), 'title', 'id')];
        foreach ($taxonomy->list() as $term) {
            $choices[$term->type][$term->id] = $term->name;
        }
        $parameters = [
            'post_filters' => $choices,
            'library' => $library,
            'query' => $query,
            'blog_page' => $pages->feature('blog.index'),
            'schedules' => $queue->forContent('post', array_column($library['items'], 'id')),
            'timezone' => $site->get()->identity['timezone'] ?? 'UTC',
        ];
        $response = new Response(headers: ['Cache-Control' => 'private, no-store', 'Vary' => 'X-Requested-With']);

        return $request->isXmlHttpRequest()
            ? $this->renderBlock('@blog/admin/index.html.twig', 'library', $parameters, $response)
            : $this->render('@blog/admin/index.html.twig', $parameters, $response);
    }

    #[Route('/{id}/delete', name: 'admin_post_delete_confirmation', methods: ['GET'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function confirmDelete(
        string $id,
        PostEditor $posts,
        #[MapQueryString(validationFailedStatusCode: 400)] LibraryQuery $query = new LibraryQuery(),
    ): Response {
        try {
            $post = $posts->get($id);
        } catch (PostMissing) {
            throw $this->createNotFoundException();
        }

        return $this->render('@blog/admin/delete.html.twig', ['post' => $post, 'query' => $query], new Response(headers: ['Cache-Control' => 'no-store']));
    }

    #[Route('/{id}/{action}', name: 'admin_post_action', methods: ['POST'], requirements: ['id' => '[a-f0-9]{32}', 'action' => 'publish|unpublish|delete'])]
    public function action(
        string $id,
        string $action,
        Request $request,
        PostEditor $posts,
        DeletePost $delete,
        PublicationOperations $workflow,
        #[MapQueryString(validationFailedStatusCode: 400)] LibraryQuery $query = new LibraryQuery(),
    ): Response {
        if (!$this->isCsrfTokenValid('post_'.$action.'_'.$id, $request->request->getString('_token'))) {
            throw $this->createAccessDeniedException('Invalid CSRF token.');
        }
        $version = $request->request->get('version');
        if (!is_string($version) || !preg_match('/^[1-9][0-9]{0,9}$/D', $version)) {
            throw $this->createAccessDeniedException('Reload the post before trying this action.');
        }
        try {
            match ($action) {
                'publish' => $workflow->publishNow('post', $id, null, fn () => $posts->publish($id, (int) $version)),
                'unpublish' => $workflow->publishNow('post', $id, null, fn () => $posts->unpublish($id, (int) $version)),
                'delete' => $workflow->withContentLock('post', $id, fn () => $delete($id, (int) $version)),
                default => throw $this->createNotFoundException(),
            };
        } catch (EditConflict $e) {
            return $this->render('@blog/admin/conflict.html.twig', ['message' => $e->getMessage()], new Response(status: Response::HTTP_CONFLICT, headers: ['Cache-Control' => 'no-store']));
        } catch (PostMissing) {
            throw $this->createNotFoundException();
        } catch (ScheduleConflict) {
            $this->addFlash('error', 'This post has a publication schedule. Review it in the editor before changing publication.');

            $parameters = $query->parameters();

            return $this->redirectToRoute('admin_post_editor_edit', ['id' => $id, '_fragment' => 'publication', ...([] === $parameters ? [] : ['back' => $parameters])], Response::HTTP_SEE_OTHER);
        } catch (UserFacingError $e) {
            $this->addFlash('error', $e->getMessage());

            return $this->redirectToRoute('admin_posts', $query->parameters(), status: Response::HTTP_SEE_OTHER);
        }
        $this->addFlash('success', match ($action) {
            'publish' => 'Post published.',
            'unpublish' => 'Post returned to draft.',
            default => 'Post deleted.',
        });

        return $this->redirectToRoute('admin_posts', $query->parameters(), status: Response::HTTP_SEE_OTHER);
    }
}
