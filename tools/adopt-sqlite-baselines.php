<?php

declare(strict_types=1);

use Doctrine\DBAL\DriverManager;

require dirname(__DIR__).'/vendor/autoload.php';

// One-time offline tool for the two beta sites. Never modify the source or overwrite a file.
if (3 !== $argc || !is_file($argv[1])) {
    throw new InvalidArgumentException('Usage: php tools/adopt-sqlite-baselines.php CHECKPOINT.db NEW.db');
}

if (!extension_loaded('sqlite3') || !extension_loaded('pdo_sqlite')) {
    throw new RuntimeException('This offline tool requires the sqlite3 and pdo_sqlite extensions.');
}

umask(0077);
$source = new SQLite3($argv[1], SQLITE3_OPEN_READONLY);
$source->enableExceptions(true);
$output = fopen($argv[2], 'xb');
if (!$output) {
    throw new RuntimeException('Choose a new output file.');
}
fclose($output);

try {
    $copy = new SQLite3($argv[2]);
    try {
        if (!$source->backup($copy)) {
            throw new RuntimeException('Could not copy the checkpoint.');
        }
    } finally {
        $copy->close();
        $source->close();
    }

    $db = DriverManager::getConnection(['driver' => 'pdo_sqlite', 'path' => $argv[2]]);
    $db->transactional(static function () use ($db): void {
        // Exact schema and sorted migration IDs of a fresh full SQLite install at 428015d.
        // Include uninstalled packages. Any drift, missing migration or extra plugin stops here.
        $schema = $db->createQueryBuilder()->select('type', 'name', 'sql')->from('sqlite_master')
            ->where("name NOT GLOB 'sqlite_*'")->orderBy('name')->fetchAllNumeric();
        $versions = $db->createQueryBuilder()->select('version')->from('doctrine_migration_versions')
            ->orderBy('version')->fetchFirstColumn();
        $checkpoint = hash('sha256', json_encode([$schema, $versions], JSON_THROW_ON_ERROR));
        if ('af4e5cdd87075a8191246186c8eca7090f0caa4ad483800fe5af465ee24a0c5c' !== $checkpoint) {
            throw new RuntimeException('Unexpected schema or migration history. Refusing to adopt baselines.');
        }

        $baselines = [];
        foreach ($versions as $version) {
            if ('Cms89\\CustomScripts\\Migrations\\Version20261216112439' === $version) {
                continue; // Already a single migration.
            }
            $namespace = substr($version, 0, strrpos($version, '\\'));
            $baselines[$namespace] = $namespace.'\\Version20261221120640';
            $db->delete('doctrine_migration_versions', ['version' => $version]);
        }
        foreach ($baselines as $baseline) {
            $db->insert('doctrine_migration_versions', ['version' => $baseline]);
        }
    });
    $db->close();
} catch (Throwable $error) {
    if (isset($db)) {
        $db->close();
    }
    if (!unlink($argv[2])) {
        throw new RuntimeException('Could not remove the rejected output file. Do not use it.', previous: $error);
    }
    throw $error;
}

echo "Created an offline copy with the nine baselines. Verify before use.\n";
