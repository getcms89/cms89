<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Contracts;

interface UploadTransaction
{
    /**
     * Keep uploaded files protected through the owning database transaction.
     *
     * @template T
     *
     * @param callable(): T $transaction
     *
     * @return T
     */
    public function run(callable $transaction): mixed;
}
