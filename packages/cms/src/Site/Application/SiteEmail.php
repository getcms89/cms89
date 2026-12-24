<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\Application;

use Cms89\Cms\Identity\Contracts\MailDelivery;
use Cms89\Cms\Plugins\Contracts\PluginSecrets;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteMailer;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mailer\Transport\Dsn;
use Symfony\Component\Mailer\Transport\Smtp\EsmtpTransportFactory;
use Symfony\Component\Mailer\Transport\TransportFactoryInterface;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;

#[AsAlias(SiteMailer::class)]
final readonly class SiteEmail implements SiteMailer
{
    public function __construct(
        private PluginSecrets $vault,
        private MailerInterface $mailer,
        #[Autowire('%env(MAILER_DSN)%')] private string $dsn,
        #[Autowire('%env(MAILER_FROM)%')] private string $sender,
        private TransportFactoryInterface $smtp = new EsmtpTransportFactory(),
    ) {
    }

    public function enabled(): bool
    {
        try {
            return MailDelivery::enabled($this->dsn) || $this->vault->has('cms89-mail', 'SMTP');
        } catch (\Throwable) {
            return false;
        }
    }

    public function send(Email $message): void
    {
        try {
            $settings = $this->read();
            if (null !== $settings) {
                $this->deliver($settings, $message);

                return;
            }
        } catch (\Throwable) {
            // SMTP replies and connection diagnostics can contain credentials.
            throw new TransportException('SMTP delivery failed.');
        }
        $this->mailer->send($message->from($this->sender));
    }

    /** @return array<string, mixed>|null */
    public function settings(): ?array
    {
        $settings = $this->read();
        if (null !== $settings) {
            unset($settings['password']);
        }

        return $settings;
    }

    /** @param array<string, mixed> $settings */
    public function save(#[\SensitiveParameter] array $settings): void
    {
        $this->store($this->credentials($settings));
    }

    public function clear(): void
    {
        $this->store(null);
    }

    /** @param array<string, mixed> $settings */
    public function test(#[\SensitiveParameter] array $settings, string $recipient): void
    {
        $settings = $this->credentials($settings);
        try {
            $this->deliver($settings, (new Email())->to($recipient)->subject('CMS89 email test')->text('Your CMS89 SMTP test was successful.'));
        } catch (\Throwable) {
            throw new UserFacingError('Test email failed. Check the server, port, login and sender address.');
        }
    }

    /**
     * @param array<string, mixed> $settings
     *
     * @return array<string, mixed>
     */
    private function credentials(#[\SensitiveParameter] array $settings): array
    {
        if ('' === ($settings['password'] ?? '')) {
            $saved = $this->read();
            if (null === $saved || $saved['host'] !== $settings['host'] || $saved['port'] !== $settings['port'] || $saved['username'] !== $settings['username']) {
                throw new UserFacingError('Enter the SMTP password for this server, port and username.');
            }
            $settings['password'] = $saved['password'];
        }

        return $settings;
    }

    /** @param array<string, mixed> $settings */
    private function deliver(#[\SensitiveParameter] array $settings, Email $message): void
    {
        $dsn = new Dsn(465 === $settings['port'] ? 'smtps' : 'smtp', $settings['host'], $settings['username'], $settings['password'], $settings['port'], ['require_tls' => true, 'timeout' => 10]);
        $this->smtp->create($dsn)->send($message->from(new Address($settings['email'], $settings['name'] ?? '')));
    }

    /** @return array<string, mixed>|null */
    private function read(): ?array
    {
        try {
            $json = $this->vault->get('cms89-mail', 'SMTP');

            return null === $json ? null : json_decode($json, true, flags: JSON_THROW_ON_ERROR);
        } catch (\Throwable) {
            throw new UserFacingError('Could not read the SMTP settings. Check the server secret storage.');
        }
    }

    /** @param array<string, mixed>|null $settings */
    private function store(#[\SensitiveParameter] ?array $settings): void
    {
        try {
            $this->vault->set('cms89-mail', 'SMTP', null === $settings ? null : json_encode($settings, JSON_THROW_ON_ERROR));
        } catch (\Throwable) {
            throw new UserFacingError('Could not update SMTP settings. Check PHP Sodium and the server secret storage permissions.');
        }
    }
}
