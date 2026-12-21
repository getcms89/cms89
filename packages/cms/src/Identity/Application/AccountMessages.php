<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Application;

interface AccountMessages
{
    public function verification(string $email, string $name, string $token, ?string $returnPath = null): bool;

    public function emailChange(string $email, string $code, bool $current): void;

    public function passwordReset(string $email, string $name, string $token, bool $setup = false, ?string $returnPath = null): bool;
}
