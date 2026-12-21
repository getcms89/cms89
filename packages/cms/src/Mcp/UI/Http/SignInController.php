<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\UI\Http;

use Cms89\Cms\Forms\Contracts\ClientNetwork;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Identity\Contracts\IntegrationAccounts;
use Cms89\Cms\Mcp\Application\SignIn;
use Cms89\Cms\Mcp\Application\SignInError;
use Cms89\Cms\Mcp\UI\Form\ConsentType;
use Cms89\Cms\Mcp\UI\Form\ExtraPermissionsType;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Target;
use Symfony\Component\Form\ClickableInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

/**
 * Sign-in for AI apps (OAuth 2.1 for MCP): the app finds this site's sign-in through the
 * metadata, registers itself, sends the editor here to allow it, and collects its tokens.
 */
final class SignInController extends AbstractController
{
    private const array NO_STORE = ['Cache-Control' => 'no-store', 'Pragma' => 'no-cache'];

    /** Protected resource metadata (RFC 9728): the MCP endpoint and who signs people in for it. */
    #[Route('/.well-known/oauth-protected-resource/mcp', name: 'cms89_mcp_resource_metadata', methods: ['GET'])]
    #[Route('/.well-known/oauth-protected-resource', name: 'cms89_mcp_resource_metadata_root', methods: ['GET'])]
    public function resource(Request $request): JsonResponse
    {
        return $this->metadata([
            'resource' => $this->generateUrl('_mcp_endpoint_cms', [], UrlGeneratorInterface::ABSOLUTE_URL),
            'authorization_servers' => [self::issuer($request)],
            'bearer_methods_supported' => ['header'],
            'resource_documentation' => 'https://github.com/getcms89/cms89/blob/main/docs/mcp.md',
        ]);
    }

    /** Authorization server metadata (RFC 8414). */
    #[Route('/.well-known/oauth-authorization-server', name: 'cms89_oauth_metadata', methods: ['GET'])]
    public function server(Request $request): JsonResponse
    {
        return $this->metadata([
            'issuer' => self::issuer($request),
            'authorization_endpoint' => $this->generateUrl('cms89_oauth_authorize', [], UrlGeneratorInterface::ABSOLUTE_URL),
            'token_endpoint' => $this->generateUrl('cms89_oauth_token', [], UrlGeneratorInterface::ABSOLUTE_URL),
            'registration_endpoint' => $this->generateUrl('cms89_oauth_register', [], UrlGeneratorInterface::ABSOLUTE_URL),
            'response_types_supported' => ['code'],
            'response_modes_supported' => ['query'],
            'grant_types_supported' => ['authorization_code', 'refresh_token'],
            'token_endpoint_auth_methods_supported' => ['none'],
            'code_challenge_methods_supported' => ['S256'],
            'authorization_response_iss_parameter_supported' => true,
            'service_documentation' => 'https://github.com/getcms89/cms89/blob/main/docs/mcp.md',
        ]);
    }

    /** Dynamic client registration (RFC 7591). Apps register as public clients and prove themselves with PKCE. */
    #[Route('/oauth/register', name: 'cms89_oauth_register', methods: ['POST'])]
    public function register(
        Request $request,
        SignIn $signIn,
        #[Target('mcp_client_registration.limiter')] RateLimiterFactoryInterface $limiter,
        #[MapRequestPayload(acceptFormat: 'json', validationFailedStatusCode: 400)] ClientRegistration $registration,
    ): JsonResponse {
        if (!$limiter->create(ClientNetwork::of($request))->consume()->isAccepted()) {
            return new JsonResponse(['error' => 'invalid_client_metadata', 'error_description' => 'Too many apps registered from this network. Try again later.'], 429, self::NO_STORE);
        }
        try {
            $client = $signIn->register($registration->clientName, $registration->redirectUris);
        } catch (SignInError $error) {
            return self::error($error);
        }

        return new JsonResponse([
            'client_id' => $client->id,
            'client_id_issued_at' => $client->createdAt->getTimestamp(),
            'client_name' => $client->name,
            'redirect_uris' => $client->redirectUris,
            'grant_types' => ['authorization_code', 'refresh_token'],
            'response_types' => ['code'],
            'token_endpoint_auth_method' => 'none',
        ], 201, self::NO_STORE);
    }

