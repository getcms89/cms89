<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

interface ScriptPermissions
{
    public function consentProvider(): ?ConsentProvider;

    /** Recheck the site policy for the current request, including pages that could start tools automatically. */
    public function allows(string $category, bool $automatic = false): bool;
}
