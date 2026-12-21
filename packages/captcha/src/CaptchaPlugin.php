<?php

declare(strict_types=1);

namespace Cms89\Captcha;

use Cms89\Captcha\Application\CaptchaSecret;
use Cms89\Cms\Plugins\Contracts\PluginActivationCheck;
use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

#[AutoconfigureTag('cms89.plugin')]
final readonly class CaptchaPlugin implements PluginProvider, PluginActivationCheck
{
    public const TEST_SITE_KEYS = [
        '1x00000000000000000000AA', '2x00000000000000000000AB',
        '1x00000000000000000000BB', '2x00000000000000000000BB', '3x00000000000000000000FF',
    ];
    public const TEST_SECRETS = [
        '1x0000000000000000000000000000000AA', '2x0000000000000000000000000000000AA',
        '3x0000000000000000000000000000000AA',
    ];

    public function __construct(
        private CaptchaSecret $secrets,
        #[Autowire('%kernel.environment%')] private string $environment = 'prod',
    ) {
    }

    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'captcha', name: 'CAPTCHA', package: 'cms89/captcha', apiVersion: 1,
            description: 'Ask visitors to pass a Cloudflare Turnstile check before they send a public form, such as a comment, a contact message or a sign-up. Sign-in is never checked.',
            settingsRoute: 'admin_captcha',
        );
    }

    public function normalizeSettings(array $settings): array
    {
        $defaults = ['siteKey' => '', 'hostnames' => [], 'secretConfigured' => false, 'secretVersion' => 0];
        if (array_diff(array_keys($settings), array_keys($defaults))) {
            throw new UserFacingError('Choose valid CAPTCHA settings.');
        }
        $values = array_replace($defaults, $settings);
        if (!is_string($values['siteKey']) || !is_array($values['hostnames']) || !array_is_list($values['hostnames'])
            || count($values['hostnames']) > 20 || !is_bool($values['secretConfigured'])
            || !is_int($values['secretVersion']) || $values['secretVersion'] < 0) {
            throw new UserFacingError('Enter a site key and up to 20 allowed hostnames.');
        }
        $values['siteKey'] = trim($values['siteKey']);
        if ('' !== $values['siteKey'] && !preg_match('/^[a-zA-Z0-9_-]{8,128}$/D', $values['siteKey'])) {
            throw new UserFacingError('Enter the public Turnstile site key without spaces.');
        }
        $hosts = [];
        foreach ($values['hostnames'] as $hostname) {
            if (!is_string($hostname)) {
                throw new UserFacingError('Enter hostnames without a protocol, path or port.');
            }
            $hostname = strtolower(rtrim(trim($hostname), '.'));
            if ('' === $hostname || strlen($hostname) > 253
                || (!filter_var($hostname, FILTER_VALIDATE_IP) && !preg_match('/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/D', $hostname))) {
                throw new UserFacingError('Enter hostnames without a protocol, path or port.');
            }
            $hosts[] = $hostname;
        }
        $values['hostnames'] = array_values(array_unique($hosts));

        return $values;
    }

    public function enableProblem(array $settings): ?string
    {
        if (!$this->isConfigured($settings)) {
            return 'Save a Turnstile site key, allowed hostnames and secret before enabling CAPTCHA.';
        }
        if (!in_array($this->environment, ['dev', 'test'], true) && in_array($settings['siteKey'], self::TEST_SITE_KEYS, true)) {
            return 'Turnstile test keys are for local development only. Save a production widget key before enabling CAPTCHA.';
        }
        try {
            $secret = $this->secrets->get();
            if (null === $secret) {
                return 'Save the Turnstile secret before enabling CAPTCHA.';
            }
            if (!in_array($this->environment, ['dev', 'test'], true) && in_array($secret, self::TEST_SECRETS, true)) {
                return 'Turnstile test keys are for local development only. Save a production secret before enabling CAPTCHA.';
            }
        } catch (\Throwable) {
            return 'The CAPTCHA secret is unavailable. Check the server secret storage before enabling CAPTCHA.';
        }

        return null;
    }

    public function isConfigured(array $settings): bool
    {
        return '' !== $settings['siteKey'] && [] !== $settings['hostnames'] && $settings['secretConfigured'];
    }
}
