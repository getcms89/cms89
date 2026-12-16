<?php

declare(strict_types=1);

use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
use Symfony\Component\HttpClient\HttpClient;
use Symfony\Contracts\HttpClient\HttpClientInterface;

return static function (ContainerConfigurator $container): void {
    $services = $container->services()->defaults()->autowire()->autoconfigure();
    $services
        ->load('Cms89\\Analytics\\', '../src/')
        ->exclude(['../src/Cms89AnalyticsBundle.php', '../src/Domain/']);
    $services->set('cms89.analytics.http_client', HttpClientInterface::class)
        ->factory([HttpClient::class, 'create'])
        ->args([['timeout' => 15, 'max_duration' => 25, 'max_redirects' => 0]]);
};
