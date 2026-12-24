<?php

declare(strict_types=1);

namespace Cms89\Classifieds\Application;

use Cms89\Classifieds\Domain\Listing;
use Cms89\Cms\Identity\Contracts\ActiveAccounts;
use Cms89\Cms\Site\Contracts\SiteMailer;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Contracts\Translation\TranslatorInterface;

final readonly class ContactRelay
{
    public function __construct(
        private MailerInterface $mailer,
        private ActiveAccounts $accounts,
        private TranslatorInterface $translator,
        #[Autowire('%env(MAILER_FROM)%')] private string $sender,
        #[Autowire('%env(MAILER_DSN)%')] private string $dsn,
        // Earlier plugin API v1 hosts only provide the environment mailer.
        private ?SiteMailer $siteMailer = null,
    ) {
    }

    public function hasRecipient(Listing $listing): bool
    {
        return null !== $this->accounts->emailById($listing->getOwnerId());
    }

    public function send(Listing $listing, string $email, string $message, string $locale): void
    {
        $recipient = $this->accounts->emailById($listing->getOwnerId());
        $enabled = $this->siteMailer?->enabled() ?? !str_starts_with($this->dsn, 'null://');
        if (null === $recipient || !$enabled) {
            throw new TransportException('Classifieds contact delivery is unavailable.');
        }

        $mail = (new Email())->to($recipient)->replyTo($email)
            ->subject($this->translator->trans('mail.subject', domain: 'classifieds', locale: $locale))
            ->text($this->translator->trans('mail.body', ['%title%' => $listing->getTitle(), '%message%' => $message], 'classifieds', $locale));
        if (null !== $this->siteMailer) {
            $this->siteMailer->send($mail);
        } else {
            $this->mailer->send($mail->from($this->sender));
        }
    }
}
