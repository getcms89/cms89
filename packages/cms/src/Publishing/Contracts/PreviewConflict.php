<?php

declare(strict_types=1);

namespace Cms89\Cms\Publishing\Contracts;

use Cms89\Cms\Shared\Error\UserFacingError;

final class PreviewConflict extends UserFacingError
{
    public function __construct()
    {
        parent::__construct('The preview link changed. Reload before updating or revoking it.');
    }
}
