<?php

declare(strict_types=1);

namespace Cms89\ContactForm;

use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('cms89.plugin')]
final readonly class ContactFormPlugin implements PluginProvider
{
    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'contact-form', name: 'Contact form', package: 'cms89/contact-form', apiVersion: 1,
            description: 'Let visitors send a message and manage submissions in a private inbox.',
            settingsRoute: 'admin_contact_form',
            stylesheets: ['bundles/cms89contactform/contact-form.css'],
        );
    }

    public function normalizeSettings(array $settings): array
    {
        $defaults = [
            'buttonLabel' => 'Send message',
            'successMessage' => 'Thanks for your message. It has been saved for the site administrator.',
        ];
        if (array_diff(array_keys($settings), array_keys($defaults))) {
            throw new UserFacingError('Choose valid contact form settings.');
        }
        $result = [];
        foreach ($defaults as $key => $default) {
            $value = array_key_exists($key, $settings) ? $settings[$key] : $default;
            $maximum = 'buttonLabel' === $key ? 120 : 500;
            if (!is_string($value) || mb_strlen($value) > $maximum || '' === trim($value)
                || preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/u', $value)) {
                throw new UserFacingError('Enter valid contact form text.');
            }
            $result[$key] = trim($value);
        }

        return $result;
    }
}
