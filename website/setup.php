<?php

declare(strict_types=1);

use App\InstallSite;
use App\Kernel;
use Cms89\Cms\Identity\Application\PasswordRules;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteIdentity;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Component\Console\Input\ArrayInput;
use Symfony\Component\Console\Output\BufferedOutput;
use Symfony\Component\Dotenv\Dotenv;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\FlockStore;

if (!$cli) {
    header('Cache-Control: no-store');
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
    header('Referrer-Policy: no-referrer');
    header('Content-Type: text/html; charset=UTF-8');
    if ('/setup' !== parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)) {
        if (null === $site && 'GET' === $_SERVER['REQUEST_METHOD']) {
            header('Location: /setup', true, 303);
        } else {
            http_response_code(503);
            echo 'CMS89 is being updated. Please try again shortly.';
        }
        exit;
    }
}
$issues = [];
$drivers = [];
$extensions = ['ctype', 'dom', 'exif', 'fileinfo', 'gd', 'iconv', 'mbstring', 'xml', 'zip', 'pdo'];
if ($zip) {
    $extensions[] = 'sodium';
}
foreach ($extensions as $extension) {
    if (!extension_loaded($extension)) {
        $issues[] = 'Enable the PHP '.$extension.' extension.';
    }
}
foreach (['sqlite' => 'SQLite', 'mysql' => 'MySQL', 'pgsql' => 'PostgreSQL'] as $driver => $label) {
    if (extension_loaded('pdo_'.$driver)) {
        $drivers[$driver] = $label;
    }
}
if (!$drivers) {
    $issues[] = 'Enable a supported PDO driver.';
}
if (!is_dir($storage) || !is_writable($storage)) {
    $issues[] = 'Create a writable var folder beside public.';
}
if (!$cli && !is_readable($keyFile)) {
    $issues[] = 'Upload a fresh random key of at least 32 characters to var/setup.key.';
}
if (!is_file(__DIR__.'/vendor/autoload.php')) {
    $issues[] = 'Finish uploading the CMS89 files.';
}
$https = !empty($_SERVER['HTTPS']) && 'off' !== $_SERVER['HTTPS'];
if (!$cli && !$https && !('cli-server' === PHP_SAPI && '127.0.0.1' === $_SERVER['REMOTE_ADDR'])) {
    $issues[] = 'Open setup over HTTPS.';
}
$url = $cli ? '' : ($https ? 'https://' : 'http://').$_SERVER['HTTP_HOST'];
$error = null;

// Check the transfer before loading a potentially incomplete Composer installation.
final class SetupError extends RuntimeException
{
}

function checkKey(string $keyFile): void
{
    $key = is_file($keyFile) ? trim(file_get_contents($keyFile)) : '';
    if (strlen($key) < 32 || !is_string($_POST['key'] ?? null) || !hash_equals($key, $_POST['key'])) {
        throw new SetupError('Check the key in var/setup.key. Use at least 32 random characters.');
    }
}

function releaseManifest(string $digest, string $root): array
{
    $manifest = file_get_contents($root.'/manifest.json');
    if (!hash_equals($digest, hash('sha256', $manifest))) {
        throw new SetupError('The release manifest is incomplete.');
    }

    return json_decode($manifest, true, flags: JSON_THROW_ON_ERROR);
}

function checkUpload(string $digest, string $root = __DIR__): array
{
    $files = releaseManifest($digest, $root);
    foreach ($files as $path => $hash) {
        if (!is_file($root.'/'.$path) || $hash !== hash_file('sha256', $root.'/'.$path)) {
            throw new SetupError('Incomplete upload. Check '.$path.'.');
        }
    }
    foreach (['src', 'config', 'vendor'] as $dir) {
        $iterator = new RecursiveDirectoryIterator($root.'/'.$dir, FilesystemIterator::SKIP_DOTS);
        foreach (new RecursiveIteratorIterator($iterator) as $file) {
            $name = substr($file->getPathname(), strlen($root) + 1);
            if (!isset($files[$name])) {
                throw new SetupError('Unexpected file in '.$dir.'. Check the release archive.');
            }
        }
    }

    return $files;
}

function databaseUrl(array $fields): string
{
    if ('sqlite' === $fields['driver']) {
        return 'sqlite:///%kernel.project_dir%/var/site.db';
    }
    $mysql = 'mysql' === $fields['driver'];
    $port = $fields['port'] ?: ($mysql ? 3306 : 5432);
    if (!filter_var($fields['host'], FILTER_VALIDATE_DOMAIN, FILTER_FLAG_HOSTNAME)
        || !filter_var($port, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 65535]])
        || !preg_match('/^[a-zA-Z0-9_-]+$/D', $fields['dbname']) || '' === $fields['user']) {
        throw new UserFacingError('Check the database host, port, name and username.');
    }

    // Doctrine's env(resolve:) processes percent escapes before URL decoding.
    $encode = static fn (string $value): string => str_replace('%', '%%', rawurlencode($value));

    return sprintf('%s://%s:%s@%s:%d/%s?charset=%s', $mysql ? 'mysql' : 'postgresql',
        $encode($fields['user']), $encode($fields['dbpassword']), $fields['host'], $port,
        $fields['dbname'], $mysql ? 'utf8mb4' : 'utf8');
}

if ($cli && $issues) {
    fwrite(STDERR, implode("\n", $issues)."\n");
    exit(1);
}

