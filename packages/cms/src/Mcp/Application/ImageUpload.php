<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\Application;

use Cms89\Cms\Media\Contracts\DuplicateUpload;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\Validator\Constraints\Image;
use Symfony\Component\Validator\Validator\ValidatorInterface;

final readonly class ImageUpload
{
    // Encoded length of a 2,000,000-byte image including base64 padding.
    public const int MAX_BASE64 = 2666668;

    public function __construct(private MediaLibrary $library, private ValidatorInterface $validator)
    {
    }

    /** @return array{id:string,name:string,version:int,collectionId:?string,reused:bool,alt:string,caption:string} */
    public function save(string $filename, string $base64, string $alt, string $caption, ?string $collectionId): array
    {
        if (strlen($base64) > self::MAX_BASE64 || false === ($bytes = base64_decode($base64, true)) || strlen($bytes) > 2000000) {
            throw new UserFacingError('Supply base64 image data up to 2 MB decoded.');
        }
        if (mb_strlen($alt) > 500 || mb_strlen($caption) > 1000 || str_contains($alt.$caption, "\0")) {
            throw new UserFacingError('Use up to 500 characters for alt text and 1,000 for the caption.');
        }
        $file = tmpfile();
        if (false === $file || fwrite($file, $bytes) !== strlen($bytes)) {
            throw new UserFacingError('Could not prepare the image. Please retry.');
        }
        try {
            $path = stream_get_meta_data($file)['uri'];
            $constraint = new Image(mimeTypes: ['image/jpeg', 'image/png', 'image/webp'], maxPixels: 20000000, detectCorrupted: true);
            if (!preg_match('/\.(?:jpe?g|png|webp)$/iD', $filename) || count($this->validator->validate($path, $constraint))) {
                throw new UserFacingError('Choose a valid JPEG, PNG or WebP image up to 20 megapixels with its file extension.');
            }
            $item = $this->library->upload($path, $filename, $collectionId, checkDuplicate: true);
            if ('' !== $alt || '' !== $caption) {
                $item = $this->library->update($item->id, $item->version, $item->name, $alt, $caption);
            }
            $reused = false;
        } catch (DuplicateUpload $duplicate) {
            $item = $duplicate->item;
            $reused = true;
        } finally {
            fclose($file);
        }

        return ['id' => $item->id, 'name' => $item->name, 'version' => $item->version, 'collectionId' => $item->folderId, 'reused' => $reused, 'alt' => $item->alt, 'caption' => $item->caption];
    }
}
