<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

interface BrowserPluginInstaller extends PluginInstaller
{
    /** Stage a trusted change for confirmation in a fresh request. */
    public function stage(?string $id, ?string $archive, string $csrf): string;

    public function finish(string $ticket): string;
}
