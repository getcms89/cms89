<?php

declare(strict_types=1);

namespace App\Tests\Identity\Infrastructure\Security;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Identity\Infrastructure\Security\SecurityUser;
use Cms89\Cms\Identity\Infrastructure\Security\UserProvider;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class UserSessionTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $editorId;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('admin@example.test', 'test-password-123', 'admin');
        $this->editorId = $users->create('editor@example.test', 'test-password-123', 'editor')->id;
    }

    #[DataProvider('securityChanges')]
    public function testAccountChangesRevokeAlreadyAuthenticatedSessions(string $change): void
    {
        $this->login();
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseIsSuccessful();
        $users = self::getContainer()->get(ManageUsers::class);
        $editor = $users->get($this->editorId);
        $updated = $users->update(
            $editor->id,
            'email' === $change ? 'renamed@example.test' : $editor->email,
            'role' === $change ? 'admin' : $editor->role,
            !in_array($change, ['deactivate', 'reactivate'], true),
            'password' === $change ? 'replacement-password-123' : null,
            'admin@example.test',
            $editor->version,
        );
        if ('reactivate' === $change) {
            // Reactivation must not bring old session cookies back to life.
            $users->update($updated->id, $updated->email, $updated->role, true, null, 'admin@example.test', $updated->version);
        }
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseRedirects('http://localhost/login');
    }

    public static function securityChanges(): iterable
    {
        yield 'password reset' => ['password'];
        yield 'email change' => ['email'];
        yield 'role change' => ['role'];
        yield 'deactivation' => ['deactivate'];
        yield 'deactivate then reactivate' => ['reactivate'];
    }

    public function testPasswordResetRejectsOldCredentialsAndAcceptsNewCredentials(): void
    {
        $users = self::getContainer()->get(ManageUsers::class);
        $editor = $users->get($this->editorId);
        $users->update($editor->id, $editor->email, $editor->role, true, 'replacement-password-123', 'admin@example.test', $editor->version);
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'editor@example.test', '_password' => 'test-password-123']);
        self::assertResponseRedirects('http://localhost/login');
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseRedirects('http://localhost/login');
        $this->login('replacement-password-123', '/admin/pages');
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseIsSuccessful();
    }

    public function testProviderRefreshesTheSameIdentityAfterAnEmailChange(): void
    {
        $user = self::getContainer()->get(UserRepository::class)->find($this->editorId);
        self::assertNotNull($user);
        $oldSession = new SecurityUser($user);
        $users = self::getContainer()->get(ManageUsers::class);
        $users->update($this->editorId, 'renamed@example.test', 'editor', true, null, 'admin@example.test', 1);
        self::getContainer()->get(EntityManagerInterface::class)->refresh($user);
        self::assertSame(1, $oldSession->getVersion());
        self::assertSame('editor@example.test', $oldSession->getUserIdentifier());
        $refreshed = self::getContainer()->get(UserProvider::class)->refreshUser($oldSession);
        self::assertSame($this->editorId, $refreshed->getId());
        self::assertSame('renamed@example.test', $refreshed->getUserIdentifier());
        self::assertFalse($oldSession->isEqualTo($refreshed));
    }

    private function login(string $password = 'test-password-123', string $target = '/admin'): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'editor@example.test', '_password' => $password]);
        self::assertResponseRedirects();
        self::assertSame($target, parse_url($this->browser->getResponse()->headers->get('Location'), PHP_URL_PATH));
    }
}