if (!$issues && ($cli || 'POST' === $_SERVER['REQUEST_METHOD'])) {
    try {
        if (!$cli) {
            checkKey($keyFile);
        }
        if ($zip && !$uploading) {
            checkUpload($release['digest']);
        }
        require __DIR__.'/vendor/autoload.php';
        if ($cli) {
            $fields = require __DIR__.'/cli.php';
            $url = $fields['url'];
        } else {
            $request = Request::createFromGlobals();
            $url = $request->getSchemeAndHttpHost();
            $fields = $request->request->all();
        }
        $lock = (new LockFactory(new FlockStore($storage)))->createLock('cms89-setup');
        if (!$lock->acquire()) {
            throw new UserFacingError('Setup is already running.');
        }
        clearstatcache();
        if (!$cli) {
            checkKey($keyFile);
        }
        $current = is_file($state) ? json_decode(file_get_contents($state), true, flags: JSON_THROW_ON_ERROR) : null;
        if ($current !== $site || ($zip && $pending !== is_file($marker)) || ($site && $site['url'] !== $url)) {
            throw new UserFacingError('Open setup again at your original site address.');
        }
        if ($pending && $request->files->has('release')) {
            throw new SetupError('A release is already staged. Confirm the update without another upload.');
        }
        if ($uploading) {
            require __DIR__.'/update.php';
            uploadRelease($request->files->get('release'), $request->request->getString('checksum'), $release);
            // Boot the new dependencies in a fresh request before running migrations.
            header('Location: /setup', true, 303);
            exit;
        }
        if ($installed && version_compare($release['version'], $site['version'], '<')) {
            throw new UserFacingError('Downgrades require a full backup restore.');
        }
        if (!$installed) {
            $identity = SiteIdentity::normalize(array_intersect_key($fields, array_flip(['name', 'language', 'timezone'])));
            $email = trim($fields['email'] ?? '');
            $password = $fields['password'] ?? '';
            if ('' === trim($fields['name'] ?? '') || strlen($email) > 180 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                throw new UserFacingError('Enter your site name and a valid email address.');
            }
            PasswordRules::validate($password);
            if ($password !== ($fields['confirm'] ?? '')) {
                throw new UserFacingError('The passwords do not match.');
            }
        }
        $fresh = null === $site;
        if ($fresh) {
            if (!isset($drivers[$fields['driver'] ?? ''])) {
                throw new UserFacingError('Select an available database driver.');
            }
            $site = ['database' => databaseUrl($fields), 'url' => $url, 'secret' => bin2hex(random_bytes(32))];
        }
        umask(0077);
        cms89Environment($site, $release['digest']);
        (new Dotenv())->loadEnv(__DIR__.'/.env');
        $kernel = new Kernel('prod', false);
        $kernel->boot();
        $installer = $kernel->getContainer()->get(InstallSite::class);
        $schema = $installer->database->createSchemaManager();
        $files = new Filesystem();
        if ($fresh) {
            if ($schema->introspectTableNames()) {
                throw new UserFacingError('Choose an empty database. Existing tables were left untouched.');
            }
            // Bind retries to this empty database before running any migration.
            $files->dumpFile($state, json_encode($site, JSON_THROW_ON_ERROR));
        } elseif ($installed && !$schema->tableExists('identity_users')) {
            throw new UserFacingError('The installed database is missing. Restore your backup.');
        }
        $console = new Application($kernel);
        $console->setAutoExit(false);
        $console->setCatchExceptions(false);
        $input = new ArrayInput(['command' => 'doctrine:migrations:migrate', '--allow-no-migration' => true]);
        $input->setInteractive(false);
        $output = new BufferedOutput();
        $status = $console->run($input, $output);
        if (0 !== $status) {
            $sensitive = [$site['secret'], $site['database'], $fields['password'] ?? '', $fields['dbpassword'] ?? '', $fields['key'] ?? ''];
            $detail = str_replace($sensitive, '[redacted]', $output->fetch());
            $detail = preg_replace('~\w+://\S+~', '[redacted]', $detail);
            $detail = trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $detail));
            error_log(sprintf('CMS89 migration failed (exit %d): %.512s', $status, $detail));
            throw new UserFacingError('Migration failed. Check the server logs before retrying.');
        }
        if (!$installed) {
            $installer->initialize($identity, $email, $password);
        }
        $site['version'] = $release['version'];
        $site['digest'] = $release['digest'];
        $files->dumpFile($state, json_encode($site, JSON_THROW_ON_ERROR));
        if ($pending) {
            $files->remove($marker);
        }
        $files->remove($keyFile);
        if ($cli) {
            fwrite(STDOUT, 'CMS89 is ready. Sign in at '.$site['url']."/login\n");
            exit;
        }
        header('Location: /login', true, 303);
        exit;
    } catch (SetupError|UserFacingError $exception) {
        $error = $exception->getMessage();
    } catch (Throwable $exception) {
        error_log('CMS89 setup failed: '.get_class($exception).' at '.basename($exception->getFile()).':'.$exception->getLine());
        $error = 'Setup failed. Check the database connection, file permissions and server logs.';
    }
    if ($cli) {
        fwrite(STDERR, $error."\n");
        exit(1);
    }
    http_response_code(422);
}
require __DIR__.'/form.php';
