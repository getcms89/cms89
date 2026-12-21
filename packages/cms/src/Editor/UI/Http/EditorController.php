<?php

declare(strict_types=1);

namespace Cms89\Cms\Editor\UI\Http;

use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Cms89\Cms\Content\Contracts\EditConflict;
use Cms89\Cms\Content\Contracts\EditorBlockCatalog;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Contracts\PageMissing;
use Cms89\Cms\Content\Contracts\PagePresentations;
use Cms89\Cms\Content\Contracts\PublishedPage;
use Cms89\Cms\Content\Contracts\SidebarPreference;
use Cms89\Cms\Editor\Contracts\DraftReviewProvider;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Cms89\Cms\Publishing\Contracts\ScheduleConflict;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Http\EditorOriginQuery;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Site\Contracts\SiteNavigation;
use Cms89\Cms\Themes\Contracts\PageSidebarChoices;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryParameter;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsCsrfTokenValid;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_EDITOR')]
#[Route('/admin/editor')]
#[IsCsrfTokenValid(
    'page_editor',
    tokenKey: 'X-CSRF-Token',
    methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
    tokenSource: IsCsrfTokenValid::SOURCE_HEADER,
)]
final class EditorController extends AbstractController
{
    public function __construct(
        private readonly MediaConfiguration $media,
        private readonly EditorBlockCatalog $blocks,
        private readonly TaxonomyCatalog $taxonomies,
        private readonly PageSidebarChoices $sidebars,
        private readonly SiteNavigation $site,
        private readonly SiteConfiguration $configuration,
        private readonly PublicationWorkflow $workflow,
        private readonly ?DraftReviewProvider $reviews = null,
    ) {
    }

    #[Route('/sidebar-options', name: 'admin_editor_sidebar_options', methods: ['GET'], format: 'json')]
    public function sidebarOptions(
        PageEditor $pages,
        #[MapQueryString(validationFailedStatusCode: 400)] SidebarOptionsQuery $query = new SidebarOptionsQuery(),
    ): JsonResponse {
        try {
            $page = null === $query->pageId ? null : (array) $pages->get($query->pageId);
        } catch (PageMissing) {
            throw $this->createNotFoundException('This page is no longer available.');
        }

        return $this->json($this->sidebarOptionsValues($page['sidebar'] ?? [], $page), headers: ['Cache-Control' => 'private, no-store']);
    }

