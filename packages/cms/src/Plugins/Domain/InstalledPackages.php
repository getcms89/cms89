<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Domain;

/** Versions of the Composer packages that ship the plugins. */
interface InstalledPackages
{
    /** Verify private plugin requirements against the installed package versions. */
    public function checkCompatibility(): void;

    /** @return list<string> Direct runtime dependencies from the installed manifest. */
    public function requirements(string $package): array;

    /** Recheck after acquiring the change lock, since a deployment may have replaced the running code. */
    public function isCurrent(string $package): bool;

    /** The installed version, such as "1.2.0" or "dev-main", or null when the package is not installed. */
    public function version(string $package): ?string;
}
