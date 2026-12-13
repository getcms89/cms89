<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\Infrastructure\Identity;

use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Site\Contracts\SiteIdentity;
use Cms89\Cms\Site\Contracts\SiteIdentityProvider;
use Cms89\Cms\Site\Domain\SiteSettingsRepository;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

#[AsAlias(SiteIdentityProvider::class)]
final readonly class PublicSiteIdentity implements SiteIdentityProvider
{
    public function __construct(private SiteConfiguration $configuration, private UrlGeneratorInterface $urls, private SiteSettingsRepository $settings)
    {
    }

    public function get(): array
    {
        $identity = SiteIdentity::normalize($this->configuration->get()->identity);
        unset($identity['writingGuide']);
        foreach (['logo', 'icon', 'sharingImage'] as $field) {
            if (null !== $identity[$field]) {
                $identity[$field]['src'] = $this->urls->generate('content_image', ['id' => basename($identity[$field]['src'])]);
            }
        }

        return [...$identity, 'homeUrl' => $this->urls->generate('cms89_home')];
    }

    public function language(): string
    {
        return $this->settings->get()?->getLanguage() ?? SiteIdentity::defaults()['language'];
    }
}
