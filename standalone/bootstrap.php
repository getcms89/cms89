<?php

// Runs before the Symfony runtime, including on hosts with an older PHP version.
ini_set('display_errors', '0');
if (PHP_VERSION_ID < 80401) {
    http_response_code(503);
    exit('CMS89 requires PHP 8.4.1 or later.');
}

function cms89Environment(array $site, string $release): void
{
    foreach ([
        'APP_ENV' => 'prod',
        'APP_DEBUG' => '0',
        'APP_SECRET' => $site['secret'],
        'DATABASE_URL' => $site['database'],
        'DEFAULT_URI' => $site['url'],
        'APP_CACHE_DIR' => 'var/cache/'.$release,
    ] as $key => $value) {
        $_SERVER[$key] = $_ENV[$key] = $value;
    }
}

$storage = __DIR__.'/var';
$state = $storage.'/site.json';
$keyFile = $storage.'/setup.key';
$release = json_decode(file_get_contents(__DIR__.'/release.json'), true, flags: JSON_THROW_ON_ERROR);
$site = is_file($state) ? json_decode(file_get_contents($state), true, flags: JSON_THROW_ON_ERROR) : null;

if (null === $site || ($site['digest'] ?? null) !== $release['digest'] || $site['version'] !== $release['version'] || file_exists($keyFile)) {
    if ('cli' === PHP_SAPI) {
        fwrite(STDERR, "Finish CMS89 setup in the browser first.\n");
        exit(1);
    }
    require __DIR__.'/setup.php';
    exit;
}

cms89Environment($site, $release['digest']);
