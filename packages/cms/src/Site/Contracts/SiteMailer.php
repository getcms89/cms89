<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\Contracts;

use Symfony\Component\Mime\Email;

interface SiteMailer
{
    public function enabled(): bool;

    /** The site supplies the From address. */
    public function send(Email $message): void;
}
