<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

/** Provides scripts for anonymous public content only. Core checks plugin activation. */
interface PublicScriptProvider extends PluginProvider
{
    /** @param array<string,mixed> $settings
     * @return iterable<PublicScript>
     */
    public function scripts(array $settings): iterable;
}
