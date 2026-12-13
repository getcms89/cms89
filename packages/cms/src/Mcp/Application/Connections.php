<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\Application;

use Cms89\Cms\Identity\Contracts\IntegrationAccounts;
use Cms89\Cms\Mcp\Domain\Connection;
use Cms89\Cms\Mcp\Domain\McpStore;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\Clock\ClockInterface;

final readonly class Connections
{
    public const SCOPES = ['read', 'draft', 'preview', 'upload', 'organize', 'taxonomy'];
    public const int MAX_DAYS = 365;
    /** How long a signed-in app's access token lasts before the app refreshes it. */
    public const int TOKEN_SECONDS = 3600;
    /** A signed-in app stays connected while it is used, and is disconnected after this many days unused. */
    public const int SIGNED_IN_DAYS = 90;

    public function __construct(
        private McpStore $store,
        private IntegrationAccounts $accounts,
        private ClockInterface $clock,
    ) {
    }

    public function create(
        string $ownerId,
        string $name,
        array $scopes,
        int $days = 30,
        string $siteUrl = 'http://localhost:8000',
    ): array {
        $token = self::token('cms89_mcp_');
        $connection = $this->grant($ownerId, $name, $scopes, $days, $siteUrl, hash('sha256', $token));
        $this->store->save($connection);

        return ['connection' => $connection, 'token' => $token];
    }

    /**
     * A connection for an app the editor signed in through. It replaces the editor's earlier
     * connection from the same app, so signing in again does not leave old access behind.
     *
     * @param list<string> $scopes
     *
     * @return array{connection: Connection, token: string, refreshToken: string}
     */
    public function open(string $ownerId, string $clientId, string $name, array $scopes, string $siteUrl): array
    {
        $now = $this->clock->now();
        $token = self::token('cms89_mcp_');
        $refreshToken = self::token('cms89_refresh_');
        $connection = $this->grant($ownerId, $name, $scopes, self::SIGNED_IN_DAYS, $siteUrl, hash('sha256', $token), $clientId);
        foreach ($this->store->owned($ownerId) as $earlier) {
            if ($clientId === $earlier->clientId && null === $earlier->revokedAt) {
                $earlier->revoke($now);
                $this->store->save($earlier);
            }
        }
        $connection->renew(hash('sha256', $token), hash('sha256', $refreshToken), $now->modify('+'.self::TOKEN_SECONDS.' seconds'), $connection->expiresAt);
        $this->store->save($connection);

        return ['connection' => $connection, 'token' => $token, 'refreshToken' => $refreshToken];
    }

    /**
     * Trades a refresh token for a new pair. The old refresh token stops working, so a copied
     * one is only good until the app's next refresh. Refreshing keeps the app connected.
     *
     * @return array{connection: Connection, token: string, refreshToken: string}
     */
    public function refresh(string $clientId, #[\SensitiveParameter] string $refreshToken): array
    {
        $this->store->reset();
        $previous = hash('sha256', $refreshToken);
        $connection = 1 === preg_match('/^cms89_refresh_[a-f0-9]{64}$/D', $refreshToken) ? $this->store->byRefreshHash($previous) : null;
        // Apps should send their client_id, but one that leaves it out still holds the refresh token itself.
        if (null === $connection || null === $connection->clientId || ('' !== $clientId && $connection->clientId !== $clientId)) {
            throw new UserFacingError('This sign-in has ended. Connect the app again.');
        }
        $this->valid($connection);
        $token = self::token('cms89_mcp_');
        $next = self::token('cms89_refresh_');
        $now = $this->clock->now();
        $connection->renew(hash('sha256', $token), hash('sha256', $next), $now->modify('+'.self::TOKEN_SECONDS.' seconds'), $now->modify('+'.self::SIGNED_IN_DAYS.' days'));
        if (!$this->store->saveRenewal($connection, $previous)) {
            throw new UserFacingError('This sign-in has ended. Connect the app again.');
        }

        return ['connection' => $connection, 'token' => $token, 'refreshToken' => $next];
    }

    public function authenticate(#[\SensitiveParameter] string $token): Connection
    {
        $this->store->reset();
        if (!preg_match('/^cms89_mcp_[a-f0-9]{64}$/D', $token)) {
            throw new UserFacingError('This AI connection is invalid, expired or revoked.');
        }
        $connection = $this->store->byTokenHash(hash('sha256', $token));
        if (null !== $connection && !$connection->acceptsToken($this->clock->now())) {
            throw new UserFacingError('This AI connection is invalid, expired or revoked.');
        }

        return $this->valid($connection);
    }

    public function valid(?Connection $connection): Connection
    {
        $account = null === $connection ? null : $this->accounts->editor($connection->ownerId);
        if (null === $connection || null === $account || !$connection->isActiveFor($account['version'], $this->clock->now())) {
            throw new UserFacingError('This AI connection is invalid, expired or revoked.');
        }

        return $connection;
    }

    public function owned(string $ownerId): array
    {
        return $this->store->owned($ownerId);
    }

    public function recent(string $ownerId): array
    {
        return $this->store->recent($ownerId);
    }

    public function revoke(string $ownerId, string $id): void
    {
        $connection = $this->store->byId($id);
        if (null === $connection || $connection->ownerId !== $ownerId) {
            throw new UserFacingError('This connection is unavailable.');
        }
        $connection->revoke($this->clock->now());
        $this->store->save($connection);
    }

    /** @param list<string> $scopes */
    private function grant(string $ownerId, string $name, array $scopes, int $days, string $siteUrl, string $tokenHash, ?string $clientId = null): Connection
    {
        $account = $this->accounts->editor($ownerId) ?? throw new UserFacingError('Only active, verified editors can create AI connections.');
        $name = trim($name);
        if ('' === $name || mb_strlen($name) > 100 || preg_match('/[\x00-\x1f\x7f]/u', $name)) {
            throw new UserFacingError('Give the connection a name of up to 100 characters.');
        }
        $scopes = array_values(array_unique($scopes));
        if (!$scopes || array_diff($scopes, self::SCOPES) || !in_array('read', $scopes, true)) {
            throw new UserFacingError('Connections require read access and supported permissions.');
        }
        if ($days < 1 || $days > self::MAX_DAYS) {
            throw new UserFacingError('Connections can last from one day to one year.');
        }
        if (count(array_filter($this->store->owned($ownerId), fn (Connection $c): bool => $c->isActiveFor($account['version'], $this->clock->now()) && (null === $clientId || $c->clientId !== $clientId))) >= 100) {
            throw new UserFacingError('You have reached the connection limit.');
        }
        $url = parse_url($siteUrl);
        if (false === $url || !in_array($url['scheme'] ?? '', ['http', 'https'], true) || empty($url['host']) || (isset($url['user']) || isset($url['pass'])) || isset($url['query']) || isset($url['fragment']) || strlen($siteUrl) > 512) {
            throw new UserFacingError('Use the HTTP or HTTPS origin of this CMS.');
        }

        return new Connection($ownerId, $account['version'], $name, $tokenHash, $scopes, $this->clock->now(), $this->clock->now()->modify('+'.$days.' days'), rtrim($siteUrl, '/'), $clientId);
    }

    private static function token(string $prefix): string
    {
        return $prefix.bin2hex(random_bytes(32));
    }
}
