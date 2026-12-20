<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

interface PluginManager
{
    public const API_VERSION = 4;

    /** Coordinates runtime changes with plugins applying background actions. */
    public const CHANGE_LOCK = 'cms89.plugins';

    /** @return list<PluginView> */
    public function all(): array;

    public function get(string $id): PluginView;

    /** @phpstan-impure Activation can change while a provider processes a request. */
    public function isEnabled(string $id): bool;

    public function settings(string $id): array;

    public function configure(string $id, int $version, array $settings): PluginView;

    public function enable(string $id, int $version): PluginView;

    public function disable(string $id, int $version): PluginView;
}
