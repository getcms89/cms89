<?php

declare(strict_types=1);

namespace Cms89\Directory\Application;

use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Directory\Domain\Categories;
use Cms89\Directory\Domain\Category;
use Cms89\Directory\Domain\DirectoryConflict;
use Cms89\Directory\Domain\DuplicateRecord;
use Cms89\Directory\Domain\Entries;
use Cms89\Directory\Domain\Entry;
use Cms89\Directory\Domain\EntryData;
use Symfony\Component\Console\Attribute\Argument;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\Filesystem\Exception\IOExceptionInterface;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Validator\Validator\ValidatorInterface;

#[AsCommand(name: 'cms89:directory:import', description: 'Import published directory entries from a JSON array, skipping existing identifiers.')]
final readonly class ImportDirectory
{
    public function __construct(
        private UnitOfWork $work,
        private Entries $entries,
        private ValidatorInterface $validator,
        private Filesystem $filesystem,
        private MediaLibrary $media,
        private Categories $categories,
    ) {
    }

    public function __invoke(
        SymfonyStyle $io,
        #[Argument(description: 'Path to the directory JSON manifest.')] string $file,
    ): int {
        try {
            $records = json_decode($this->filesystem->readFile($file), true, flags: \JSON_THROW_ON_ERROR);
            if (!is_array($records) || !array_is_list($records)) {
                throw new UserFacingError('The import must contain a JSON array of directory entries.');
            }
            $seen = [];
            $added = 0;
            $this->work->run(function () use ($records, &$seen, &$added): void {
                $categories = [];
                foreach ($records as $index => $record) {
                    try {
                        if (!is_array($record) || !is_string($slug = $record['id'] ?? null)) {
                            throw new UserFacingError('Each entry needs a string id.');
                        }
                        if (isset($seen[$slug])) {
                            throw new UserFacingError('Duplicate directory id: '.$slug);
                        }
                        $seen[$slug] = true;
                        if (null !== $this->entries->find($slug)) {
                            continue;
                        }
                        $this->entries->add($this->entry($slug, $record, $categories));
                        ++$added;
                    } catch (UserFacingError $error) {
                        throw new UserFacingError(sprintf('Entry %d: %s', $index + 1, $error->getMessage()), previous: $error);
                    }
                }
            }, withMedia: true);
        } catch (IOExceptionInterface|\JsonException|UserFacingError|DirectoryConflict|DuplicateRecord $error) {
            $io->error($error->getMessage());

            return Command::FAILURE;
        }
        $io->success(sprintf('%d entries imported; %d existing entries skipped.', $added, count($seen) - $added));

        return Command::SUCCESS;
    }

    /** @param array<string, Category> $categories */
    private function entry(string $slug, array $record, array &$categories): Entry
    {
        $data = new EntryData();
        foreach (['name', 'category', 'address', 'description', 'website', 'source', 'instagram', 'facebook', 'phone', 'hours'] as $field) {
            $value = $record[$field] ?? null;
            if (null !== $value && !is_string($value)) {
                throw new UserFacingError(sprintf('The %s field must be text.', $field));
            }
            if (null !== $value) {
                $value = trim($value);
                $data->$field = '' === $value && in_array($field, ['phone', 'hours'], true) ? null : $value;
            }
        }
        foreach (['latitude', 'longitude'] as $field) {
            $value = $record[$field] ?? null;
            if (null !== $value && !is_int($value) && !is_float($value)) {
                throw new UserFacingError(sprintf('The %s field must be a number.', $field));
            }
            $data->$field = null === $value ? null : (float) $value;
        }
        $errors = $this->validator->validate($data);
        if (count($errors) > 0) {
            throw new UserFacingError((string) $errors[0]->getMessage());
        }

        $categoryKey = Category::key($data->category);
        $category = $categories[$categoryKey] ??= $this->importCategory($data->category);
        $entry = new Entry($slug, $data, $category);
        $entry->administer(null, true);
        $photos = $record['photos'] ?? [];
        if (!is_array($photos) || !array_is_list($photos)) {
            throw new UserFacingError('Photos must be a list of existing media references.');
        }
        foreach ($photos as $photo) {
            if (!is_array($photo) || !is_string($id = $photo['asset'] ?? null) || 'image' !== $this->media->find($id)?->kind) {
                throw new UserFacingError('Choose photos from the CMS media library.');
            }
            foreach (['alt', 'credit', 'creditUrl'] as $field) {
                if (isset($photo[$field]) && !is_string($photo[$field])) {
                    throw new UserFacingError(sprintf('The photo %s field must be text.', $field));
                }
            }
            $entry->addPhoto($id, $photo['alt'] ?? '', $photo['credit'] ?? '', $photo['creditUrl'] ?? null);
        }

        return $entry;
    }

    private function importCategory(string $name): Category
    {
        $category = $this->categories->findByName($name);
        if (null === $category) {
            $category = new Category($name);
            $this->categories->add($category);
        } elseif ($category->version() !== $this->categories->lockVersion($category->id())) {
            throw new UserFacingError('The category changed during import. Run the import again.');
        }

        return $category;
    }
}
