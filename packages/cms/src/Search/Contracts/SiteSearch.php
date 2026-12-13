<?php

declare(strict_types=1);

namespace Cms89\Cms\Search\Contracts;

interface SiteSearch
{
    public function search(string $query, string $type = 'all', int $page = 1): SearchPage;
}
