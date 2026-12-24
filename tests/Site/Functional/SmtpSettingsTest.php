<?php

declare(strict_types=1);

namespace App\Tests\Site\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Identity\Application\AccountMessages;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Plugins\Infrastructure\Security\VaultPluginSecrets;
use Cms89\Cms\Site\Application\SiteEmail;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\FlockStore;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mailer\Transport\Dsn;
use Symfony\Component\Mailer\Transport\TransportFactoryInterface;
use Symfony\Component\Mailer\Transport\TransportInterface;
use Symfony\Component\Mime\Email;

final class SmtpSettingsTest extends WebTestCase
{
    use LogsIn;

    private const FORM = [
        'smtp[host]' => 'smtp.example.org', 'smtp[port]' => '465', 'smtp[username]' => 'mail@example.org',
        'smtp[email]' => 'mail@example.org', 'smtp[name]' => 'News', 'smtp[password]' => 'smtp-p@ss:/%$!',
    ];

    private KernelBrowser $browser;
    private string $root;
    private SiteEmail $mail;
    private array $messages = [];

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $this->browser->disableReboot();
        $this->root = sys_get_temp_dir().'/cms89-mail-'.bin2hex(random_bytes(8));
        $vault = new VaultPluginSecrets($this->root, new LockFactory(new FlockStore()));
        $smtp = $this->createStub(TransportFactoryInterface::class);
        $smtp->method('create')->willReturnCallback(function (Dsn $dsn): TransportInterface {
            $transport = $this->createStub(TransportInterface::class);
            $transport->method('send')->willReturnCallback(function (Email $message) use ($dsn): void {
                $this->messages[] = [$dsn, $message];
                if ('broken.example.org' === $dsn->getHost()) {
                    throw new \RuntimeException('Server rejected '.$dsn->getPassword());
                }
            });

            return $transport;
        });
        $this->mail = new SiteEmail($vault, $this->createStub(MailerInterface::class), 'null://null', 'default@example.org', $smtp);
        self::getContainer()->set(SiteEmail::class, $this->mail);
        $this->browser->request('GET', '/admin/site/email');
        self::assertResponseIsSuccessful();
    }

    protected function tearDown(): void
    {
        if (isset($this->root)) {
            (new Filesystem())->remove($this->root);
        }
        parent::tearDown();
    }

    public function testTrialUsesSubmittedSettingsWithoutSavingOrDisclosingSecrets(): void
    {
        $this->browser->enableProfiler();
        $this->browser->submitForm('Send test email', ['smtp[port]' => '587'] + self::FORM);
        self::assertNull($this->browser->getProfile());
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('body', 'admin@example.test');
        self::assertFalse($this->mail->enabled());
        self::assertCount(1, $this->messages);
        [$dsn, $email] = $this->messages[0];
        self::assertSame('smtp', $dsn->getScheme());
        self::assertSame(587, $dsn->getPort());
        self::assertTrue($dsn->getBooleanOption('require_tls'));
        self::assertSame('admin@example.test', $email->getTo()[0]->getAddress());
        self::assertSame('News', $email->getFrom()[0]->getName());
        self::assertStringNotContainsString(self::FORM['smtp[password]'], $this->browser->getResponse()->getContent());
        $this->browser->submitForm('Send test email', ['smtp[host]' => 'broken.example.org'] + self::FORM);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('body', 'Test email failed');
        self::assertStringNotContainsString(self::FORM['smtp[password]'], $this->browser->getResponse()->getContent());
    }

    public function testEncryptedOverrideSurvivesEditsButCannotBeRedirectedAndCanBeRemoved(): void
    {
        $this->browser->enableProfiler();
        $this->browser->submitForm('Save SMTP settings', self::FORM);
        self::assertNull($this->browser->getProfile());
        self::assertResponseRedirects('/admin/site/email', 303);
        $this->browser->followRedirect();
        self::assertTrue($this->mail->enabled());
        self::assertArrayNotHasKey('password', $this->mail->settings());
        self::assertStringNotContainsString(self::FORM['smtp[password]'], $this->browser->getResponse()->getContent());
        foreach (glob($this->root.'/cms89-mail/*') as $file) {
            self::assertStringNotContainsString(self::FORM['smtp[password]'], file_get_contents($file));
        }
        $this->browser->submitForm('Send test email', ['smtp[host]' => 'changed.example.org']);
        self::assertResponseStatusCodeSame(422);
        self::assertSame([], $this->messages);
        $this->browser->request('GET', '/admin/site/email');
        $this->browser->submitForm('Save SMTP settings', ['smtp[name]' => 'Updated']);
        self::assertResponseRedirects('/admin/site/email', 303);
        $this->browser->followRedirect();
        $accounts = self::getContainer()->get(AccountMessages::class);
        self::assertTrue($accounts->passwordReset('reader@example.test', 'Reader', 'example-token'));
        self::assertCount(1, $this->messages);
        [$dsn, $email] = $this->messages[0];
        self::assertSame('smtps', $dsn->getScheme());
        self::assertSame(self::FORM['smtp[password]'], $dsn->getPassword());
        self::assertSame('Updated', $email->getFrom()[0]->getName());
        $this->browser->submitForm('Remove SMTP settings');
        self::assertResponseRedirects('/admin/site/email', 303);
        self::assertFalse($this->mail->enabled());
        self::assertNull($this->mail->settings());
        self::assertFalse($accounts->passwordReset('reader@example.test', 'Reader', 'example-token'));
    }

    public function testInvalidServerAndMissingCsrfCannotSendOrSave(): void
    {
        $this->browser->enableProfiler();
        $this->browser->submitForm('Save SMTP settings', ['smtp[host]' => 'smtp.example.org?verify_peer=0'] + self::FORM);
        self::assertNull($this->browser->getProfile());
        self::assertResponseStatusCodeSame(422);
        $this->browser->submitForm('Send test email', ['smtp[_token]' => 'invalid'] + self::FORM);
        self::assertResponseStatusCodeSame(422);
        self::assertSame([], $this->messages);
        self::assertFalse($this->mail->enabled());
        $this->browser->request('POST', '/admin/site/email/remove');
        self::assertResponseStatusCodeSame(403);
    }
}
