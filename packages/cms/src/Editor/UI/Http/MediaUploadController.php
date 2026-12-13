<?php

declare(strict_types=1);

namespace Cms89\Cms\Editor\UI\Http;

use Cms89\Cms\Media\Contracts\DuplicateUpload;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\HttpKernel\Attribute\MapUploadedFile;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints as Assert;

#[IsGranted('ROLE_EDITOR')]
final class MediaUploadController extends AbstractController
{
    #[Route('/admin/editor/media/upload', name: 'admin_media_upload', methods: ['POST'], format: 'json')]
    public function __invoke(
        Request $request,
        MediaLibrary $media,
        MediaPresenter $presenter,
        #[MapUploadedFile(new Assert\File(maxSize: 10000000, mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']))]
        UploadedFile $file,
        #[MapRequestPayload]
        ?MediaUploadPayload $payload = null,
    ): JsonResponse {
        if (!$this->isCsrfTokenValid('page_editor', $request->headers->get('X-CSRF-Token'))) {
            throw $this->createAccessDeniedException('Invalid CSRF token. Reload the editor and try again.');
        }
        try {
            $item = $media->upload($file->getPathname(), $file->getClientOriginalName(), $payload?->folderId, $payload?->uploadKey, '1' === $payload?->checkDuplicate);

            return $this->json($presenter->item($item), 201, ['Cache-Control' => 'no-store']);
        } catch (DuplicateUpload $duplicate) {
            return $this->json(['duplicate' => $presenter->item($duplicate->item)], 200, ['Cache-Control' => 'no-store']);
        } catch (UserFacingError $error) {
            return $this->json(['message' => $error->getMessage()], 422, ['Cache-Control' => 'no-store']);
        }
    }
}
