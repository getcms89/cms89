<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Application;

interface PageSidebarContext
{
    public function select(array $choice, string $kind = 'page', bool $isHome = false): array;

    /** Current root document's selections keyed by theme-defined region. */
    public function all(): array;
}
