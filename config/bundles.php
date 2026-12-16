<?php

return [
    Symfony\Bundle\FrameworkBundle\FrameworkBundle::class => ['all' => true],
    Doctrine\Bundle\DoctrineBundle\DoctrineBundle::class => ['all' => true],
    Doctrine\Bundle\MigrationsBundle\DoctrineMigrationsBundle::class => ['all' => true],
    Symfony\Bundle\SecurityBundle\SecurityBundle::class => ['all' => true],
    Symfony\Bundle\TwigBundle\TwigBundle::class => ['all' => true],
    Symfony\Bundle\WebProfilerBundle\WebProfilerBundle::class => ['dev' => true, 'test' => true],
    Cms89\ContactForm\Cms89ContactFormBundle::class => ['all' => true],
    Cms89\AiModeration\Cms89AiModerationBundle::class => ['all' => true],
    Cms89\Captcha\Cms89CaptchaBundle::class => ['all' => true],
    Symfony\AI\McpBundle\McpBundle::class => ['all' => true],
    Cms89\EditorialReview\Cms89EditorialReviewBundle::class => ['all' => true],
    Cms89\Classifieds\Cms89ClassifiedsBundle::class => ['all' => true],
    Cms89\Directory\Cms89DirectoryBundle::class => ['all' => true],
    Cms89\Events\Cms89EventsBundle::class => ['all' => true],
    Cms89\Cms\Cms89CmsBundle::class => ['all' => true],
    Cms89\Analytics\Cms89AnalyticsBundle::class => ['all' => true],
    Cms89\CustomScripts\Cms89CustomScriptsBundle::class => ['all' => true],
    Cms89\Integrations\Cms89IntegrationsBundle::class => ['all' => true],
    Cms89\Consent\Cms89ConsentBundle::class => ['all' => true],
];
