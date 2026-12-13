<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Application;

use Cms89\Cms\Blog\Contracts\BlogTerms;
use Cms89\Cms\Blog\Contracts\TaxonomyCatalog;
use Cms89\Cms\Blog\Domain\TagName;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\String\Slugger\SluggerInterface;

#[AsAlias(BlogTerms::class)]
final readonly class FindOrCreateTerm implements BlogTerms
{
    public function __construct(
        private InlineTags $tags,
        private TaxonomyCatalog $catalog,
        private ManageTaxonomy $terms,
        private ManageSeries $series,
        private SluggerInterface $slugger,
    ) {
    }

    public function findOrCreate(string $kind, string $name): array
    {
        $name = TagName::normalize($name);
        $key = TagName::key($name);
        if ('series' === $kind) {
            $item = array_find($this->series->all(), static fn ($s) => TagName::key($s['title']) === $key)
                ?? $this->series->save(null, 0, $name, '', '');

            return ['kind' => $kind, 'id' => $item['id'], 'name' => $item['title'], 'slug' => $item['slug']];
        }
        $term = match ($kind) {
            'tag' => $this->tags->create($name),
            'category' => array_find($this->catalog->list(), static fn ($t) => 'category' === $t->type && TagName::key($t->name) === $key)
                ?? $this->terms->save(null, 'category', $name, $this->slugger->slug($name)->lower()->toString()),
            default => throw new UserFacingError('Choose a category, tag or series.'),
        };

        return ['kind' => $kind, 'id' => $term->id, 'name' => $term->name, 'slug' => $term->slug];
    }
}
