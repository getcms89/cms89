<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Contracts;

/** Links to features available to the signed-in member. */
interface MemberNavigationProvider
{
    /** @return list<array{label: string, route: string, icon?: string}> */
    public function links(): array;
}
