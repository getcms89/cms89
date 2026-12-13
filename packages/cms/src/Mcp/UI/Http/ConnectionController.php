<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\UI\Http;

use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Identity\Contracts\IntegrationAccounts;
use Cms89\Cms\Mcp\Application\Connections;
use Cms89\Cms\Mcp\UI\ClientSetup;
use Cms89\Cms\Mcp\UI\Form\ConnectionType;
use Cms89\Cms\Mcp\UI\Form\ExtraPermissionsType;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_EDITOR')]
final class ConnectionController extends AbstractController
{
    #[Route('/admin/connections', name: 'admin_mcp_connections', methods: ['GET', 'POST'])]
    public function index(
        Request $request,
        Connections $connections,
        CurrentIdentity $identity,
        ClientSetup $setup,
        IntegrationAccounts $accounts,
        Security $security,
    ): Response {
        $owner = $identity->id() ?? throw $this->createAccessDeniedException();
        $form = $this->createForm(ConnectionType::class);
        $form->handleRequest($request);
        $created = null;
        $status = 200;
        if ($form->isSubmitted()) {
            $status = 422;
            if ($form->isValid()) {
                $data = $form->getData();
                $scopes = ExtraPermissionsType::scopes($data);
                try {
                    $created = $connections->create($owner, $data['name'], $scopes, (int) $data['days'], $request->getSchemeAndHttpHost().$request->getBasePath());
                    // Render the credential once in this no-store response; never put it in a session, URL or flash.
                    $status = 201;
                    $form = $this->createForm(ConnectionType::class);
                } catch (UserFacingError $e) {
                    $form->addError(new FormError($e->getMessage()));
                }
            }
        }
        $items = $connections->owned($owner);
        $names = array_column(array_map(static fn ($c): array => ['id' => $c->id, 'name' => $c->name], $items), 'name', 'id');
        $address = $this->generateUrl('_mcp_endpoint_cms', [], UrlGeneratorInterface::ABSOLUTE_URL);
        // Apps can only sign in, or send a token to /mcp, once security.yaml's "mcp" firewall checks tokens there.
        $firewall = $security->getFirewallConfig(Request::create($address));
        $ready = null !== $firewall && $firewall->isStateless() && in_array('access_token', $firewall->getAuthenticators(), true);
        $host = strtolower($request->getHost());
        $local = in_array($host, ['localhost', '127.0.0.1', '[::1]', '::1'], true) || str_ends_with($host, '.localhost');

        return $this->render('@mcp/connections.html.twig', [
            'form' => $form,
            'items' => $items,
            'actions' => $connections->recent($owner),
            'names' => $names,
            'created' => $created,
            'accountVersion' => $accounts->editor($owner)['version'] ?? 0,
            'address' => $address,
            // What would stop the steps on the page from working on this site; the template words it.
            'notice' => match (true) {
                !$ready => 'setup',
                $local => 'local',
                !$request->isSecure() => 'https',
                default => null,
            },
            'apps' => $ready ? $setup->signIn($address, $local) : [],
            'clients' => $setup->withToken($address, $created['token'] ?? null, $ready, $local),
        ], new Response(status: $status, headers: ['Cache-Control' => 'private, no-store', 'Pragma' => 'no-cache', 'Referrer-Policy' => 'no-referrer']));
    }

    #[Route('/admin/connections/{id}/revoke', name: 'admin_mcp_revoke', methods: ['POST'], requirements: ['id' => '[a-f0-9]{32}'])]
    public function revoke(string $id, Request $request, Connections $connections, CurrentIdentity $identity): Response
    {
        if (!$this->isCsrfTokenValid('revoke_mcp_'.$id, $request->request->getString('_token'))) {
            throw $this->createAccessDeniedException();
        }
        try {
            $connections->revoke($identity->id() ?? throw $this->createAccessDeniedException(), $id);
            $this->addFlash('success', 'AI connection revoked.');
        } catch (UserFacingError) {
            throw $this->createNotFoundException();
        }

        return $this->redirectToRoute('admin_mcp_connections', status: 303);
    }
}
