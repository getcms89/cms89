<?php

declare(strict_types=1);

namespace Cms89\Cms\Editor\UI\Http;

use Cms89\Cms\Blog\Contracts\EditConflict;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\Contracts\PostMissing;
use Cms89\Cms\Blog\Contracts\PostRevisionEditor;
use Cms89\Cms\Blog\Contracts\SeriesCatalog;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Cms89\Cms\Content\Contracts\EditorBlockCatalog;
use Cms89\Cms\Editor\Contracts\DraftReviewProvider;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Cms89\Cms\Publishing\Contracts\ScheduleConflict;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Http\EditorOriginQuery;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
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
final class PostEditorController extends AbstractController
{
    public function __construct(
        private readonly MediaConfiguration $media,
        private readonly EditorBlockCatalog $blocks,
        private readonly TaxonomyCatalog $taxonomies,
        private readonly SiteConfiguration $configuration,
        private readonly SeriesCatalog $series,
        private readonly PublicationWorkflow $workflow,
        private readonly ?DraftReviewProvider $reviews = null,
    ) {
    }

    #[Route('/posts/new', name: 'admin_post_editor_new', methods: ['GET'])]
    public function create(
        PostEditor $posts,
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] EditorOriginQuery $back = new EditorOriginQuery(),
    ): Response {
        return $this->screen([
            'id' => bin2hex(random_bytes(16)), 'title' => '', 'slug' => '',
            'document' => ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph']]],
            'version' => 0, 'status' => 'draft', 'hasUnpublishedChanges' => false,
            'publishedSlug' => null, 'updatedAt' => null, 'showTitle' => true, 'showDate' => true, 'excerpt' => '', 'featuredImage' => null,
        ], $back, $posts);
    }

    #[Route('/posts/{id}', name: 'admin_post_editor_edit', methods: ['GET'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function edit(
        string $id,
        PostEditor $posts,
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] EditorOriginQuery $back = new EditorOriginQuery(),
    ): Response {
        try {
            return $this->screen((array) $posts->get($id), $back, $posts);
        } catch (PostMissing) {
            throw $this->createNotFoundException();
        }
    }

    #[Route('/api/posts/{id}', name: 'admin_post_editor_save', methods: ['PUT'], format: 'json', requirements: ['id' => '[a-f0-9]{32}'])]
    public function save(string $id, #[MapRequestPayload] PostDraftPayload $payload, PostEditor $posts): JsonResponse
    {
        return $this->result(fn () => $posts->save($id, $payload->version, $payload->title, $payload->slug, $payload->document, $payload->showTitle, $payload->showDate, $payload->excerpt, $payload->featuredImage, $payload->taxonomyIds, $payload->seo, $payload->reading));
    }

    #[Route('/api/posts/{id}', name: 'admin_post_editor_load', methods: ['GET'], format: 'json', requirements: ['id' => '[a-f0-9]{32}'])]
    public function load(string $id, PostEditor $posts): JsonResponse
    {
        return $this->result(fn () => $posts->get($id));
    }

    #[Route('/api/posts/{id}/{action}', name: 'admin_post_editor_publish', methods: ['POST'], format: 'json', requirements: ['id' => '[a-f0-9]{32}', 'action' => 'publish|unpublish'])]
    public function publish(
        string $id,
        string $action,
        #[MapRequestPayload] PublicationPayload $payload,
        PostEditor $posts,
    ): JsonResponse {
        return $this->result(fn () => 'publish' === $action
            ? $this->workflow->publishNow('post', $id, $payload->scheduleRevision, static function () use ($posts, $id, $payload) {
                if (!$payload->minor) {
                    return $posts->publish($id, $payload->version);
                }
                if (!$posts instanceof PostRevisionEditor) {
                    throw new UserFacingError('This editor does not support minor corrections.');
                }

                return $posts->publish($id, $payload->version, minor: true);
            })
            : $this->workflow->publishNow('post', $id, $payload->scheduleRevision, fn () => $posts->unpublish($id, $payload->version)));
    }

    #[Route('/posts/preview', name: 'admin_post_editor_preview', methods: ['POST'])]
    public function preview(#[MapRequestPayload] PostPreviewPayload $payload, PostEditor $posts): Response
    {
        try {
            if (!array_is_list($payload->taxonomyIds)) {
                throw new UserFacingError('Choose a list of categories and tags.');
            }
            $terms = [];
            foreach (array_unique($payload->taxonomyIds) as $id) {
                $terms[] = $this->taxonomies->find($id) ?? throw new UserFacingError('A selected category or tag no longer exists.');
            }

            $values = [
                'preview_type' => 'post',
                'post_terms' => $terms,
                'reading_options' => $posts->validateReading($payload->reading ?? []),
                'preview_post_id' => $payload->postId,
                'excerpt' => $payload->excerpt,
                'preview_title' => '' === trim($payload->title) ? 'Untitled post' : $payload->title,
                'document' => $posts->validateDocument($payload->document),
                'show_title' => $payload->showTitle,
                'show_date' => $payload->showDate,
                'featured_image' => $posts->validateFeaturedImage($payload->featuredImage),
                'seo' => $posts->validateSeo($payload->seo ?? []),
            ];
            if (null !== $payload->postId && $posts instanceof PostRevisionEditor) {
                $values['preview_dates'] = $posts->previewDates($payload->postId, [
                    'title' => $values['preview_title'], 'slug' => $payload->slug, 'document' => $values['document'],
                    'showTitle' => $payload->showTitle, 'showDate' => $payload->showDate, 'excerpt' => $payload->excerpt,
                    'featuredImage' => $values['featured_image'], 'taxonomyIds' => $payload->taxonomyIds,
                    'seo' => $values['seo'], 'reading' => $values['reading_options'],
                ], $payload->minor);
            }

            return $this->render('@editor/preview.html.twig', $values, new Response(headers: ['Cache-Control' => 'no-store']));
        } catch (UserFacingError $e) {
            return $this->json(['message' => $e->getMessage()], 422);
        }
    }

    private function result(callable $action): JsonResponse
    {
        try {
            return $this->json($action(), headers: ['Cache-Control' => 'no-store']);
        } catch (PostMissing) {
            return $this->json(['message' => 'Post no longer exists. Your local draft is kept.'], 404);
        } catch (EditConflict $e) {
            return $this->json(['message' => $e->getMessage()], 409);
        } catch (ScheduleConflict $e) {
            return $this->json(['code' => 'schedule_conflict', 'message' => $e->getMessage(), 'schedule' => $e->schedule], Response::HTTP_CONFLICT, headers: ['Cache-Control' => 'private, no-store']);
        } catch (UserFacingError $e) {
            return $this->json(['message' => $e->getMessage()], 422);
        }
    }

    private function screen(array $page, EditorOriginQuery $back, PostEditor $posts): Response
    {
        $destination = $back->destination('post');

        return $this->render('@editor/editor.html.twig', [
            'editor_config' => [
                'contentType' => 'post',
                'supportsMinorCorrections' => $posts instanceof PostRevisionEditor,
                'page' => $page,
                'reviewUrl' => $this->reviews?->reviewUrl('post', $page['id']),
                'publishingTimezone' => $this->configuration->get()->identity['timezone'],
                'publicationUrl' => $this->generateUrl('admin_publication', ['type' => 'post', 'id' => $page['id']]),
                'initialSchedule' => 0 === $page['version'] ? null : $this->workflow->state('post', $page['id'])['schedule'],
                'historyUrl' => $this->generateUrl('admin_history', ['type' => 'post', 'id' => $page['id'], ...$back->parameters()]),
                'seriesOptions' => $this->series->all(),
                'seriesUrl' => $this->generateUrl('admin_series_options'),
                'manageSeriesUrl' => $this->generateUrl('admin_series'),
                'tagsUrl' => $this->generateUrl('admin_editor_tags'),
                'taxonomyTerms' => $this->taxonomies->list(),
                'customBlocks' => $this->blocks->all(),
                ...$this->media->values(),
                'saveUrl' => $this->generateUrl('admin_post_editor_save', ['id' => $page['id']]),
                'publishUrl' => $this->generateUrl('admin_post_editor_publish', ['id' => $page['id'], 'action' => 'publish']),
                'unpublishUrl' => $this->generateUrl('admin_post_editor_publish', ['id' => $page['id'], 'action' => 'unpublish']),
                'editUrl' => $this->generateUrl('admin_post_editor_edit', ['id' => $page['id'], ...$back->parameters()]),
                'previewUrl' => $this->generateUrl('admin_post_editor_preview'),
                'mediaContentType' => 'post',
                'listUrl' => $this->generateUrl($destination['route'], $destination['parameters']),
                'listLabel' => $destination['label'],
                'publicBase' => $this->generateUrl('blog_index').'/',
                'recoveryKey' => 'cms89:'.hash('sha256', $this->getUser()->getUserIdentifier()).':post:'.(0 === $page['version'] ? 'new' : $page['id']),
            ],
        ], new Response(headers: ['Cache-Control' => 'no-store']));
    }
}