    /** A plugin screen can open a new page that already holds its block, named after it. */
    #[Route('/new', name: 'admin_editor_new', methods: ['GET'])]
    public function create(
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] EditorOriginQuery $back = new EditorOriginQuery(),
        #[MapQueryParameter] ?string $block = null,
    ): Response {
        $definition = null === $block ? null : array_find($this->blocks->all(), static fn (array $candidate): bool => $block === ($candidate['name'] ?? null));
        $content = null === $definition ? [] : [['type' => 'dynamicBlock', 'attrs' => ['name' => $definition['name'], 'settings' => $definition['defaults'] ?? []]]];

        return $this->screen([
            'id' => bin2hex(random_bytes(16)), 'title' => $definition['label'] ?? '', 'slug' => '',
            'document' => ['version' => 1, 'type' => 'doc', 'content' => [...$content, ['type' => 'paragraph']]],
            'version' => 0, 'status' => 'draft', 'hasUnpublishedChanges' => false,
            'publishedSlug' => null, 'updatedAt' => null, 'showTitle' => true, 'showDate' => true, 'sidebar' => [],
        ], $back);
    }

    #[Route('/pages/{id}', name: 'admin_editor_edit', methods: ['GET'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function edit(
        string $id,
        PageEditor $pages,
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] EditorOriginQuery $back = new EditorOriginQuery(),
    ): Response {
        try {
            return $this->screen((array) $pages->get($id), $back);
        } catch (PageMissing) {
            throw $this->createNotFoundException();
        }
    }

    #[Route('/api/pages/{id}', name: 'admin_editor_save', methods: ['PUT'], format: 'json', requirements: ['id' => '[a-f0-9]{32}'])]
    public function save(string $id, #[MapRequestPayload] DraftPayload $payload, PageEditor $pages): JsonResponse
    {
        return $this->result(fn () => $pages->save($id, $payload->version, $payload->title, $payload->slug, $payload->document, $payload->showTitle, $payload->showDate, $payload->seo, $payload->sidebar));
    }

    #[Route('/api/pages/{id}', name: 'admin_editor_load', methods: ['GET'], format: 'json', requirements: ['id' => '[a-f0-9]{32}'])]
    public function load(string $id, PageEditor $pages): JsonResponse
    {
        return $this->result(fn () => $pages->get($id));
    }

    #[Route('/api/pages/{id}/{action}', name: 'admin_editor_publish', methods: ['POST'], format: 'json', requirements: ['id' => '[a-f0-9]{32}', 'action' => 'publish|unpublish'])]
    public function publish(
        string $id,
        string $action,
        #[MapRequestPayload] PublicationPayload $payload,
        PageEditor $pages,
    ): JsonResponse {
        return $this->result(function () use ($id, $action, $payload, $pages): EditorPage|array {
            if ('unpublish' === $action) {
                return $this->workflow->publishNow('page', $id, $payload->scheduleRevision, fn () => $pages->unpublish($id, $payload->version));
            }
            $published = $this->workflow->publishNow('page', $id, $payload->scheduleRevision, fn () => $pages->publish($id, $payload->version));
            $setupUrl = $this->homepageSetupUrl($published->id);

            return null === $setupUrl ? $published : [...(array) $published, 'homepageSetupUrl' => $setupUrl];
        });
    }

    #[Route('/preview', name: 'admin_editor_preview', methods: ['POST'])]
    public function preview(
        #[MapRequestPayload] PreviewPayload $payload,
        PageEditor $pages,
        PagePresentations $views,
    ): Response {
        try {
            $document = $pages->validateDocument($payload->document);
            $page = null === $payload->pageId ? null : $pages->get($payload->pageId);
            $sidebar = SidebarPreference::normalize($payload->sidebar ?? $page->sidebar ?? []);
            if ($sidebar !== ($page->sidebar ?? [])) {
                $sidebar = $this->sidebars->validate($sidebar, $page?->id, $page?->routeKey, $page->sidebar ?? []);
            }
            if (null !== $page && null !== $page->routeKey) {
                $snapshot = new PublishedPage(
                    $page->id, '' === trim($payload->title) ? 'Untitled page' : $payload->title,
                    $page->slug, '', $document, new \DateTimeImmutable(),
                    $payload->showTitle, $payload->showDate, $page->routeKey, $pages->validateSeo($payload->seo ?? []), $sidebar,
                );
                $view = $views->present($snapshot, $this->site->homepageId() === $page->id);

                return $this->render($view->template, [...$view->parameters, 'force_public_layout' => true, 'editor_preview' => true], new Response(headers: ['Cache-Control' => 'no-store']));
            }

            return $this->render('@editor/preview.html.twig', [
                'preview_title' => '' === trim($payload->title) ? 'Untitled page' : $payload->title,
                'document' => $document,
                'page_sidebar_choice' => $sidebar,
                'is_homepage' => null !== $page && $this->site->homepageId() === $page->id,
                'show_title' => $payload->showTitle,
                'show_date' => $payload->showDate,
                'seo' => $pages->validateSeo($payload->seo ?? []),
            ], new Response(headers: ['Cache-Control' => 'no-store']));
        } catch (PageMissing) {
            throw $this->createNotFoundException();
        } catch (UserFacingError $e) {
            return $this->json(['message' => $e->getMessage()], 422);
        }
    }

    private function result(callable $action): JsonResponse
    {
        try {
            return $this->json($action(), headers: ['Cache-Control' => 'no-store']);
        } catch (PageMissing) {
            return $this->json(['message' => 'Page no longer exists. Your local draft is kept.'], 404);
        } catch (EditConflict $e) {
            return $this->json(['message' => $e->getMessage()], 409);
        } catch (ScheduleConflict $e) {
            return $this->json(['code' => 'schedule_conflict', 'message' => $e->getMessage(), 'schedule' => $e->schedule], Response::HTTP_CONFLICT, headers: ['Cache-Control' => 'private, no-store']);
        } catch (UserFacingError $e) {
            return $this->json(['message' => $e->getMessage()], 422);
        }
    }

    private function sidebarOptionsValues(array $stored = [], ?array $page = null): array
    {
        $options = $this->sidebars->options($stored, $page['id'] ?? null, $page['routeKey'] ?? null);
        $options['manageUrl'] = $options['supported'] && $this->isGranted('ROLE_ADMIN')
            ? $this->generateUrl('admin_theme_variations', ['id' => $options['theme']])
            : null;
        $options['refreshUrl'] = $this->generateUrl('admin_editor_sidebar_options', null === $page || 0 === $page['version'] ? [] : ['pageId' => $page['id']]);

        return $options;
    }

    private function homepageSetupUrl(string $pageId): ?string
    {
        return $this->isGranted('ROLE_ADMIN') && null === $this->site->homepageId()
            ? $this->generateUrl('admin_site_navigation', ['homepageCandidate' => $pageId, '_fragment' => 'homepage'])
            : null;
    }

    private function screen(array $page, EditorOriginQuery $back): Response
    {
        $sidebarOptions = $this->sidebarOptionsValues($page['sidebar'] ?? [], $page);
        $destination = $back->destination('page');
        $site = $this->configuration->get();

        return $this->render('@editor/editor.html.twig', [
            'editor_config' => [
                'page' => $page,
                'isHomepage' => $site->homepageId === $page['id'],
                'homepageSetupUrl' => 'published' === $page['status'] ? $this->homepageSetupUrl($page['id']) : null,
                'menuSetupUrl' => $this->isGranted('ROLE_ADMIN') ? $this->generateUrl('admin_site_navigation', ['menuCandidate' => $page['id'], '_fragment' => 'add-to-menu', ...$back->parameters()]) : null,
                'reviewUrl' => $this->reviews?->reviewUrl('page', $page['id']),
                'sidebarOptions' => $sidebarOptions,
                'publishingTimezone' => $site->identity['timezone'],
                'publicationUrl' => $this->generateUrl('admin_publication', ['type' => 'page', 'id' => $page['id']]),
                'initialSchedule' => 0 === $page['version'] ? null : $this->workflow->state('page', $page['id'])['schedule'],
                'historyUrl' => $this->generateUrl('admin_history', ['type' => 'page', 'id' => $page['id'], ...$back->parameters()]),
                'taxonomyTerms' => $this->taxonomies->list(),
                'customBlocks' => $this->blocks->all(),
                ...$this->media->values(),
                'saveUrl' => $this->generateUrl('admin_editor_save', ['id' => $page['id']]),
                'publishUrl' => $this->generateUrl('admin_editor_publish', ['id' => $page['id'], 'action' => 'publish']),
                'unpublishUrl' => $this->generateUrl('admin_editor_publish', ['id' => $page['id'], 'action' => 'unpublish']),
                'editUrl' => $this->generateUrl('admin_editor_edit', ['id' => $page['id'], ...$back->parameters()]),
                'previewUrl' => $this->generateUrl('admin_editor_preview'),
                'mediaContentType' => 'page',
                'listUrl' => $this->generateUrl($destination['route'], $destination['parameters']),
                'listLabel' => $destination['label'],
                'backParameters' => $back->parameters(),
                'publicBase' => $this->generateUrl('cms89_home'),
                'recoveryKey' => 'cms89:'.hash('sha256', $this->getUser()->getUserIdentifier()).':'.(0 === $page['version'] ? 'new' : $page['id']),
            ],
        ], new Response(headers: ['Cache-Control' => 'no-store']));
    }
}
