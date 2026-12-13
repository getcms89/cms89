<?php

declare(strict_types=1);

namespace App\Tests\Mcp;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Mcp\Application\Connections;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class ConnectionsHttpTest extends WebTestCase
{
    public function testConnectionCredentialIsShownOnceAndOwnedConnectionsCanBeRevokedWithCsrf(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('admin@mcp.test', 'test-password-123');
        $browser->request('GET', '/admin/connections');
        self::assertResponseRedirects('http://localhost/login');
        $browser->request('GET', '/login');
        $browser->submitForm('Sign in', ['_username' => 'admin@mcp.test', '_password' => 'test-password-123']);
        $browser->request('GET', '/admin/connections');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[aria-current="page"][href="/admin/connections"]');
        // Signing in is the main way: one address, no token, the first app's steps already open.
        // The test site runs on localhost, which Claude cannot reach from the internet, so it is not offered.
        $page = $browser->getCrawler();
        self::assertSame('http://localhost/mcp', $page->filter('#mcp-address')->attr('value'));
        self::assertSame(['claude-code', 'cursor', 'vscode', 'other'], $page->filter('[data-mcp-app]')->each(static fn ($app): string => $app->attr('data-mcp-app')));
        self::assertCount(1, $page->filter('[data-mcp-app="claude-code"][open]'));
        self::assertSame('claude mcp add --transport http --scope user cms89 http://localhost/mcp', $page->filter('#mcp-app-claude-code')->text());
        self::assertSame(['mcpServers' => ['cms89' => ['url' => 'http://localhost/mcp']]], json_decode($page->filter('#mcp-app-cursor')->text(), true, flags: JSON_THROW_ON_ERROR));
        self::assertSame(['servers' => ['cms89' => ['type' => 'http', 'url' => 'http://localhost/mcp']]], json_decode($page->filter('#mcp-app-vscode')->text(), true, flags: JSON_THROW_ON_ERROR));
        self::assertSelectorTextContains('[data-mcp-notice]', 'runs on this computer');
        // A token is the collapsed fallback; its setups appear once there is a token to put in them.
        self::assertSelectorNotExists('[data-mcp-advanced][open]');
        self::assertSelectorNotExists('[data-mcp-client]');
        $values = $page->selectButton('Create token')->form()->getPhpValues();
        unset($values['connection']['permissions']);
        $values['connection']['name'] = 'No permission';
        $browser->request('POST', '/admin/connections', $values);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorNotExists('[data-mcp-created]');
        $browser->enableProfiler();
        $browser->submitForm('Create token', ['connection[name]' => 'Local assistant', 'connection[permissions]' => 'preview', 'connection[extras]' => ['upload'], 'connection[days]' => '7']);
        self::assertResponseStatusCodeSame(201);
        self::assertNull($browser->getProfile(), 'One-time credentials must not be kept in a profiler snapshot.');
        self::assertTrue($browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $setup = $browser->getCrawler();
        self::assertSame(1, preg_match('/^http:\/\/localhost\/mcp\nAuthorization: Bearer (cms89_mcp_[a-f0-9]{64})$/D', $setup->filter('#mcp-configuration-headers')->text(normalizeWhitespace: false), $match));
        $token = $match[1];
        $connection = self::getContainer()->get(Connections::class)->authenticate($token);
        self::assertSame(['read', 'draft', 'preview', 'upload'], $connection->scopes);
        self::assertSelectorTextContains('[data-mcp-created]', 'Local assistant');
        // On the computer the site runs on, apps can also start the server themselves.
        self::assertSame(['headers', 'claude-desktop', 'other'], $setup->filter('[data-mcp-client]')->each(static fn ($client): string => $client->attr('data-mcp-client')));
        self::assertCount(1, $setup->filter('[data-mcp-advanced][open]'));
        self::assertCount(1, $setup->filter('[data-mcp-client="headers"][open]'));
        self::assertStringContainsString('"CMS_MCP_TOKEN": "'.$token.'"', $setup->filter('#mcp-configuration-claude-desktop')->text());
        self::assertStringContainsString('mcp:server', $setup->filter('#mcp-configuration-other')->text());
        self::assertStringContainsString('--env=test', $setup->filter('#mcp-configuration-other')->text());
        $browser->request('GET', '/admin/connections');
        self::assertStringNotContainsString($token, $browser->getResponse()->getContent());
        self::assertSelectorNotExists('[data-mcp-client]');
        $browser->request('POST', '/admin/connections/'.$connection->id.'/revoke', ['_token' => 'bad']);
        self::assertResponseStatusCodeSame(403);
        $browser->request('GET', '/admin/connections');
        $browser->submitForm('Revoke Local assistant');
        self::assertResponseStatusCodeSame(303);
        $browser->followRedirect();
        self::assertSelectorTextContains('[aria-label="Your AI connections"]', 'Revoked');
        $this->expectException(UserFacingError::class);
        self::getContainer()->get(Connections::class)->authenticate($token);
    }

    public function testAPublicSiteOffersClaudeAndOnlySetupsThatWorkFromAnotherComputer(): void
    {
        $browser = self::createClient(server: ['HTTP_HOST' => 'cms.example', 'HTTPS' => 'on']);
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        self::getContainer()->get(ManageUsers::class)->create('public@mcp.test', 'test-password-123', 'editor');
        $browser->request('GET', '/login');
        $browser->submitForm('Sign in', ['_username' => 'public@mcp.test', '_password' => 'test-password-123']);
        $browser->request('GET', '/admin/connections');
        self::assertResponseIsSuccessful();
        $page = $browser->getCrawler();
        self::assertSame('https://cms.example/mcp', $page->filter('#mcp-address')->attr('value'));
        self::assertSelectorNotExists('[data-mcp-notice]');
        self::assertSame(['claude', 'claude-code', 'cursor', 'vscode', 'other'], $page->filter('[data-mcp-app]')->each(static fn ($app): string => $app->attr('data-mcp-app')));
        self::assertCount(1, $page->filter('[data-mcp-app="claude"][open]'));
        self::assertSelectorTextContains('[data-mcp-app="claude"]', 'Add custom connector');
        // Paths on the server mean nothing on the editor's computer, so only the header setup is offered.
        $browser->submitForm('Create token', ['connection[name]' => 'Remote app', 'connection[permissions]' => 'read']);
        self::assertResponseStatusCodeSame(201);
        self::assertSame(['headers'], $browser->getCrawler()->filter('[data-mcp-client]')->each(static fn ($client): string => $client->attr('data-mcp-client')));
        self::assertStringNotContainsString('mcp:server', $browser->getResponse()->getContent());
    }

    public function testVisitorsCannotCreateConnectionsAndOneEditorCannotRevokeAnothersConnection(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $first = $users->create('first@mcp.test', 'test-password-123', 'editor');
        $second = $users->create('second@mcp.test', 'test-password-123', 'editor');
        $reader = $users->create('reader@mcp.test', 'test-password-123', 'user');
        $connections = self::getContainer()->get(Connections::class);
        $c = $connections->create($first->id, 'Private assistant', ['read']);
        try {
            $connections->revoke($second->id, $c['connection']->id);
            self::fail('Other owners cannot revoke.');
        } catch (UserFacingError $e) {
            self::assertStringContainsString('unavailable', $e->getMessage());
        }
        $browser->request('GET', '/login');
        $browser->submitForm('Sign in', ['_username' => $reader->email, '_password' => 'test-password-123']);
        $browser->request('GET', '/admin/connections');
        self::assertResponseStatusCodeSame(403);
        // A signed-in browser session does not open the MCP endpoint: only a connection's token does.
        $browser->request('GET', '/mcp');
        self::assertResponseStatusCodeSame(401);
        self::assertNotNull($connections->authenticate($c['token']));
    }

    public function testAccountChangesAreClearlyShownAsInvalidatedConnections(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $owner = $users->create('changed@mcp.test', 'test-password-123', 'editor', 'Editor', 'original-editor');
        $admin = $users->create('manager@mcp.test', 'test-password-123', 'admin');
        self::getContainer()->get(Connections::class)->create($owner->id, 'Older connection', ['read']);
        $users->update($owner->id, $owner->email, 'editor', true, null, $admin->email, $owner->version, username: 'renamed-editor');
        $browser->request('GET', '/login');
        $browser->submitForm('Sign in', ['_username' => $owner->email, '_password' => 'test-password-123']);
        $browser->request('GET', '/admin/connections');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[aria-label="Your AI connections"]', 'Account changed');
    }
}