    /**
     * The page an app sends the editor to. Anyone can register an app with any return address,
     * so problems are shown here rather than sent there: the site never redirects to an app's
     * address until the editor has seen where it leads and chosen Allow or Cancel.
     */
    #[Route('/oauth/authorize', name: 'cms89_oauth_authorize', methods: ['GET', 'POST'])]
    public function authorize(
        Request $request,
        SignIn $signIn,
        CurrentIdentity $identity,
        IntegrationAccounts $accounts,
        #[MapQueryString(validationFailedStatusCode: 400)] ?AuthorizationRequest $query = null,
    ): Response {
        $client = $signIn->client($query?->clientId);
        $redirect = $query?->redirectUri;
        if (null === $query || null === $client || null === $redirect || !$client->redirectsTo($redirect)) {
            return $this->problem('This sign-in link is not valid. Start again from your AI app.', 400);
        }
        $back = fn (array $answer): RedirectResponse => new RedirectResponse(self::append($redirect, $answer + ['state' => $query->state, 'iss' => self::issuer($request)]), 303, self::NO_STORE);
        if ('code' !== $query->responseType || 'S256' !== $query->codeChallengeMethod || 1 !== preg_match('/^[A-Za-z0-9_-]{43}$/D', $query->codeChallenge ?? '')) {
            return $this->problem('This app signs in in a way this site doesn’t support. Try updating the app.', 400);
        }
        $resource = $this->generateUrl('_mcp_endpoint_cms', [], UrlGeneratorInterface::ABSOLUTE_URL);
        if (null !== $query->resource && '' !== $query->resource && rtrim($query->resource, '/') !== $resource) {
            return $this->problem('This app asked to connect to '.$query->resource.', but this site’s address is '.$resource.'. Add that address to the app instead.', 400);
        }
        // Visitors sign in first and come back here.
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED');
        $owner = $identity->id();
        $account = null === $owner ? null : $accounts->editor($owner);
        if (null === $owner || null === $account || !$this->isGranted('ROLE_EDITOR')) {
            return $this->problem('Only editors can connect AI apps to this site. Ask an administrator to make your account an editor.', 403);
        }

        $form = $this->createForm(ConsentType::class, null, ['action' => $request->getRequestUri()]);
        $form->handleRequest($request);
        if ($form->isSubmitted()) {
            $deny = $form->get('deny');
            if ($deny instanceof ClickableInterface && $deny->isClicked()) {
                return $back(['error' => 'access_denied', 'error_description' => 'The editor did not allow access.']);
            }
            if ($form->isValid()) {
                $scopes = ExtraPermissionsType::scopes($form->getData());
                try {
                    $code = $signIn->approve($client, $owner, $redirect, (string) $query->codeChallenge, $scopes, self::issuer($request));
                } catch (UserFacingError $error) {
                    return $this->problem($error->getMessage(), 400);
                }

                return $back(['code' => $code]);
            }
        }

        return $this->render('@mcp/authorize.html.twig', [
            'form' => $form,
            'client' => $client,
            'destination' => self::destination($redirect),
            'email' => $account['email'],
            'problem' => null,
        ], new Response(status: $form->isSubmitted() ? 422 : 200, headers: self::NO_STORE + ['Referrer-Policy' => 'no-referrer']));
    }

    /** Exchanges a code, or renews tokens with a refresh token. Errors follow RFC 6749, section 5.2. */
    #[Route('/oauth/token', name: 'cms89_oauth_token', methods: ['POST'])]
    public function token(
        Request $request,
        SignIn $signIn,
        #[Target('mcp_token_exchange.limiter')] RateLimiterFactoryInterface $limiter,
        #[MapRequestPayload(acceptFormat: 'form', validationFailedStatusCode: 400)] TokenRequest $grant = new TokenRequest(),
    ): JsonResponse {
        $limit = $limiter->create(ClientNetwork::of($request))->consume();
        if (!$limit->isAccepted()) {
            return new JsonResponse(['error' => 'temporarily_unavailable', 'error_description' => 'Too many token requests. Try again later.'], 429, self::NO_STORE + ['Retry-After' => (string) max(1, $limit->getRetryAfter()->getTimestamp() - time())]);
        }

        // Public clients send client_id in the body; tolerate an app that uses HTTP Basic anyway.
        $clientId = $grant->clientId ?? $request->getUser() ?? '';
        try {
            $tokens = match ($grant->grantType) {
                'authorization_code' => $signIn->exchange($clientId, $grant->code ?? '', $grant->redirectUri ?? '', $grant->codeVerifier ?? ''),
                'refresh_token' => $signIn->refresh($clientId, $grant->refreshToken ?? ''),
                null, '' => throw new SignInError('invalid_request', 'grant_type is required.'),
                default => throw new SignInError('unsupported_grant_type', 'Use authorization_code or refresh_token.'),
            };
        } catch (SignInError $error) {
            return self::error($error);
        }

        return new JsonResponse($tokens, 200, self::NO_STORE);
    }

    private function problem(string $message, int $status): Response
    {
        return $this->render('@mcp/authorize.html.twig', ['problem' => $message], new Response(status: $status, headers: self::NO_STORE));
    }

    /** @param array<string, mixed> $data */
    private function metadata(array $data): JsonResponse
    {
        // Browser-based MCP clients read these too; they hold nothing private.
        return new JsonResponse($data, 200, ['Access-Control-Allow-Origin' => '*', 'Cache-Control' => 'public, max-age=300']);
    }

    private static function error(SignInError $error): JsonResponse
    {
        return new JsonResponse(['error' => $error->error, 'error_description' => $error->getMessage()], 400, self::NO_STORE);
    }

    private static function issuer(Request $request): string
    {
        return $request->getSchemeAndHttpHost().$request->getBasePath();
    }

    /** @param array<string, ?string> $parameters */
    private static function append(string $uri, array $parameters): string
    {
        $query = http_build_query(array_filter($parameters, static fn (?string $value): bool => null !== $value), '', '&', PHP_QUERY_RFC3986);

        return $uri.(str_contains($uri, '?') ? '&' : '?').$query;
    }

    /** Where the editor goes back to, so they can tell a genuine app from an impostor using its name. */
    private static function destination(string $uri): string
    {
        $parts = parse_url($uri) ?: [];

        return 'https' === strtolower($parts['scheme'] ?? '') ? strtolower($parts['host'] ?? '') : 'an app on this device';
    }
}
