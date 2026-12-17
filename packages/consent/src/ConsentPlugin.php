<?php

declare(strict_types=1);

namespace Cms89\Consent;

use Cms89\Cms\Plugins\Contracts\ConsentProvider;
use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PublicScript;
use Cms89\Cms\Plugins\Contracts\ScriptDisclosure;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpKernel\Event\ResponseEvent;
use Symfony\Component\Intl\Countries;

#[AutoconfigureTag('cms89.plugin')]
final readonly class ConsentPlugin implements ConsentProvider
{
    public const POLICIES = ['Opt-in' => 'optin', 'Opt-out' => 'optout', 'No banner' => 'silent'];
    public const CATEGORIES = ['functional' => 'Functional', 'analytics' => 'Analytics', 'marketing' => 'Advertising'];
    public const DURATIONS = [7, 30, 90, 180, 365];
    public const URL_PATTERN = '~^(?:/(?!/)|https://[^/?#]+)[^\s\\\\]*$~iD';

    public function __construct(private RequestStack $requests)
    {
    }

    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'consent', name: 'Consent Manager', package: 'cms89/consent',
            description: 'Manage visitor choices for analytics, advertising and other optional tools.',
            apiVersion: 4, settingsRoute: 'admin_consent',
        );
    }

    /** @param array<string,mixed> $settings
     * @return array<string,mixed>
     */
    public function normalizeSettings(array $settings): array
    {
        $url = $settings['privacyUrl'] ?? '';
        $clean = [
            'policy' => in_array($settings['policy'] ?? '', self::POLICIES, true) ? $settings['policy'] : 'optin',
            'days' => in_array($settings['days'] ?? null, self::DURATIONS, true) ? $settings['days'] : 90,
            'position' => 'top' === ($settings['position'] ?? '') ? 'top' : 'bottom',
            'theme' => in_array($settings['theme'] ?? '', ['light', 'dark'], true) ? $settings['theme'] : 'site',
            'message' => is_string($settings['message'] ?? null) ? mb_substr(trim($settings['message']), 0, 300) : '',
            'privacyUrl' => is_string($url) && self::validUrl($url) ? $url : '',
        ];
        foreach (self::CATEGORIES as $key => $label) {
            $clean[$key] = !array_key_exists($key, $settings) || true === $settings[$key];
        }
        foreach (self::POLICIES as $policy) {
            $value = $settings[$policy.'Countries'] ?? '';
            $clean[$policy.'Countries'] = is_string($value) ? strtoupper(trim($value)) : '';
        }

        return $clean;
    }

    public static function validUrl(string $url): bool
    {
        return 1 === preg_match(self::URL_PATTERN, $url) && (str_starts_with($url, '/') || false !== filter_var($url, FILTER_VALIDATE_URL));
    }

    /**
     * @param array<string,mixed> $settings
     *
     * @return array<string,string> Country code to policy
     */
    public static function regions(array $settings): array
    {
        $rules = [];
        foreach (self::POLICIES as $policy) {
            foreach (preg_split('/[\s,]+/', $settings[$policy.'Countries'], -1, PREG_SPLIT_NO_EMPTY) ?: [] as $code) {
                if (!preg_match('/^[A-Z]{2}$/D', $code) || !Countries::exists($code)) {
                    throw new \InvalidArgumentException('Use two-letter country codes such as FR or CA.');
                }
                if (isset($rules[$code])) {
                    throw new \InvalidArgumentException('Use each country only once. Check '.$code.'.');
                }
                $rules[$code] = $policy;
            }
        }

        return $rules;
    }

    public function legacyDisclosure(PublicScript $script): ?ScriptDisclosure
    {
        // API 4.3 Analytics has no disclosure or translation catalogue of its own.
        if ('bundles/cms89analytics/view.js' !== $script->asset || 'analytics' !== $script->category) {
            return null;
        }

        return match ($script->options['mode'] ?? null) {
            'consent' => new ScriptDisclosure('CMS89 counts page views to show which pages people visit.', 'site_privacy'),
            'enhanced' => new ScriptDisclosure('CMS89 measures page views, traffic sources and reading activity.', 'site_privacy'),
            'advanced' => new ScriptDisclosure('CMS89 measures page views and reading activity. With your permission, a random browser ID links visits for up to 90 days.', 'site_privacy',
                'Analytics uses a random browser ID for up to 90 days with your permission.', 90),
            default => null,
        };
    }

    public function presentation(array $settings): array
    {
        $request = $this->requests->getCurrentRequest();
        try {
            $rules = self::regions($settings);
            if ($rules) {
                $request?->attributes->set('_cms89_consent_regional', true);
                $country = strtoupper((string) $request?->server->get('GEOIP_COUNTRY_CODE', ''));
                $settings['policy'] = Countries::exists($country) ? ($rules[$country] ?? $settings['policy']) : 'optin';
            }
        } catch (\InvalidArgumentException) {
            $settings['policy'] = 'optin';
        }

        return [
            'head' => '@Cms89Consent/head.html.twig',
            'banner' => '@Cms89Consent/banner.html.twig',
            'automatic' => in_array($settings['policy'], ['optout', 'silent'], true),
            'categories' => array_values(array_filter(array_keys(self::CATEGORIES), static fn (string $category): bool => $settings[$category])),
            'options' => $settings,
        ];
    }

    #[AsEventListener]
    public function preventRegionalCaching(ResponseEvent $event): void
    {
        if ($event->getRequest()->attributes->get('_cms89_consent_regional')) {
            $event->getResponse()->setPrivate()->headers->addCacheControlDirective('no-store');
        }
    }
}
