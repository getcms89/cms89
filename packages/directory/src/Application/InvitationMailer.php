<?php

declare(strict_types=1);

namespace Cms89\Directory\Application;

use Cms89\Directory\Domain\Entry;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

interface InvitationMailer
{
    public function available(): bool;

    /**
     * Sends the link that lets the recipient manage the entry.
     *
     * @throws TransportExceptionInterface|\LogicException when the message cannot be sent
     */
    public function send(Entry $entry, string $address, #[\SensitiveParameter] string $token, string $language): void;
}
