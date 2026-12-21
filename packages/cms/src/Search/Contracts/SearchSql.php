<?php

declare(strict_types=1);

namespace Cms89\Cms\Search\Contracts;

final class SearchSql
{
    public static function foldFunction(mixed $native): string
    {
        if ($native instanceof \PDO && 'sqlite' === $native->getAttribute(\PDO::ATTR_DRIVER_NAME)) {
            $native->sqliteCreateFunction('cms89_search_fold', SearchText::fold(...), 1, \PDO::SQLITE_DETERMINISTIC);
            $native->sqliteCreateFunction('cms89_search_locate', SearchText::locate(...), 2, \PDO::SQLITE_DETERMINISTIC);

            return 'cms89_search_fold';
        }

        return 'LOWER';
    }
}
