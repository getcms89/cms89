<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Contracts;

interface PublishedPageTitles
{
    /**
     * @param list<string> $ids
     *
     * @return array<string, string> live titles keyed by page ID, without loading the documents
     */
    public function publishedTitles(array $ids): array;
}
