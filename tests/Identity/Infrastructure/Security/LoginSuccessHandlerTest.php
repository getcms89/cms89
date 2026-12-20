<?php

declare(strict_types=1);

namespace App\Tests\Identity\Infrastructure\Security;

use Cms89\Cms\Identity\Infrastructure\Security\LoginSuccessHandler;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;
use Symfony\Component\Security\Core\Role\RoleHierarchy;
use Symfony\Component\Security\Core\User\InMemoryUser;
use Symfony\Component\Security\Http\HttpUtils;

final class LoginSuccessHandlerTest extends KernelTestCase
{
    public static function targets(): iterable
    {
        yield 'saved editor destination' => ['ROLE_EDITOR', '/cms/admin/pages?page=2', true];
        yield 'submitted editor destination' => ['ROLE_EDITOR', '/cms/oauth/authorize?state=xyz', false];
        yield 'submitted visitor destination' => ['ROLE_USER', '/cms/account', false];
    }

    #[DataProvider('targets')]
    public function testReturnPathIncludesInstallationPrefixOnce(string $role, string $target, bool $saved): void
    {
        $request = Request::create('https://example.test/cms/login', 'POST', $saved ? [] : ['_target_path' => $target], server: [
            'SCRIPT_NAME' => '/cms/index.php', 'SCRIPT_FILENAME' => '/var/www/index.php',
        ]);
        $request->setSession(new Session(new MockArraySessionStorage()));
        if ($saved) {
            $request->getSession()->set('_security.main.target_path', 'https://example.test'.$target);
        }

        $token = new UsernamePasswordToken(new InMemoryUser('reader', null, [$role]), 'main', [$role]);
        $handler = new LoginSuccessHandler(new HttpUtils(), new RoleHierarchy([]));
        self::assertSame('/cms', $request->getBaseUrl());
        self::assertSame('https://example.test'.$target, $handler->onAuthenticationSuccess($request, $token)->getTargetUrl());
    }
}
