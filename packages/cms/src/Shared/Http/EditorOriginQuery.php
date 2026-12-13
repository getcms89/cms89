<?php

declare(strict_types=1);

namespace Cms89\Cms\Shared\Http;

use Symfony\Component\DependencyInjection\Attribute\Exclude;
use Symfony\Component\Validator\Constraints as Assert;

#[Exclude]
final readonly class EditorOriginQuery
{
    public function __construct(
        #[Assert\Choice(choices: ['library', 'posts', 'overview', 'drafts', 'publishing', 'media'])]
        public string $from = 'library',
        #[Assert\Length(max: 200)] public string $q = '',
        #[Assert\Choice(choices: LibraryQuery::STATUSES)] public string $status = 'all',
        #[Assert\Range(min: 1, max: 1000000)] public int $page = 1,
        #[Assert\Choice(choices: ['publication'])] public ?string $panel = null,
        #[Assert\Regex('/\A[a-f0-9]{64}\.(?:jpg|png|webp|pdf|vid)\z/')] public ?string $asset = null,
        #[Assert\Regex('/\A(?:[a-f0-9]{32}|unfiled)\z/')] public ?string $folderId = null,
        #[Assert\Choice(choices: ['image', 'document', 'video'])] public ?string $kind = null,
        #[Assert\Choice(choices: ['unused', 'live', 'history'])] public ?string $usage = null,
        #[Assert\Choice(choices: ['oldest', 'name', 'size'])] public ?string $sort = null,
        #[Assert\Choice(choices: ['archived'])] public ?string $mediaStatus = null,
        #[Assert\Range(min: 0, max: 100000)] public int $offset = 0,
        #[Assert\Regex(LibraryQuery::FILTER_ID)] public string $category = '',
        #[Assert\Regex(LibraryQuery::FILTER_ID)] public string $tag = '',
        #[Assert\Regex(LibraryQuery::FILTER_ID)] public string $series = '',
    ) {
    }

    /** @return array{route: string, label: string, parameters: array} */
    public function destination(string $type): array
    {
        $posts = 'posts' === $this->from || 'post' === $type;

        return match ($this->from) {
            'overview' => ['route' => 'admin_home', 'label' => 'Overview', 'parameters' => []],
            'drafts' => ['route' => 'admin_home', 'label' => 'Overview drafts', 'parameters' => ['view' => 'drafts', '_fragment' => 'desk-activity-title']],
            'publishing' => ['route' => 'admin_publishing', 'label' => 'Scheduled', 'parameters' => $this->page > 1 ? ['page' => $this->page] : []],
            'media' => ['route' => 'admin_media_index', 'label' => 'Media', 'parameters' => $this->mediaParameters()],
            default => [
                'route' => $posts ? 'admin_posts' : 'admin_pages',
                'label' => $posts ? 'Posts' : 'Pages',
                'parameters' => $this->libraryParameters(),
            ],
        };
    }

    /** @return array{back?: array<string, int|string>} */
    public function parameters(): array
    {
        $values = match ($this->from) {
            'library' => $this->libraryParameters(),
            'posts' => ['from' => 'posts', ...$this->libraryParameters()],
            'publishing' => $this->page > 1 ? ['from' => 'publishing', 'page' => $this->page] : ['from' => 'publishing'],
            'media' => ['from' => 'media', ...$this->mediaParameters(forEditor: true)],
            default => ['from' => $this->from],
        };
        if (null !== $this->panel) {
            $values['panel'] = $this->panel;
        }

        return [] === $values ? [] : ['back' => $values];
    }

    public function editorPanel(): ?string
    {
        return $this->panel ?? ('publishing' === $this->from ? 'publication' : null);
    }

    private function libraryParameters(): array
    {
        return (new LibraryQuery($this->q, $this->status, $this->page, $this->category, $this->tag, $this->series))->parameters();
    }

    /** @return array<string, int|string> */
    private function mediaParameters(bool $forEditor = false): array
    {
        return array_filter([
            'asset' => $this->asset, 'q' => trim($this->q), 'folderId' => $this->folderId,
            'kind' => $this->kind, 'usage' => $this->usage, 'sort' => $this->sort,
            ($forEditor ? 'mediaStatus' : 'status') => $this->mediaStatus,
            'offset' => $this->offset,
        ], static fn (int|string|null $value): bool => null !== $value && '' !== $value && 0 !== $value);
    }
}
