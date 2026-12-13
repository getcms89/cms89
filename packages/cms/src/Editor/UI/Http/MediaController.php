<?php

declare(strict_types=1);

namespace Cms89\Cms\Editor\UI\Http;

use Cms89\Cms\Media\Contracts\MediaConflict;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Media\Contracts\MediaMissing;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsCsrfTokenValid;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_EDITOR')]
#[Route('/admin/editor/media', format: 'json')]
#[IsCsrfTokenValid(
    'page_editor',
    tokenKey: 'X-CSRF-Token',
    methods: ['POST', 'PUT', 'PATCH', 'DELETE'],
    tokenSource: IsCsrfTokenValid::SOURCE_HEADER,
)]
final class MediaController extends AbstractController
{
    public function __construct(private readonly MediaLibrary $media, private readonly MediaPresenter $presenter)
    {
    }

    #[Route('', name: 'admin_media_library', methods: ['GET'])]
    public function library(
        #[MapQueryString(validationFailedStatusCode: 422, mapWhenEmpty: true)] MediaQuery $query,
    ): JsonResponse {
        return $this->result(function () use ($query): array {
            $page = $this->media->list(
                'unfiled' === $query->folderId ? 'unsorted' : $query->folderId,
                $query->search, $query->offset, $query->limit, $query->contentType, $query->contentId,
                $query->kind, $query->sort, $query->usage, $query->status, $query->focus,
                withSummary: '1' === $query->summary,
            );

            return [
                'items' => array_map($this->presenter->item(...), $page->items),
                'summary' => $page->summary,
                'total' => $page->total, 'offset' => $page->offset, 'limit' => $page->limit,
            ];
        });
    }

    #[Route('/videos', name: 'admin_media_video_create', methods: ['POST'])]
    public function addVideo(#[MapRequestPayload] MediaVideoPayload $payload): JsonResponse
    {
        return $this->result(fn (): array => $this->presenter->item($this->media->addVideo($payload->url, $payload->name, $payload->folderId)), 201);
    }

    #[Route('/folders', name: 'admin_media_folders', methods: ['GET'])]
    public function folders(): JsonResponse
    {
        return $this->result(fn (): array => ['folders' => array_map($this->presenter->folder(...), $this->media->folders())]);
    }

    #[Route('/folders', name: 'admin_media_folder_create', methods: ['POST'])]
    public function createFolder(#[MapRequestPayload] FolderPayload $payload): JsonResponse
    {
        return $this->result(fn (): array => $this->presenter->folder($this->media->createFolder($payload->name)), 201);
    }

    #[Route('/folders/{id}', name: 'admin_media_folder', methods: ['PUT'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function renameFolder(string $id, #[MapRequestPayload] FolderPayload $payload): JsonResponse
    {
        return $this->result(fn (): array => $this->presenter->folder($this->media->renameFolder($id, $payload->name)));
    }

    #[Route('/folders/{id}', name: 'admin_media_folder_delete', methods: ['DELETE'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function deleteFolder(string $id): JsonResponse
    {
        return $this->result(function () use ($id): array {
            $this->media->deleteFolder($id);

            return ['deleted' => true];
        });
    }

    #[Route('/items/{id}', name: 'admin_media_item', methods: ['GET'], requirements: ['id' => '[a-f0-9]{64}\.(jpg|png|webp|pdf|vid)'])]
    public function item(string $id): JsonResponse
    {
        $item = $this->media->find($id);
        if (null === $item) {
            return $this->json(['message' => 'This media item is not in the library.'], 404, ['Cache-Control' => 'private, no-store']);
        }

        return $this->json($this->presenter->item($item), headers: ['Cache-Control' => 'private, no-store']);
    }

    #[Route('/items/{id}', name: 'admin_media_move', methods: ['PATCH'], requirements: ['id' => '[a-f0-9]{64}\.(jpg|png|webp|pdf|vid)'])]
    public function move(string $id, #[MapRequestPayload] MediaMovePayload $payload): JsonResponse
    {
        if (null === $this->media->find($id)) {
            return $this->json(['message' => 'This media item is not in the library.'], 404, ['Cache-Control' => 'private, no-store']);
        }

        return $this->result(fn (): array => $this->presenter->item($this->media->move($id, $payload->folderId, $payload->version)));
    }

    #[Route('/items/{id}/metadata', name: 'admin_media_metadata', methods: ['PUT'], requirements: ['id' => '[a-f0-9]{64}\\.(jpg|png|webp|pdf|vid)'])]
    public function metadata(string $id, #[MapRequestPayload] MediaMetadataPayload $payload): JsonResponse
    {
        return $this->result(fn (): array => $this->presenter->item($this->media->update($id, $payload->version, $payload->name, $payload->alt, $payload->caption)));
    }

    #[Route('/items/{id}/archive', name: 'admin_media_archive', methods: ['POST'], requirements: ['id' => '[a-f0-9]{64}\\.(jpg|png|webp|pdf|vid)'])]
    public function archive(string $id, #[MapRequestPayload] MediaVersionPayload $payload): JsonResponse
    {
        return $this->result(fn (): array => $this->presenter->item($this->media->archive($id, $payload->version)));
    }

    #[Route('/items/{id}/restore', name: 'admin_media_restore', methods: ['POST'], requirements: ['id' => '[a-f0-9]{64}\\.(jpg|png|webp|pdf|vid)'])]
    public function restore(string $id, #[MapRequestPayload] MediaVersionPayload $payload): JsonResponse
    {
        return $this->result(fn (): array => $this->presenter->item($this->media->restore($id, $payload->version)));
    }

    #[Route('/items/{id}/delete', name: 'admin_media_delete', methods: ['POST'], requirements: ['id' => '[a-f0-9]{64}\\.(jpg|png|webp|pdf|vid)'])]
    public function delete(string $id, #[MapRequestPayload] MediaVersionPayload $payload): JsonResponse
    {
        return $this->result(function () use ($id, $payload): array {
            $this->media->delete($id, $payload->version);

            return ['deleted' => true];
        });
    }

    #[Route('/batch', name: 'admin_media_batch', methods: ['POST'])]
    public function batch(#[MapRequestPayload] MediaBatchPayload $payload): JsonResponse
    {
        return $this->result(fn (): array => ['items' => array_map($this->presenter->item(...), $this->media->batch($payload->items, $payload->action, $payload->folderId))]);
    }

    private function result(callable $action, int $status = 200): JsonResponse
    {
        try {
            return $this->json($action(), $status, ['Cache-Control' => 'private, no-store']);
        } catch (MediaMissing $e) {
            return $this->json(['message' => $e->getMessage()], 404, ['Cache-Control' => 'private, no-store']);
        } catch (MediaConflict $e) {
            return $this->json(['message' => $e->getMessage()], 409, ['Cache-Control' => 'private, no-store']);
        } catch (UserFacingError $e) {
            return $this->json(['message' => $e->getMessage()], 422, ['Cache-Control' => 'private, no-store']);
        }
    }
}
