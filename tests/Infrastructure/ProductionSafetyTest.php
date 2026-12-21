<?php

declare(strict_types=1);

namespace App\Tests\Infrastructure;

use Cms89\Cms\Cms89CmsBundle;
use Cms89\Cms\Shared\Http\ProductionOrigin;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\DependencyInjection\Container;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\HttpKernelInterface;

final class ProductionSafetyTest extends KernelTestCase
{
    public function testProductionRejectsTheDevelopmentSecret(): void
    {
        $container = new Container();
        $container->setParameter('kernel.environment', 'prod');
        $container->setParameter('kernel.secret', 'local-development-only-change-in-production');
        $bundle = new Cms89CmsBundle();
        $bundle->setContainer($container);
        $this->expectException(\LogicException::class);
        $this->expectExceptionMessage('APP_SECRET');
        $bundle->boot();
    }

    public function testDiscoveryRequiresTheConfiguredOrigin(): void
    {
        $kernel = self::bootKernel();
        $origin = new ProductionOrigin('https://cms.example.test');
        $origin->check(new RequestEvent($kernel, Request::create('https://cms.example.test/.well-known/oauth-authorization-server'), HttpKernelInterface::MAIN_REQUEST));
        $this->expectException(BadRequestHttpException::class);
        $origin->check(new RequestEvent($kernel, Request::create('https://alias.example.test/.well-known/oauth-authorization-server'), HttpKernelInterface::MAIN_REQUEST));
    }
}
