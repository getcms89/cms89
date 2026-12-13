<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Contracts;

interface PostLibrary
{
    public function list(string $search, string $status, int $page, string $category = '', string $tag = '', string $series = ''): array;
}
