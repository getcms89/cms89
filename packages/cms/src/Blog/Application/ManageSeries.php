<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Application;

use Cms89\Cms\Blog\Contracts\SeriesCatalog;
use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Domain\Series;
use Cms89\Cms\Blog\Domain\SeriesRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\String\Slugger\SluggerInterface;

#[AsAlias(SeriesCatalog::class)]
final readonly class ManageSeries implements SeriesCatalog
{
    public function __construct(private SeriesRepository $series, private SluggerInterface $slugger)
    {
    }

    public function all(): array
    {
        return array_map($this->view(...), $this->series->all());
    }

    public function find(string $id): ?array
    {
        $item = $this->series->find($id);

        return null === $item ? null : $this->view($item);
    }

    private function view(Series $s): array
    {
        return ['id' => $s->getId(), 'title' => $s->getTitle(), 'slug' => $s->getSlug(), 'description' => $s->getDescription(), 'version' => $s->getVersion()];
    }

    public function save(
        ?string $id,
        int $version,
        string $title,
        string $slug,
        string $description,
        array $postIds = [],
    ): array {
        $item = null === $id ? null : $this->series->find($id);
        if (null !== $id && null === $item) {
            throw new UserFacingError('This series is no longer available.');
        }
        if (($item?->getVersion() ?? 0) !== $version) {
            throw new UserFacingError('This series changed. Reload it before saving.');
        }
        $slug = '' === trim($slug) ? $this->slugger->slug($title)->lower()->toString() : trim($slug);
        $other = $this->series->bySlug($slug);
        if (null !== $other && $other->getId() !== $id) {
            throw new UserFacingError('Another series already uses that address.');
        }
        $allowed = null === $id ? [] : array_map(static fn (Post $p) => $p->getId(), $this->series->members($id, false));
        if (array_diff($postIds, $allowed)) {
            throw new UserFacingError('One of these posts is not assigned to this series. Reload the list.');
        }
        if (null === $item) {
            $item = new Series(bin2hex(random_bytes(16)), $title, $slug, $description, $postIds);
        } else {
            $item->revise($title, $slug, $description, $postIds);
        }
        $this->series->save($item);

        return $this->view($item);
    }

    public function members(string $id, bool $publishedOnly = false): array
    {
        $series = $this->series->find($id) ?? throw new UserFacingError('This series is no longer available.');
        $members = $this->series->members($id, $publishedOnly);
        $positions = array_flip($series->getPostIds());
        usort($members, static fn (Post $a, Post $b) => ($positions[$a->getId()] ?? PHP_INT_MAX) <=> ($positions[$b->getId()] ?? PHP_INT_MAX));

        return $members;
    }

    public function remove(string $id, int $version): void
    {
        $item = $this->series->find($id) ?? throw new UserFacingError('This series is no longer available.');
        if ($item->getVersion() !== $version) {
            throw new UserFacingError('This series changed. Reload it before deleting.');
        }
        $this->series->remove($item);
    }
}
