<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Infrastructure\Mail;

use Cms89\Cms\Identity\Application\AccountMessages;
use Cms89\Cms\Identity\Application\LocalReturnPath;
use Cms89\Cms\Identity\Contracts\MailDelivery;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteIdentityProvider;
use Psr\Log\LoggerInterface;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Contracts\Translation\TranslatorInterface;

/** Account emails, written in the site's language and signed with its name. */
#[AsAlias(AccountMessages::class)]
final readonly class AccountMailer implements AccountMessages
{
    public function __construct(
        private MailerInterface $mailer,
        private UrlGeneratorInterface $urls,
        private LoggerInterface $logger,
        private SiteIdentityProvider $site,
        private TranslatorInterface $translator,
        #[Autowire('%env(MAILER_DSN)%')] private string $dsn,
        #[Autowire('%env(MAILER_FROM)%')] private string $sender,
        #[Autowire('%env(DEFAULT_URI)%')] private string $baseUri,
    ) {
    }

    public function verification(string $email, string $name, string $token, ?string $returnPath = null): bool
    {
        $parameters = ['token' => $token];
        if (null !== $returnPath = LocalReturnPath::validate($returnPath)) {
            $parameters['_target_path'] = $returnPath;
        }
        $url = $this->url('member_verify', $parameters);

        return $this->send($email, 'Verify your %site% account', $name, 'Verify your email address to finish creating your account:', $url, 'This link expires in 24 hours and can be used once. If you did not request an account, ignore this message.');
    }

    public function passwordReset(string $email, string $name, string $token, bool $setup = false, ?string $returnPath = null): bool
    {
        $parameters = ['token' => $token];
        if (null !== $returnPath = LocalReturnPath::validate($returnPath)) {
            $parameters['_target_path'] = $returnPath;
        }
        $url = $this->url('member_reset_password', $parameters);

        return $this->send($email, $setup ? 'Verify your %site% account' : 'Reset your %site% password', $name,
            $setup ? 'Choose a password to verify your email and finish setting up your existing account:' : 'Choose a new password using this link:', $url, 'This link expires in one hour and can be used once. If you did not request it, ignore this message. Your password has not changed.');
    }

    public function emailChange(string $email, string $code, bool $current): void
    {
        if (!$this->send($email, 'Confirm your %site% email change', null,
            $current ? 'Code for your current address' : 'Code for your new address',
            $code, 'Enter this code in your account within 15 minutes. Never share it. If you did not request this change, contact the site administrator.')) {
            throw new UserFacingError('We could not send the verification codes. Try again later.');
        }
    }

    private function url(string $route, array $parameters): string
    {
        $origin = MailDelivery::origin($this->baseUri) ?? throw new \LogicException('Configure a valid DEFAULT_URI for account emails.');

        return $origin.$this->urls->generate($route, $parameters, UrlGeneratorInterface::ABSOLUTE_PATH);
    }

    private function send(string $recipient, string $subject, ?string $name, string $instruction, string $value, string $notice): bool
    {
        if (!MailDelivery::enabled($this->dsn)) {
            return false;
        }
        $site = $this->site->get();
        $say = fn (string $text, array $parameters = []): string => $this->translator->trans($text, $parameters, 'site_member', $site['language']);
        $message = (new Email())->from($this->sender)->to($recipient)
            ->subject($say($subject, ['%site%' => $site['name']]))
            ->text((null === $name ? '' : $say('Hello %name%,', ['%name%' => $name])."\n\n").$say($instruction)."\n\n".$value."\n\n".$say($notice)."\n");
        try {
            $this->mailer->send($message);
        } catch (TransportExceptionInterface $error) {
            $this->logger->error('An account email could not be delivered.', ['exception' => $error]);

            return false;
        }

        return true;
    }
}
