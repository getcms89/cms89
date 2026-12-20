<?php

declare(strict_types=1);

namespace Cms89\Classifieds\Application;

use Cms89\Classifieds\Domain\Category;
use Cms89\Classifieds\Domain\Listing;
use Cms89\Classifieds\Domain\ListingContent;
use Cms89\Classifieds\Domain\ListingRepository;
use Cms89\Classifieds\Domain\ListingStatus;
use Cms89\Classifieds\Domain\Topic;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\Validator\Constraints\Image;
use Symfony\Component\Validator\Validator\ValidatorInterface;

final readonly class ListingWorkflow
{
    public function __construct(
        private ListingRepository $listings,
        private PhotoStorage $photos,
        private ValidatorInterface $validator,
    ) {
    }

    /** The files a listing photo upload accepts. */
    public static function photoConstraint(): Image
    {
        return new Image(
            maxSize: '4M',
            extensions: ['jpg' => ['image/jpeg'], 'jpeg' => ['image/jpeg'], 'png' => ['image/png'], 'webp' => ['image/webp']],
            maxWidth: 6000, maxHeight: 6000, maxPixels: 12000000,
        );
    }

    /**
     * @param list<UploadedFile> $uploads
     * @param list<string>       $remove
     */
    public function save(
        Listing $listing,
        ListingContent $content,
        array $uploads,
        array $remove,
        \DateTimeImmutable $now,
        ?int $version = null,
        ?Topic $topic = null,
        ?Category $category = null,
    ): void {
        $topicVersion = $topic?->getVersion();
        $old = $listing->getPhotos();
        if ([] !== array_diff($remove, $old)) {
            throw new UserFacingError('A photo was already removed.');
        }
        $remaining = array_values(array_diff($old, $remove));
        if (count($remaining) + count($uploads) > Listing::PHOTO_LIMIT) {
            throw new UserFacingError('Choose at most four photos for a listing.');
        }
        $added = [];
        try {
            foreach ($uploads as $file) {
                $errors = $this->validator->validate($file, self::photoConstraint());
                if (count($errors) > 0) {
                    throw new UserFacingError((string) $errors[0]->getMessage());
                }
                $added[] = $this->photos->store($file);
            }
            $listing->revise($content, [...$remaining, ...$added], $now, $topic, $category);
            $this->listings->save($listing, $version, $topicVersion);
        } catch (\Throwable $error) {
            foreach ($added as $key) {
                $this->photos->remove($key);
            }
            throw $error;
        }

        foreach ($remove as $key) {
            $this->photos->remove($key);
        }
    }

    public function moderate(
        Listing $listing,
        ListingStatus $decision,
        int $version,
        \DateTimeImmutable $now,
        int $lifetime,
    ): void {
        $listing->moderate($decision, $now, $lifetime);
        $this->listings->save($listing, $version);
    }
}
