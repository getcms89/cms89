<?php

declare(strict_types=1);

namespace Cms89\Cms\Search\Application;

use Cms89\Cms\Search\Contracts\SearchItem;
use Cms89\Cms\Search\Contracts\SearchPage;
use Cms89\Cms\Search\Contracts\SearchProvider;
use Cms89\Cms\Search\Contracts\SearchText;
use Cms89\Cms\Search\Contracts\SiteSearch;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;

#[AsAlias(SiteSearch::class)]
final readonly class RegisteredSiteSearch implements SiteSearch
{
    /** @var array<string, SearchProvider> */
    private array $providers;

    /** @param iterable<SearchProvider> $providers */
    public function __construct(#[AutowireIterator('app.search_provider')] iterable $providers)
    {
        $registered = [];
        foreach ($providers as $provider) {
            $type = $provider->type();
            if (!preg_match('/^[a-z][a-z0-9-]{0,39}$/D', $type) || 'all' === $type || isset($registered[$type])) {
                throw new \LogicException('Search providers must declare a unique content type.');
            }
            $registered[$type] = $provider;
        }
        ksort($registered);
        $this->providers = $registered;
    }

    /** @return array<string, string> Type => readable filter label. */
    public function types(): array
    {
        return array_map(static fn (SearchProvider $provider): string => $provider->label(), $this->providers);
    }

    public function search(string $query, string $type = 'all', int $page = 1): SearchPage
    {
        $query = SearchText::query($query);
        if ('all' !== $type && !isset($this->providers[$type])) {
            throw new \InvalidArgumentException('Choose all content or an available content type.');
        }
        if ($page < 1 || $page > SearchPage::MAX_PAGES) {
            throw new \InvalidArgumentException('Choose a valid search results page.');
        }
        if ('' === $query) {
            return new SearchPage([], 0, $query, $type, $page);
        }
        $limit = $page * SearchPage::PER_PAGE;
        $total = 0;
        $items = [];
        foreach ($this->providers as $key => $provider) {
            if ('all' !== $type && $key !== $type) {
                continue;
            }
            $batch = $provider->search($query, $limit);
            $total += $batch->total;
            foreach ($batch->items as $item) {
                $items[$item->type.':'.$item->id] = $item;
            }
        }
        $items = array_values($items);
        usort($items, static fn (SearchItem $a, SearchItem $b): int => $b->score <=> $a->score
            ?: strcmp($b->publishedAt, $a->publishedAt)
            ?: strcmp($a->type, $b->type)
            ?: strcmp($b->id, $a->id)
        );

        return new SearchPage(array_slice($items, ($page - 1) * SearchPage::PER_PAGE, SearchPage::PER_PAGE), $total, $query, $type, $page);
    }
}
