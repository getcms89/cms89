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
$site = is_file($state) ? json_decode(file_get_contents($state), true, flags: JSON_THROW_ON_ERROR) : null;
$installed = isset($site['version']);
$cli = 'cli' === PHP_SAPI;
// An interrupted FTP transfer must never turn a ZIP site into a Composer site.
$release = is_file(__DIR__.'/release.json') ? json_decode(file_get_contents(__DIR__.'/release.json'), true) : null;
if (!isset($release['version'], $release['digest'])
    || ($installed && ('composer' === $site['version']) !== ('composer' === $release['version']))) {
    http_response_code(503);
    echo 'CMS89 release files are incomplete.';
    exit(1);
}
$zip = 'composer' !== $release['version'];

if ($installed && $cli && 'cms89:setup' === ($argv[1] ?? null)) {
    fwrite(STDERR, "CMS89 is already installed.\n");
    exit(1);
}

// Composer installs assets before the database or the first user exists.
if (!$zip && !$installed && $cli && 'assets:install' === ($argv[1] ?? null)) {
    cms89Environment(['secret' => bin2hex(random_bytes(32)), 'url' => 'http://localhost', 'database' => 'sqlite:///:memory:'], 'assets');

    return;
}

if (!$installed || ($zip && ($site['digest'] !== $release['digest'] || $site['version'] !== $release['version'] || file_exists($keyFile)))) {
    if ($cli && 'cms89:setup' !== ($argv[1] ?? null)) {
        fwrite(STDERR, "Run php bin/console cms89:setup or finish setup in the browser first.\n");
        exit(1);
    }
    require __DIR__.'/setup.php';
    exit;
}

cms89Environment($site, $release['digest']);
