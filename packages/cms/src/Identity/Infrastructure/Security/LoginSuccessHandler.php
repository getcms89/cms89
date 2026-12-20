<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\Infrastructure\Security;

use Cms89\Cms\Identity\Application\LocalReturnPath;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Role\RoleHierarchyInterface;
use Symfony\Component\Security\Http\Authentication\DefaultAuthenticationSuccessHandler;
use Symfony\Component\Security\Http\HttpUtils;
use Symfony\Component\Security\Http\Util\TargetPathTrait;

final class LoginSuccessHandler extends DefaultAuthenticationSuccessHandler
{
    use TargetPathTrait;

    public function __construct(HttpUtils $httpUtils, private readonly RoleHierarchyInterface $roles)
    {
        parent::__construct($httpUtils, ['default_target_path' => 'admin_home', 'login_path' => 'cms89_login']);
        $this->setFirewallName('main');
    }

    public function onAuthenticationSuccess(Request $request, TokenInterface $token): Response
    {
        if (in_array('ROLE_EDITOR', $this->roles->getReachableRoleNames($token->getRoleNames()), true)) {
            $target = $this->determineTargetUrl($request);
            // Validate the full local path, then pass an absolute URL to HttpUtils.
            // Passing the path alone would add the installation prefix twice.
            $origin = $request->getSchemeAndHttpHost();
            if (str_starts_with($target, $origin.'/')) {
                $target = substr($target, strlen($origin));
            }
            $local = LocalReturnPath::validate($target, $request->getBaseUrl(), allowWorkspace: true);

            return $this->httpUtils->createRedirectResponse($request, null === $local ? 'admin_home' : $origin.$local);
        }
        // A visitor may have reached sign-in through a protected workspace URL.
        // Do not send that account straight back to an inaccessible screen.
        if ($request->hasSession()) {
            $this->removeTargetPath($request->getSession(), 'main');
        }

        $value = $request->request->get('_target_path');
        $target = LocalReturnPath::validate(is_string($value) ? $value : null, $request->getBaseUrl());

        return $this->httpUtils->createRedirectResponse($request, null === $target ? 'cms89_home' : $request->getSchemeAndHttpHost().$target);
    }
}
