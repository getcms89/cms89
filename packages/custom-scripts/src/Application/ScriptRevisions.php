<?php

declare(strict_types=1);

namespace Cms89\CustomScripts\Application;

use Cms89\CustomScripts\Domain\ScriptRevision;

interface ScriptRevisions
{
    /** @param list<string> $ids
     * @return array<string,array<string,mixed>>
     */
    public function load(array $ids): array;

    /** @param list<string> $discard
     * @param callable():void $publish
     */
    public function replace(?ScriptRevision $next, array $discard, callable $publish): void;
}
