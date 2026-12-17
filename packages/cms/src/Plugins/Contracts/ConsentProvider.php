<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

interface ConsentProvider extends PluginProvider
{
    /**
     * @param array<string,mixed> $settings
     *
     * @return array{head:string,banner:string,categories:list<string>,automatic:bool,options:array<string,mixed>}
     */
    public function presentation(array $settings): array;

    /** Supply missing information for scripts from older plugin versions. */
    public function legacyDisclosure(PublicScript $script): ?ScriptDisclosure;
}
