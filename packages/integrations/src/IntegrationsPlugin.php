<?php

declare(strict_types=1);

namespace Cms89\Integrations;

use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PublicScript;
use Cms89\Cms\Plugins\Contracts\PublicScriptProvider;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

#[AutoconfigureTag('cms89.plugin')]
final readonly class IntegrationsPlugin implements PublicScriptProvider
{
    public const array PROVIDERS = ['google' => 'Google Analytics', 'matomo' => 'Matomo', 'plausible' => 'Plausible'];
    public const array FIELDS = [
        'google' => ['Measurement ID', '~^G-[A-Z0-9]{4,32}$~D', 'G-XXXXXXXXXX'],
        'matomo' => ['HTTPS installation URL', '~^https://[a-zA-Z0-9.-]+(?::[0-9]{1,5})?(?:/[a-zA-Z0-9_-]+)*/?$~D', 'https://stats.example.com/'],
        'site' => ['Matomo site ID', '~^[1-9][0-9]{0,9}$~D', '1'],
        'plausible' => ['Site script URL', '~^https://plausible\.io/js/pa-[a-zA-Z0-9_-]+\.js$~D', 'https://plausible.io/js/pa-….js'],
    ];

    public function __construct(
        #[Autowire('%env(default::CMS89_MATOMO_URL)%')] private ?string $matomoUrl,
    ) {
    }

    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'integrations', name: 'Integrations', package: 'cms89/integrations',
            description: 'Connect Google Analytics, Matomo or Plausible to public pages and posts.',
            apiVersion: 1, settingsRoute: 'admin_integrations',
        );
    }

    /** @param array<string,mixed> $settings
     * @return array<string,string|bool>
     */
    public function normalizeSettings(array $settings): array
    {
        $clean = [];
        foreach (self::FIELDS as $key => [, $pattern]) {
            $value = $settings[$key] ?? '';
            $clean[$key] = is_string($value) && strlen($value) <= 255 && preg_match($pattern, $value)
                && ('matomo' !== $key || filter_var($value, FILTER_VALIDATE_URL)) ? $value : '';
        }
        foreach (self::PROVIDERS as $key => $name) {
            $clean[$key.'Enabled'] = true === ($settings[$key.'Enabled'] ?? false)
                && '' !== $clean[$key] && ('matomo' !== $key || ('' !== $clean['site']
                    && rtrim($clean['matomo'], '/') === rtrim($this->matomoUrl ?? '', '/')));
            $clean[$key.'Consent'] = false !== ($settings[$key.'Consent'] ?? true);
        }

        return $clean;
    }

    public function scripts(array $settings): iterable
    {
        foreach (self::PROVIDERS as $key => $name) {
            if ($settings[$key.'Enabled']) {
                $options = ['provider' => $key, 'value' => $settings[$key]];
                if ('matomo' === $key) {
                    $options['site'] = $settings['site'];
                }
                yield new PublicScript($name, $settings[$key.'Consent'] ? 'analytics' : 'essential',
                    asset: 'bundles/cms89integrations/tracker.js', options: $options);
            }
        }
    }
}
