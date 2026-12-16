<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Symfony\Component\HttpFoundation\Request;

/** Only bounded categories leave this classifier. No raw URLs, arbitrary campaigns or user agents. */
final class Audience
{
    private const array SOURCES = ['Direct or unknown', 'Internal', 'Other referral', 'Google', 'Bing', 'DuckDuckGo', 'LinkedIn', 'Reddit', 'Bluesky', 'X', 'Facebook', 'ChatGPT', 'Claude', 'Perplexity'];

    /** @return array<string,array{string,int}> */
    public static function views(Request $request, string $campaigns, string $referrers = ''): array
    {
        $agent = $request->headers->get('User-Agent', '');
        $source = $request->headers->get('X-CMS89-Source');
        $buckets = [
            'source' => in_array($source, self::SOURCES, true) ? $source : 'Direct or unknown',
            'device' => match (true) {
                (bool) preg_match('/iPad|Tablet|Android(?!.*Mobile)/i', $agent) => 'Tablet',
                (bool) preg_match('/Mobile|iPhone|Android/i', $agent) => 'Mobile',
                default => 'Desktop or other',
            },
            'browser' => match (true) {
                (bool) preg_match('/Edg[eiA]*\//i', $agent) => 'Edge',
                (bool) preg_match('/Firefox|FxiOS/i', $agent) => 'Firefox',
                (bool) preg_match('/Chrome|CriOS/i', $agent) => 'Chrome',
                str_contains($agent, 'Safari') => 'Safari',
                default => 'Other',
            },
            'system' => match (true) {
                str_contains($agent, 'Android') => 'Android',
                (bool) preg_match('/iPad|iPhone|iPod/', $agent) => 'iOS',
                str_contains($agent, 'Windows') => 'Windows',
                str_contains($agent, 'Macintosh') => 'macOS',
                str_contains($agent, 'Linux') => 'Linux',
                default => 'Other',
            },
        ];
        // Only accept a server-provided country code. Never trust a client-supplied country header.
        $country = $request->server->get('GEOIP_COUNTRY_CODE', '');
        if (preg_match('/^[A-Z]{2}$/D', $country)) {
            $buckets['country'] = $country;
        }
        $language = $request->getLanguages()[0] ?? '';
        if (preg_match('/^([a-z]{2,3})(?:_|$)/i', $language, $lang)) {
            $buckets['language'] = strtolower($lang[1]);
        }
        $referrer = $request->headers->get('X-CMS89-Referral', '');
        if ('' !== $referrer && in_array($referrer, array_map('trim', explode(',', $referrers)), true)) {
            $buckets['referral'] = $referrer;
        }
        $campaign = strtolower($request->headers->get('X-CMS89-Campaign', ''));
        if ('' !== $campaign && in_array($campaign, array_map('trim', explode(',', $campaigns)), true)) {
            $buckets['campaign'] = $campaign;
        }

        return array_map(static fn (string $bucket) => [$bucket, 1], $buckets);
    }

    /** @return array<string,array{string,int}> */
    public static function engagement(string $header, ?string $minutes = null): array
    {
        if (!preg_match('/^([0-4]),(\d{1,4}),(\d{1,2}),(\d{1,2})$/D', $header, $parts)) {
            return [];
        }

        $estimate = null !== $minutes && preg_match('/^[1-9][0-9]{0,2}$/D', $minutes)
            ? ['minutes' => ['estimated', (int) $minutes], 'timed' => ['samples', 1], 'reading' => ['active', min(3600, (int) $parts[2])]]
            : [];

        return $estimate + [
            'depth' => [((int) $parts[1] * 25).'%', 1],
            'seconds' => ['active', min(3600, (int) $parts[2])],
            'internal' => ['clicks', min(50, (int) $parts[3])],
            'external' => ['clicks', min(50, (int) $parts[4])],
        ];
    }
}
