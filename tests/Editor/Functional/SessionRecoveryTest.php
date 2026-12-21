<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Identity\Infrastructure\Security\SecurityUser;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class SessionRecoveryTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = static::createClient();
        TestDatabase::reset(static::getContainer()->get(EntityManagerInterface::class));
        static::getContainer()->get(CreateAdministrator::class)('admin@example.test', 'test-password-123');
    }

    private function response(): array
    {
        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    public function testSessionReadRequiresAnEditorAndDoesNotExposeTokensToVisitors(): void
    {
        $this->browser->request('GET', '/admin/editor/session');
        self::assertResponseRedirects('http://localhost/login');

        $em = static::getContainer()->get(EntityManagerInterface::class);
        $visitor = new User('visitor@example.test', 'unused-hash', 'user');
        $em->persist($visitor);
        $em->flush();
        $this->browser->loginUser(new SecurityUser($visitor));
        $this->browser->request('GET', '/admin/editor/session');
        self::assertResponseStatusCodeSame(403);
        self::assertArrayNotHasKey('csrf', $this->response());
    }

    public function testSessionReadPreservesTheExistingTokenAndReportsTheCurrentAccount(): void
    {
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/media');
        $config = json_decode($crawler->filter('[data-media-config]')->attr('data-media-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('/admin/editor/session', $config['mediaSessionUrl']);
        self::assertMatchesRegularExpression('/^[a-f0-9]{32}$/', $config['mediaAccountId']);

        $this->browser->request('GET', $config['mediaSessionUrl']);
        self::assertResponseIsSuccessful();
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('private'));
        $session = $this->response();
        self::assertSame($config['mediaAccountId'], $session['accountId']);
        self::assertNotEmpty($session['csrf']);

        // Reading the session must not invalidate tokens already open in other tabs.
        $this->browser->jsonRequest('POST', $config['mediaFoldersUrl'], ['name' => 'Original tab'], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseStatusCodeSame(201);
        $this->browser->jsonRequest('POST', $config['mediaFoldersUrl'], ['name' => 'Renewed tab'], ['HTTP_X_CSRF_TOKEN' => $session['csrf']]);
        self::assertResponseStatusCodeSame(201);
    }

    public function testFreshLoginReturnsAUsableTokenAfterTheOriginalSessionIsLost(): void
    {
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/media');
        $config = json_decode($crawler->filter('[data-media-config]')->attr('data-media-config'), true, flags: JSON_THROW_ON_ERROR);

        $this->browser->getCookieJar()->clear();
        $this->browser->request('GET', $config['mediaSessionUrl']);
        self::assertResponseRedirects('http://localhost/login');
        $this->login();

        $this->browser->jsonRequest('POST', $config['mediaFoldersUrl'], ['name' => 'Stale token'], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseStatusCodeSame(403);

        $this->browser->request('GET', $config['mediaSessionUrl']);
        self::assertResponseIsSuccessful();
        $session = $this->response();
        self::assertSame($config['mediaAccountId'], $session['accountId']);
        $this->browser->jsonRequest('POST', $config['mediaFoldersUrl'], ['name' => 'Recovered upload'], ['HTTP_X_CSRF_TOKEN' => $session['csrf']]);
        self::assertResponseStatusCodeSame(201);
    }
}
