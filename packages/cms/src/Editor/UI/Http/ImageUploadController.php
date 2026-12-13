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
final class ImageUploadController extends AbstractController
{
    #[Route('/admin/editor/images', name: 'admin_editor_image_upload', methods: ['POST'], format: 'json')]
    public function __invoke(
        Request $request,
        MediaLibrary $images,
        MediaPresenter $presenter,
        #[MapUploadedFile(new Assert\Image(maxSize: 2000000, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], maxPixels: 20000000))]
        UploadedFile $image,
        #[MapRequestPayload]
        ?MediaUploadPayload $payload = null,
    ): JsonResponse {
        if (!$this->isCsrfTokenValid('page_editor', $request->headers->get('X-CSRF-Token'))) {
            throw $this->createAccessDeniedException('Invalid CSRF token. Reload the editor and try again.');
        }
        try {
            $asset = $images->upload($image->getPathname(), $image->getClientOriginalName(), $payload?->folderId, $payload?->uploadKey, '1' === $payload?->checkDuplicate);
        } catch (DuplicateUpload $duplicate) {
            return $this->json(['duplicate' => $presenter->item($duplicate->item)], 200, ['Cache-Control' => 'no-store']);
        } catch (UserFacingError $e) {
            return $this->json(['message' => $e->getMessage()], 422);
        }

        return $this->json($presenter->item($asset), 201, ['Cache-Control' => 'no-store']);
    }
}
