<?php

declare(strict_types=1);

namespace Cms89\Cms\Publishing\Contracts;

interface PublicationOperations extends PublicationWorkflow
{
    /**
     * Run a short transaction under the same lock as content deletion.
     *
     * @template T
     *
     * @param callable(): T $action
     *
     * @return T
     */
    public function withContentLock(string $type, string $id, callable $action): mixed;

    /** @return array<string, mixed> */
    public function shareIfCurrent(string $type, string $id, int $version, int $days, ?string $previewId): array;

    public function revokeIfCurrent(string $type, string $id, ?string $previewId): void;
}
