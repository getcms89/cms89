<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\Infrastructure\Security;

use Cms89\Cms\Identity\Contracts\IntegrationAccounts;
use Cms89\Cms\Mcp\Application\ConnectionContext;
use Cms89\Cms\Mcp\Application\Connections;
use Symfony\Component\Console\ConsoleEvents;
use Symfony\Component\Console\Event\ConsoleCommandEvent;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\Routing\RouterInterface;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorageInterface;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;
use Symfony\Component\Security\Core\User\UserProviderInterface;

#[AsEventListener(event: ConsoleEvents::COMMAND, priority: 100)]
final readonly class StdioConnection
{
    public function __construct(
        private Connections $connections,
        private ConnectionContext $context,
        private IntegrationAccounts $accounts,
        private UserProviderInterface $users,
        private TokenStorageInterface $tokens,
        private RouterInterface $router,
        #[Autowire('%env(default::CMS_MCP_TOKEN)%'), \SensitiveParameter] private ?string $token,
    ) {
    }

    public function __invoke(ConsoleCommandEvent $event): void
    {
        if ('mcp:server' !== $event->getCommand()?->getName()) {
            return;
        }
        $name = $event->getInput()->getArgument('name');
        if (null !== $name && 'cms' !== $name) {
            return;
        }
        if (null === $this->token || '' === $this->token) {
            throw new \RuntimeException('Set CMS_MCP_TOKEN to a connection token created in Extensions → AI connections. No MCP access is available without a valid connection.');
        }
        $connection = $this->connections->authenticate($this->token);
        $account = $this->accounts->editor($connection->ownerId) ?? throw new \RuntimeException('This editor account is unavailable.');
        $user = $this->users->loadUserByIdentifier($account['email']);
        $this->tokens->setToken(new UsernamePasswordToken($user, 'cms_mcp', $user->getRoles()));
        $this->context->bind($connection->id);
        // Keep the site's routing context, including its dynamic blog address.
        $origin = \Symfony\Component\Routing\RequestContext::fromUri($connection->siteUrl);
        $this->router->getContext()
            ->setBaseUrl($origin->getBaseUrl())
            ->setHost($origin->getHost())
            ->setScheme($origin->getScheme())
            ->setHttpPort($origin->getHttpPort())
            ->setHttpsPort($origin->getHttpsPort());
    }
}
