<?php

declare(strict_types=1);

namespace App\Tests\Mcp;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Mcp\Application\Connections;
use Cms89\Cms\Mcp\Domain\Connection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** An AI app connects the way Claude does: discover, register, send the editor to sign in, collect tokens, call tools. */
final class SignInHttpTest extends WebTestCase
{
    private const string CALLBACK = 'https://claude.ai/api/mcp/auth_callback';

    public function testAnAppSignsInWithPkceRefreshesAndCallsToolsUntilRevoked(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        self::getContainer()->get(ManageUsers::class)->create('editor@mcp.test', 'test-password-123', 'editor');

        // Without a token, /mcp answers 401 and points to the protected resource metadata.
        $this->mcp($browser, null, 'initialize', self::initialize());
        self::assertResponseStatusCodeSame(401);
        self::assertSame('Bearer resource_metadata="http://localhost/.well-known/oauth-protected-resource/mcp"', $browser->getResponse()->headers->get('WWW-Authenticate'));

        $browser->request('GET', '/.well-known/oauth-protected-resource/mcp');
        $resource = self::json($browser);
        self::assertSame('http://localhost/mcp', $resource['resource']);
        self::assertSame(['http://localhost'], $resource['authorization_servers']);
        $browser->request('GET', '/.well-known/oauth-authorization-server');
        $server = self::json($browser);
        self::assertSame('http://localhost', $server['issuer']);
        self::assertSame(['S256'], $server['code_challenge_methods_supported']);
        self::assertSame(['none'], $server['token_endpoint_auth_methods_supported']);
        self::assertSame('http://localhost/oauth/register', $server['registration_endpoint']);

        $clientId = $this->register($browser, 'Claude', [self::CALLBACK]);

        // The editor signs in, comes back to the sign-in page and allows drafts.
        [$verifier, $challenge] = self::pkce();
        $authorize = '/oauth/authorize?'.http_build_query(['response_type' => 'code', 'client_id' => $clientId, 'redirect_uri' => self::CALLBACK, 'code_challenge' => $challenge, 'code_challenge_method' => 'S256', 'state' => 'xyz', 'resource' => 'http://localhost/mcp']);
        $browser->request('GET', $authorize);
        self::assertResponseRedirects('http://localhost/login');
        $browser->followRedirect();
        $browser->submitForm('Sign in', ['_username' => 'editor@mcp.test', '_password' => 'test-password-123']);
        // Symfony saves the return address with its query sorted; the parameters are the same.
        $return = (string) $browser->getResponse()->headers->get('Location');
        self::assertStringStartsWith('http://localhost/oauth/authorize?', $return);
        parse_str((string) parse_url($return, PHP_URL_QUERY), $returned);
        parse_str((string) parse_url($authorize, PHP_URL_QUERY), $sent);
        self::assertEquals($sent, $returned);
        $browser->followRedirect();
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Connect Claude to');
        self::assertSelectorTextContains('.mcp-consent', 'claude.ai');
        self::assertSelectorTextContains('.mcp-consent', 'editor@mcp.test');
        self::assertTrue($browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $browser->submitForm('Allow', ['consent[permissions]' => 'draft', 'consent[extras]' => ['upload', 'organize', 'taxonomy']]);
        self::assertResponseStatusCodeSame(303);
        $back = (string) $browser->getResponse()->headers->get('Location');
        self::assertStringStartsWith(self::CALLBACK.'?code=', $back);
        parse_str((string) parse_url($back, PHP_URL_QUERY), $answer);
        self::assertSame('xyz', $answer['state']);
        self::assertSame('http://localhost', $answer['iss']);

        $tokens = $this->token($browser, ['grant_type' => 'authorization_code', 'code' => $answer['code'], 'redirect_uri' => self::CALLBACK, 'client_id' => $clientId, 'code_verifier' => $verifier]);
        self::assertResponseIsSuccessful();
        self::assertTrue($browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertSame('Bearer', $tokens['token_type']);
        self::assertSame(3600, $tokens['expires_in']);
        self::assertSame('read draft upload organize taxonomy', $tokens['scope']);
        self::assertMatchesRegularExpression('/^cms89_mcp_[a-f0-9]{64}$/D', $tokens['access_token']);
        self::assertMatchesRegularExpression('/^cms89_refresh_[a-f0-9]{64}$/D', $tokens['refresh_token']);

        $this->mcp($browser, $tokens['access_token'], 'initialize', self::initialize());
        $sessionId = (string) $browser->getResponse()->headers->get('Mcp-Session-Id');
        $this->mcp($browser, $tokens['access_token'], 'notifications/initialized', null, $sessionId);
        $upload = ['name' => 'upload_image', 'arguments' => ['filename' => 'Chart.png', 'alt' => 'Chart', 'base64' => 'iVBORw0KGgoAAAANSUhEUgAAAA8AAAARCAIAAACNaGH2AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAEElEQVQokWNgGAWjYBRAAAADDgABldX1DAAAAABJRU5ErkJggg==']];
        $response = $this->mcp($browser, $tokens['access_token'], 'tools/call', $upload, $sessionId);
        self::assertFalse($response['result']['isError'] ?? false);
        self::assertStringContainsString('/media/images/', $response['result']['content'][0]['text']);

        // The code works once; using it again ends what it opened.
        $reused = $this->token($browser, ['grant_type' => 'authorization_code', 'code' => $answer['code'], 'redirect_uri' => self::CALLBACK, 'client_id' => $clientId, 'code_verifier' => $verifier]);
        self::assertResponseStatusCodeSame(400);
        self::assertSame('invalid_grant', $reused['error']);
        $this->mcp($browser, $tokens['access_token'], 'initialize', self::initialize());
        self::assertResponseStatusCodeSame(401);

        // A fresh sign-in, as the app would do after that error.
        [$verifier, $challenge] = self::pkce();
        $browser->request('GET', '/oauth/authorize?'.http_build_query(['response_type' => 'code', 'client_id' => $clientId, 'redirect_uri' => self::CALLBACK, 'code_challenge' => $challenge, 'code_challenge_method' => 'S256', 'state' => 'again']));
        $browser->submitForm('Allow');
        parse_str((string) parse_url((string) $browser->getResponse()->headers->get('Location'), PHP_URL_QUERY), $answer);
        $tokens = $this->token($browser, ['grant_type' => 'authorization_code', 'code' => $answer['code'], 'redirect_uri' => self::CALLBACK, 'client_id' => $clientId, 'code_verifier' => $verifier]);
        self::assertSame('read draft', $tokens['scope'], 'Allow keeps the suggested access: drafts.');

        // The token works over Streamable HTTP, as the signed-in editor.
        $session = $this->mcp($browser, $tokens['access_token'], 'initialize', self::initialize());
        self::assertResponseIsSuccessful();
        self::assertSame('CMS89', $session['result']['serverInfo']['name']);
        $sessionId = (string) $browser->getResponse()->headers->get('Mcp-Session-Id');
        self::assertNotSame('', $sessionId);
        $this->mcp($browser, $tokens['access_token'], 'notifications/initialized', null, $sessionId);
        $tools = $this->mcp($browser, $tokens['access_token'], 'tools/list', [], $sessionId);
        self::assertContains('create_draft', array_column($tools['result']['tools'], 'name'));
        $context = $this->mcp($browser, $tokens['access_token'], 'tools/call', ['name' => 'get_editor_context', 'arguments' => (object) []], $sessionId);
        self::assertFalse($context['result']['isError'] ?? false, json_encode($context, JSON_THROW_ON_ERROR));

        $denied = $this->mcp($browser, $tokens['access_token'], 'tools/call', $upload, $sessionId);
        self::assertTrue($denied['result']['isError']);
        self::assertStringContainsString('upload access', $denied['result']['content'][0]['text']);

        // Refreshing replaces both tokens; the old ones stop working.
        $renewed = $this->token($browser, ['grant_type' => 'refresh_token', 'refresh_token' => $tokens['refresh_token'], 'client_id' => $clientId]);
        self::assertResponseIsSuccessful();
        self::assertNotSame($tokens['access_token'], $renewed['access_token']);
        $this->mcp($browser, $tokens['access_token'], 'tools/list', [], $sessionId);
        self::assertResponseStatusCodeSame(401);
        self::assertStringContainsString('error="invalid_token"', (string) $browser->getResponse()->headers->get('WWW-Authenticate'));
        $stale = $this->token($browser, ['grant_type' => 'refresh_token', 'refresh_token' => $tokens['refresh_token'], 'client_id' => $clientId]);
        self::assertSame('invalid_grant', $stale['error']);
        $this->mcp($browser, $renewed['access_token'], 'tools/list', [], $sessionId);
        self::assertResponseIsSuccessful();
        // Another app's client_id is refused; an app that leaves it out can still refresh.
        self::assertSame('invalid_grant', $this->token($browser, ['grant_type' => 'refresh_token', 'refresh_token' => $renewed['refresh_token'], 'client_id' => str_repeat('b', 32)])['error']);
        // Using the app keeps it connected: a refresh moves the end of the connection to 90 days away.
        self::getContainer()->get(EntityManagerInterface::class)->createQuery('UPDATE '.Connection::class.' c SET c.expiresAt = :soon')->setParameter('soon', new \DateTimeImmutable('+1 day'), Types::DATETIME_IMMUTABLE)->execute();
        $renewed = $this->token($browser, ['grant_type' => 'refresh_token', 'refresh_token' => $renewed['refresh_token']]);
        self::assertResponseIsSuccessful();
        self::assertGreaterThan(new \DateTimeImmutable('+89 days'), self::getContainer()->get(Connections::class)->authenticate($renewed['access_token'])->expiresAt);

        // The editor sees one connection named after the app, and can disconnect it.
        $browser->request('GET', '/admin/connections');
        self::assertSelectorTextContains('[aria-label="Your AI connections"]', 'Claude');
        self::assertCount(1, $browser->getCrawler()->filter('[aria-label="Your AI connections"] tbody tr:contains("Active")'));
        $browser->submitForm('Revoke Claude');
        $this->mcp($browser, $renewed['access_token'], 'tools/list', [], $sessionId);
        self::assertResponseStatusCodeSame(401);
        $ended = $this->token($browser, ['grant_type' => 'refresh_token', 'refresh_token' => $renewed['refresh_token'], 'client_id' => $clientId]);
        self::assertSame('invalid_grant', $ended['error']);
    }

    public function testACopiedTokenWorksInARequestHeaderUntilRevoked(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $editor = self::getContainer()->get(ManageUsers::class)->create('editor@mcp.test', 'test-password-123', 'editor');
        $connections = self::getContainer()->get(Connections::class);
        $created = $connections->create($editor->id, 'Header app', ['read']);

        $session = $this->mcp($browser, $created['token'], 'initialize', self::initialize());
        self::assertResponseIsSuccessful();
        self::assertSame('CMS89', $session['result']['serverInfo']['name']);
        $connections->revoke($editor->id, $created['connection']->id);
        $this->mcp($browser, $created['token'], 'initialize', self::initialize());
        self::assertResponseStatusCodeSame(401);
    }

    public function testSignInRefusesUnsafeAppsAndRequests(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('editor@mcp.test', 'test-password-123', 'editor');
        $users->create('reader@mcp.test', 'test-password-123', 'user');

        foreach (['http://evil.example/callback', 'javascript:alert(1)', 'https://claude.ai/callback#fragment'] as $unsafe) {
            $browser->jsonRequest('POST', '/oauth/register', ['client_name' => 'App', 'redirect_uris' => [$unsafe]]);
            self::assertResponseStatusCodeSame(400);
            self::assertSame('invalid_redirect_uri', self::json($browser)['error'], $unsafe);
        }
        $browser->request('POST', '/oauth/register', ['redirect_uris' => self::CALLBACK]);
        self::assertResponseStatusCodeSame(400);
        self::assertSame('invalid_client_metadata', self::json($browser)['error']);
        $browser->jsonRequest('POST', '/oauth/register', ['client_name' => 'App']);
        self::assertResponseStatusCodeSame(400);
        self::assertSame('invalid_client_metadata', self::json($browser)['error']);

        // Desktop apps register a loopback address and may come back on any port.
        $clientId = $this->register($browser, "Desktop\napp", ['http://localhost/callback']);
        $browser->request('GET', '/login');
        $browser->submitForm('Sign in', ['_username' => 'editor@mcp.test', '_password' => 'test-password-123']);
        [$verifier, $challenge] = self::pkce();
        $request = ['response_type' => 'code', 'client_id' => $clientId, 'redirect_uri' => 'http://localhost:3118/callback', 'code_challenge' => $challenge, 'code_challenge_method' => 'S256', 'state' => 's'];
        $browser->request('GET', '/oauth/authorize?'.http_build_query($request));
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Connect Desktop app to');
        self::assertSelectorTextContains('.mcp-consent', 'an app on this device');

        // An unknown app or return address is shown here, never followed.
        foreach ([['client_id' => str_repeat('a', 32)], ['redirect_uri' => 'https://evil.example/callback'], ['redirect_uri' => 'http://localhost:3118/other']] as $change) {
            $browser->request('GET', '/oauth/authorize?'.http_build_query($change + $request));
            self::assertResponseStatusCodeSame(400);
            self::assertSelectorTextContains('[role="alert"]', 'not valid');
        }
        // Any app can register any address, so other problems are shown here too, not redirected to it.
        foreach ([['code_challenge_method' => 'plain'], ['response_type' => 'token'], ['code_challenge' => 'short']] as $change) {
            $browser->request('GET', '/oauth/authorize?'.http_build_query($change + $request));
            self::assertResponseStatusCodeSame(400);
            self::assertSelectorTextContains('[role="alert"]', 'Try updating the app');
        }
        $browser->request('GET', '/oauth/authorize?'.http_build_query(['resource' => 'https://other.example/mcp'] + $request));
        self::assertResponseStatusCodeSame(400);
        self::assertSelectorTextContains('[role="alert"]', 'http://localhost/mcp');

        $browser->request('GET', '/oauth/authorize?'.http_build_query($request));
        $browser->submitForm('Cancel');
        self::assertStringStartsWith('http://localhost:3118/callback?error=access_denied', (string) $browser->getResponse()->headers->get('Location'));

        // A wrong verifier spends the code, so it cannot be guessed at.
        $browser->request('GET', '/oauth/authorize?'.http_build_query($request));
        $browser->submitForm('Allow', ['consent[permissions]' => 'read']);
        parse_str((string) parse_url((string) $browser->getResponse()->headers->get('Location'), PHP_URL_QUERY), $answer);
        $exchange = ['grant_type' => 'authorization_code', 'code' => $answer['code'], 'redirect_uri' => 'http://localhost:3118/callback', 'client_id' => $clientId];
        self::assertSame('invalid_grant', $this->token($browser, $exchange + ['code_verifier' => self::pkce()[0]])['error']);
        self::assertSame('invalid_grant', $this->token($browser, $exchange + ['code_verifier' => $verifier])['error']);
        self::assertSame('unsupported_grant_type', $this->token($browser, ['grant_type' => 'password', 'client_id' => $clientId])['error']);
        self::assertSame('invalid_request', $this->token($browser, [])['error']);
        $browser->jsonRequest('POST', '/oauth/token', ['grant_type' => 'refresh_token']);
        self::assertResponseStatusCodeSame(400);
        self::assertSame('invalid_request', self::json($browser)['error']);

        // Members without editor access cannot connect apps.
        $browser->getCookieJar()->clear();
        $browser->request('GET', '/login');
        $browser->submitForm('Sign in', ['_username' => 'reader@mcp.test', '_password' => 'test-password-123']);
        $browser->request('GET', '/oauth/authorize?'.http_build_query($request));
        self::assertResponseStatusCodeSame(403);
        self::assertSelectorTextContains('[role="alert"]', 'Only editors');
    }

    public function testTokenExchangesAreLimitedPerNetwork(): void
    {
        $browser = self::createClient();
        $network = TestNetwork::prefix();
        $limiter = self::getContainer()->get('limiter.mcp_token_exchange');
        $limiter->create(\Cms89\Cms\Forms\Contracts\ClientNetwork::ofAddress($network.'1'))->consume(120);
        $browser->setServerParameter('REMOTE_ADDR', $network.'2');
        $browser->request('POST', '/oauth/token', ['grant_type' => 'unknown']);
        self::assertResponseStatusCodeSame(429);
        self::assertResponseHasHeader('Retry-After');
        $browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $browser->request('POST', '/oauth/token', ['grant_type' => 'unknown']);
        self::assertResponseStatusCodeSame(400);
    }

    public function testAppRegistrationsAreLimitedPerIpv6Slash64(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $network = TestNetwork::prefix();
        for ($app = 1; $app <= 60; ++$app) {
            // A new source address for every registration, all in one /64.
            $browser->setServerParameter('REMOTE_ADDR', $network.dechex($app));
            $this->register($browser, 'App '.$app, [self::CALLBACK]);
        }
        $browser->setServerParameter('REMOTE_ADDR', $network.'abcd:ef01:2345');
        $browser->jsonRequest('POST', '/oauth/register', ['client_name' => 'One more', 'redirect_uris' => [self::CALLBACK]]);
        self::assertResponseStatusCodeSame(429);
        self::assertStringContainsString('from this network', self::json($browser)['error_description']);
        $browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $this->register($browser, 'Another network', [self::CALLBACK]);
    }

    /** @param list<string> $redirectUris */
    private function register(KernelBrowser $browser, string $name, array $redirectUris): string
    {
        $browser->jsonRequest('POST', '/oauth/register', ['client_name' => $name, 'redirect_uris' => $redirectUris, 'token_endpoint_auth_method' => 'none', 'grant_types' => ['authorization_code', 'refresh_token']]);
        self::assertResponseStatusCodeSame(201);
        $client = self::json($browser);
        self::assertSame('none', $client['token_endpoint_auth_method']);
        self::assertSame($redirectUris, $client['redirect_uris']);

        return $client['client_id'];
    }

    /** @param array<string, string> $form */
    private function token(KernelBrowser $browser, array $form): array
    {
        $browser->request('POST', '/oauth/token', $form);

        return self::json($browser);
    }

    /** Sends one JSON-RPC message over Streamable HTTP and returns the answer, if any. */
    private function mcp(KernelBrowser $browser, ?string $token, string $method, ?array $params, ?string $session = null): ?array
    {
        $message = ['jsonrpc' => '2.0', 'method' => $method] + (null === $params ? [] : ['params' => $params]) + (str_starts_with($method, 'notifications/') ? [] : ['id' => random_int(1, 1000)]);
        $headers = ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json, text/event-stream', 'HTTP_MCP_PROTOCOL_VERSION' => '2025-06-18'];
        if (null !== $token) {
            $headers['HTTP_AUTHORIZATION'] = 'Bearer '.$token;
        }
        if (null !== $session) {
            $headers['HTTP_MCP_SESSION_ID'] = $session;
        }
        $browser->request('POST', '/mcp', server: $headers, content: json_encode($message, JSON_THROW_ON_ERROR));
        $body = (string) $browser->getResponse()->getContent();
        if (str_contains((string) $browser->getResponse()->headers->get('Content-Type'), 'text/event-stream')) {
            preg_match_all('/^data: (.+)$/m', $body, $events);
            $body = (string) end($events[1]);
        }

        return '' === trim($body) ? null : json_decode($body, true, flags: JSON_THROW_ON_ERROR);
    }

    private static function initialize(): array
    {
        return ['protocolVersion' => '2025-06-18', 'capabilities' => (object) [], 'clientInfo' => ['name' => 'test', 'version' => '1']];
    }

    /** @return array{string, string} */
    private static function pkce(): array
    {
        $verifier = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');

        return [$verifier, rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=')];
    }

    private static function json(KernelBrowser $browser): array
    {
        return json_decode((string) $browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }
}
