<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

interface ScriptPermissions
{
    public function consentProvider(): ?ConsentProvider;

    /** Site policy only. The visitor's decision is still required by the browser policy. */
    public function allows(string $category): bool;
}
