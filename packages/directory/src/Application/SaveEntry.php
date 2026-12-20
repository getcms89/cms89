<?php

declare(strict_types=1);

namespace Cms89\Directory\Application;

use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Directory\Domain\Categories;
use Cms89\Directory\Domain\Category;
use Cms89\Directory\Domain\DirectoryConflict;
use Cms89\Directory\Domain\Entries;
use Cms89\Directory\Domain\Entry;
use Cms89\Directory\Domain\EntryData;
use Cms89\Directory\Domain\OwnershipInvitations;
use Symfony\Component\HttpFoundation\File\UploadedFile;

final readonly class SaveEntry
{
    public function __construct(
        private UnitOfWork $work,
        private MediaLibrary $media,
        private Categories $categories,
        private OwnershipInvitations $invitations,
        private DescriptionFormatting $formatting,
        private Entries $entries,
    ) {
    }

    /**
     * @param list<string>                                     $removedPhotos
     * @param array<string, array{alt: string, position: int}> $photoDetails
     */
    public function __invoke(
        Entry $entry,
        EntryData $data,
        Category $category,
        ?int $version,
        ?string $ownerId,
        ?bool $publish,
        ?UploadedFile $upload,
        string $alt,
        array $removedPhotos,
        array $photoDetails,
        bool $clearOwner = false,
    ): void {
        $this->work->run(function () use ($entry, $data, $category, $version, $ownerId, $publish, $upload, $alt, $removedPhotos, $photoDetails, $clearOwner): void {
            $categories = array_unique([$entry->categoryDefinition()->id(), $category->id()]);
            sort($categories, \SORT_STRING);
            foreach ($categories as $id) {
                if (null === $this->categories->lockVersion($id)) {
                    throw new DirectoryConflict('A category changed.');
                }
            }
            if (null !== $version) {
                $this->entries->lock($entry, $version);
                if (null === $publish && $ownerId !== $entry->ownerId()) {
                    throw new DirectoryConflict('The entry owner changed.');
                }
            }
            $this->formatting->normalize($entry, $data, null === $version);
            if (null !== $upload) {
                $retained = array_filter($entry->photos(), static fn ($photo): bool => !in_array($photo->id(), $removedPhotos, true));
                if (count($retained) >= 4) {
                    throw new UserFacingError('An entry can have up to four photos.');
                }
                $file = $this->media->upload($upload->getPathname(), $upload->getClientOriginalName());
                if ('image' !== $file->kind) {
                    throw new UserFacingError('Choose an image.');
                }
            }

            $entry->revise($data, $category);
            if (null !== $publish) {
                if (null !== $version && ($clearOwner || $ownerId !== $entry->ownerId())) {
                    $this->invitations->revoke($entry);
                }
                $entry->administer($ownerId, $publish);
            }
            foreach ($removedPhotos as $photoId) {
                $entry->removePhoto($photoId);
            }
            $entry->arrangePhotos($photoDetails);
            if (isset($file)) {
                $entry->addPhoto($file->id, $alt);
            }
            if (null === $version) {
                $this->entries->add($entry);
            } else {
                $this->entries->recordChange($entry);
            }
        }, withMedia: null !== $upload);
    }
}
