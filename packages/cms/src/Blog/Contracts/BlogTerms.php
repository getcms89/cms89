<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Contracts;

interface BlogTerms
{
    /** @return array{id:string, kind:string, name:string, slug:string} */
    public function findOrCreate(string $kind, string $name): array;
}
