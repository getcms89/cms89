<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

interface PluginInstaller
{
    public function available(): bool;

    /** Opaque revision used to bind management forms to the installed release. */
    public function revision(string $id): ?string;

    public function update(string $id, string $archive): void;

    public function uninstall(string $id): void;

    public function install(string $archive): string;
}
