<?php

declare(strict_types=1);

namespace Cms89\Directory\Application;

use Cms89\Directory\Domain\DirectoryConflict;
use Cms89\Directory\Domain\DuplicateRecord;

interface UnitOfWork
{
    /**
     * Runs the work in one transaction and stores every change it made.
     *
     * @template T
     *
     * @param callable(): T $work
     *
     * @return T
     *
     * @throws DirectoryConflict when a concurrent change wins
     * @throws DuplicateRecord   when a slug or name is already taken
     */
    public function run(callable $work, bool $withMedia = false): mixed;
}
