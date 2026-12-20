<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\UI\Http;

use Cms89\Cms\Content\Application\CreatePage;
use Cms89\Cms\Content\Application\DeletePage;
use Cms89\Cms\Content\Application\PageInput;
use Cms89\Cms\Content\Application\PageNotFound;
use Cms89\Cms\Content\Application\PageQueries;
use Cms89\Cms\Content\Application\PublishPage;
use Cms89\Cms\Content\Application\UnpublishPage;
use Cms89\Cms\Content\Application\UpdatePage;
use Cms89\Cms\Content\Contracts\EditConflict;
use Cms89\Cms\Content\Contracts\PageLibrary;
use Cms89\Cms\Content\UI\Form\PageType;
use Cms89\Cms\Publishing\Contracts\PublicationOperations;
use Cms89\Cms\Publishing\Contracts\PublicationQueue;
use Cms89\Cms\Publishing\Contracts\ScheduleConflict;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Http\EditorOriginQuery;
use Cms89\Cms\Shared\Http\LibraryQuery;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\FormError;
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

    #[Route('/pages/new', name: 'admin_page_new', methods: ['GET', 'POST'])]
    public function create(Request $request, CreatePage $create): Response
    {
        $input = new PageInput();
        $form = $this->createForm(PageType::class, $input);
        $form->handleRequest($request);
        if ($form->isSubmitted() && $form->isValid()) {
            try {
                $page = $create($input);
                $this->addFlash('success', 'Draft created.');

                return $this->redirectToRoute('admin_page_edit', ['id' => $page->getId()], Response::HTTP_SEE_OTHER);
            } catch (UserFacingError $e) {
                $form->addError(new FormError($e->getMessage()));
            }
        }

        return $this->render('@content/admin/edit.html.twig', [
            'form' => $form, 'page' => null,
        ], new Response(status: $form->isSubmitted() ? 422 : 200));
    }

    #[Route('/pages/{id}/edit', name: 'admin_page_edit', methods: ['GET', 'POST'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function edit(
        string $id,
        Request $request,
        PageQueries $pages,
        UpdatePage $update,
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] EditorOriginQuery $back = new EditorOriginQuery(),
    ): Response {
        try {
            $page = $pages->get($id);
        } catch (PageNotFound) {
            throw $this->createNotFoundException();
        }
        $input = new PageInput($page->getTitle(), $page->getSlug(), $page->getContent(), $page->isShowTitle(), $page->isShowDate());
        $form = $this->createForm(PageType::class, $input, ['version' => $page->getVersion()]);
        $status = $request->isMethod('POST') ? Response::HTTP_UNPROCESSABLE_ENTITY : Response::HTTP_OK;
        $form->handleRequest($request);
        if ($form->isSubmitted() && $form->isValid()) {
            try {
                $update($id, $input, (int) $form->get('version')->getData());
                $this->addFlash('success', 'Page saved.');

                return $this->redirectToRoute('admin_page_edit', ['id' => $id, ...$back->parameters()], Response::HTTP_SEE_OTHER);
            } catch (EditConflict $e) {
                $form->addError(new FormError($e->getMessage()));
                $status = Response::HTTP_CONFLICT;
            } catch (UserFacingError $e) {
                $form->addError(new FormError($e->getMessage()));
            }
        }

        return $this->render('@content/admin/edit.html.twig', [
            'form' => $form, 'page' => $page, 'back' => $back,
        ], new Response(status: $status));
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
        PublicationOperations $workflow,
        #[MapQueryString(validationFailedStatusCode: 400)] LibraryQuery $query = new LibraryQuery(),
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] ?EditorOriginQuery $back = null,
    ): Response {
        if (!$this->isCsrfTokenValid($action.'_'.$id, $request->request->getString('_token'))) {
            throw $this->createAccessDeniedException('Invalid CSRF token.');
        }
        $version = $request->request->get('version');
        if (!is_string($version) || !preg_match('/^[1-9][0-9]{0,9}$/D', $version)) {
            throw $this->createAccessDeniedException('Reload the page before trying this action.');
        }
        $destination = $back?->destination('page') ?? ['route' => 'admin_pages', 'parameters' => $query->parameters()];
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
            $editorOrigin = $back?->parameters() ?? ([] === $parameters ? [] : ['back' => $parameters]);

            return $this->redirectToRoute('admin_editor_edit', ['id' => $id, '_fragment' => 'publication', ...$editorOrigin], Response::HTTP_SEE_OTHER);
        } catch (UserFacingError $e) {
            $this->addFlash('error', $e->getMessage());

            return $this->redirectToRoute($destination['route'], $destination['parameters'], status: Response::HTTP_SEE_OTHER);
        }
        $this->addFlash('success', match ($action) {
            'publish' => 'Page published.',
            'unpublish' => 'Page returned to draft.',
            'delete' => 'Page deleted.',
        });

        return $this->redirectToRoute($destination['route'], $destination['parameters'], status: Response::HTTP_SEE_OTHER);
    }
}
