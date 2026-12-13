<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\Contracts;

use Cms89\Cms\Shared\Error\UserFacingError;

/** Site-owned identity, shared by every design without dictating its layout. */
final class SiteIdentity
{
    public static function defaults(): array
    {
        return ['name' => 'CMS89', 'tagline' => 'A place for words worth sharing.', 'logo' => null, 'icon' => null, 'sharingImage' => null, 'contactEmail' => '', 'socialLinks' => [], 'timezone' => 'UTC', 'language' => 'en', 'writingGuide' => ''];
    }

    public static function normalize(array $data): array
    {
        $defaults = self::defaults();
        if ([] !== array_diff(array_keys($data), array_keys($defaults))) {
            throw new UserFacingError('Choose valid site identity settings.');
        }
        $data = [...$defaults, ...$data];
        foreach (['name' => 100, 'tagline' => 240, 'contactEmail' => 254] as $field => $limit) {
            if (!is_string($data[$field]) || mb_strlen($data[$field]) > $limit || preg_match('/[\x00-\x1f\x7f]/u', $data[$field])) {
                throw new UserFacingError('Site text is too long or contains unreadable characters.');
            }
            $data[$field] = trim($data[$field]);
        }
        if (!is_string($data['writingGuide']) || mb_strlen($data['writingGuide']) > 8000 || str_contains($data['writingGuide'], "\0")) {
            throw new UserFacingError('Keep the writing guide within 8,000 characters.');
        }
        $data['writingGuide'] = trim($data['writingGuide']);
        if ('' === $data['name']) {
            throw new UserFacingError('Give your site a name.');
        }
        if ('' !== $data['contactEmail'] && !filter_var($data['contactEmail'], FILTER_VALIDATE_EMAIL)) {
            throw new UserFacingError('Choose a valid contact email address.');
        }
        if (!is_string($data['timezone']) || !in_array($data['timezone'], \DateTimeZone::listIdentifiers(\DateTimeZone::ALL_WITH_BC), true)) {
            throw new UserFacingError('Choose a valid publishing timezone.');
        }
        if (!in_array($data['language'], ['en', 'fr'], true)) {
            throw new UserFacingError('Choose a supported public website language.');
        }
        foreach (['logo', 'icon', 'sharingImage'] as $field) {
            $data[$field] = self::image($data[$field]);
        }
        if (!is_array($data['socialLinks']) || !array_is_list($data['socialLinks']) || count($data['socialLinks']) > 8) {
            throw new UserFacingError('Add up to eight contact or social links.');
        }
        $links = [];
        foreach ($data['socialLinks'] as $link) {
            if (!is_array($link) || [] !== array_diff(array_keys($link), ['label', 'url'])
                || !is_string($link['label'] ?? null) || !is_string($link['url'] ?? null)) {
                throw new UserFacingError('Give each social link a label and web address.');
            }
            $label = trim($link['label']);
            $url = trim($link['url']);
            if ('' === $label && '' === $url) {
                continue;
            }
            $parts = parse_url($url);
            if ('' === $label || mb_strlen($label) > 60 || preg_match('/[\x00-\x1f\x7f]/u', $label)
                || strlen($url) > 2048 || preg_match('/[\x00-\x20\x7f\\\\]/', $url)
                || !filter_var($url, FILTER_VALIDATE_URL) || false === $parts
                || !in_array(strtolower($parts['scheme'] ?? ''), ['http', 'https'], true)
                || isset($parts['user']) || isset($parts['pass'])) {
                throw new UserFacingError('Give each social link a readable label and a full HTTP or HTTPS address.');
            }
            $links[] = ['label' => $label, 'url' => $url];
        }
        $data['socialLinks'] = $links;

        return $data;
    }

    public static function imageIds(array $identity): array
    {
        $ids = [];
        foreach (['logo', 'icon', 'sharingImage'] as $key) {
            if (is_string($identity[$key]['src'] ?? null) && preg_match('~^/media/images/([a-f0-9]{64}\.(?:jpg|png|webp))$~D', $identity[$key]['src'], $match)) {
                $ids[] = $match[1];
            }
        }

        return array_values(array_unique($ids));
    }

    private static function image(mixed $image): ?array
    {
        if (null === $image || [] === $image) {
            return null;
        }
        if (!is_array($image) || [] !== array_diff(array_keys($image), ['src', 'alt'])
            || !is_string($image['src'] ?? null) || !preg_match('~^/media/images/[a-f0-9]{64}\.(jpg|png|webp)$~D', $image['src'])
            || !is_string($image['alt'] ?? '') || mb_strlen($image['alt'] ?? '') > 255) {
            throw new UserFacingError('Choose site images from the shared media library.');
        }

        return ['src' => $image['src'], 'alt' => trim($image['alt'] ?? '')];
    }
}
