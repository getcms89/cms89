<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\UI\Http;

use Cms89\Cms\Content\Application\DeletePage;
use Cms89\Cms\Content\Application\PageNotFound;
use Cms89\Cms\Content\Application\PageQueries;
use Cms89\Cms\Content\Application\PublishPage;
use Cms89\Cms\Content\Application\UnpublishPage;
use Cms89\Cms\Content\Contracts\EditConflict;
use Cms89\Cms\Content\Contracts\PageLibrary;
use Cms89\Cms\Publishing\Contracts\PublicationQueue;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Cms89\Cms\Publishing\Contracts\ScheduleConflict;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Http\EditorOriginQuery;
use Cms89\Cms\Shared\Http\LibraryQuery;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_EDITOR')]
#[Route('/admin')]
final class AdminPageController extends AbstractController
{
    #[Route('/pages', name: 'admin_pages', methods: ['GET'])]
    public function index(
        Request $request,
        PageLibrary $pages,
        PublicationQueue $queue,
        SiteConfiguration $site,
        #[MapQueryString(validationFailedStatusCode: 400)] LibraryQuery $query = new LibraryQuery(),
    ): Response {
        $library = $pages->list($query->q, $query->status, $query->page);
        $settings = $site->get();
        $parameters = [
            'library' => $library,
            'query' => $query,
            'homepage_id' => $settings->homepageId,
            'schedules' => $queue->forContent('page', array_column($library['items'], 'id')),
            'timezone' => $settings->identity['timezone'] ?? 'UTC',
        ];
        $response = new Response(headers: ['Cache-Control' => 'private, no-store', 'Vary' => 'X-Requested-With']);

        return $request->isXmlHttpRequest()
            ? $this->renderBlock('@content/admin/index.html.twig', 'library', $parameters, $response)
            : $this->render('@content/admin/index.html.twig', $parameters, $response);
    }

    #[Route('/pages/new', name: 'admin_page_new', methods: ['GET'])]
    #[Route('/pages/{id}/edit', name: 'admin_page_edit', methods: ['GET'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function redirectToEditor(
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] EditorOriginQuery $back = new EditorOriginQuery(),
        ?string $id = null,
    ): Response {
        return null === $id
            ? $this->redirectToRoute('admin_editor_new', $back->parameters())
            : $this->redirectToRoute('admin_editor_edit', ['id' => $id, ...$back->parameters()]);
    }

    #[Route('/pages/{id}/delete', name: 'admin_page_delete_confirmation', methods: ['GET'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function confirmDelete(
        string $id,
        PageQueries $pages,
        #[MapQueryString(validationFailedStatusCode: 400)] LibraryQuery $query = new LibraryQuery(),
    ): Response {
        try {
            $page = $pages->get($id);
        } catch (PageNotFound) {
            throw $this->createNotFoundException();
        }

        if (null !== $page->getRouteKey()) {
            $this->addFlash('error', 'This page belongs to a site feature. Unpublish it instead of deleting it.');

            return $this->redirectToRoute('admin_pages', $query->parameters());
        }

        return $this->render('@content/admin/delete.html.twig', ['page' => $page, 'query' => $query]);
    }

    #[Route('/pages/{id}/{action}', name: 'admin_page_action', methods: ['POST'], requirements: ['id' => '[a-f0-9]{32}', 'action' => 'publish|unpublish|delete'])]
    public function action(
        string $id,
        string $action,
        Request $request,
        PublishPage $publish,
        UnpublishPage $unpublish,
        DeletePage $delete,
        PublicationWorkflow $workflow,
        #[MapQueryString(validationFailedStatusCode: 400)] LibraryQuery $query = new LibraryQuery(),
    ): Response {
        if (!$this->isCsrfTokenValid($action.'_'.$id, $request->request->getString('_token'))) {
            throw $this->createAccessDeniedException('Invalid CSRF token.');
        }
        $version = $request->request->get('version');
        if (!is_string($version) || !preg_match('/^[1-9][0-9]{0,9}$/D', $version)) {
            throw $this->createAccessDeniedException('Reload the page before trying this action.');
        }
        try {
            match ($action) {
                'publish' => $workflow->publishNow('page', $id, null, fn () => $publish($id, (int) $version)),
                'unpublish' => $workflow->publishNow('page', $id, null, fn () => $unpublish($id, (int) $version)),
                'delete' => $workflow->withContentLock('page', $id, fn () => $delete($id, (int) $version)),
                default => throw $this->createNotFoundException(),
            };
        } catch (EditConflict $e) {
            return $this->render('@content/admin/conflict.html.twig', [], new Response(status: Response::HTTP_CONFLICT));
        } catch (PageNotFound) {
            throw $this->createNotFoundException();
        } catch (ScheduleConflict) {
            $this->addFlash('error', 'This page has a publication schedule. Review it in the editor before changing publication.');

            $parameters = $query->parameters();
            $editorOrigin = [] === $parameters ? [] : ['back' => $parameters];

            return $this->redirectToRoute('admin_editor_edit', ['id' => $id, '_fragment' => 'publication', ...$editorOrigin], Response::HTTP_SEE_OTHER);
        } catch (UserFacingError $e) {
            $this->addFlash('error', $e->getMessage());

            return $this->redirectToRoute('admin_pages', $query->parameters(), status: Response::HTTP_SEE_OTHER);
        }
        $this->addFlash('success', match ($action) {
            'publish' => 'Page published.',
            'unpublish' => 'Page returned to draft.',
            'delete' => 'Page deleted.',
        });

        return $this->redirectToRoute('admin_pages', $query->parameters(), status: Response::HTTP_SEE_OTHER);
    }
}
