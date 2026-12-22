<?php

declare(strict_types=1);

use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\Console\Input\ArgvInput;
use Symfony\Component\Console\Output\ConsoleOutput;
use Symfony\Component\Console\Question\Question;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\HttpFoundation\Request;

$input = new ArgvInput();
$io = new SymfonyStyle($input, new ConsoleOutput());
if ($input->hasParameterOption('--prepare')) {
    if (!file_exists($keyFile)) {
        umask(0077);
        $key = fopen($keyFile, 'xb');
        fwrite($key, bin2hex(random_bytes(32)));
        fclose($key);
    }
    $io->text('Run php bin/console cms89:setup or open /setup over HTTPS with the private key in var/setup.key.');
    exit;
}
if ($input->hasParameterOption(['--no-interaction', '-n'])) {
    throw new UserFacingError('First-time setup requires an interactive console.');
}
$secret = static function (string $prompt) use ($io): string {
    $question = new Question($prompt);
    $question->setHidden(true);
    $question->setHiddenFallback(false);
    $question->setTrimmable(false);

    return rtrim((string) $io->askQuestion($question), "\r\n");
};

$io->title('Set up CMS89');
$url = $site['url'] ?? rtrim((string) $io->ask('Public site URL, including https://'), '/');
if (!filter_var($url, FILTER_VALIDATE_URL) || !preg_match('~^https?://[^/?#@]+$~D', $url)) {
    throw new UserFacingError('Enter an HTTP or HTTPS origin without a path.');
}
if ($zip && !str_starts_with($url, 'https://')) {
    throw new UserFacingError('Enter the HTTPS address you will use for browser updates.');
}
$answers = ['url' => Request::create($url)->getSchemeAndHttpHost()];
if (null === $site) {
    $answers['driver'] = $io->choice('Database', array_keys($drivers), array_key_first($drivers));
    if ('sqlite' !== $answers['driver']) {
        $answers['host'] = $io->ask('Host', 'localhost');
        $answers['port'] = $io->ask('Port (leave blank for default)');
        $answers['dbname'] = $io->ask('Database name');
        $answers['user'] = $io->ask('Database username');
        $answers['dbpassword'] = $secret('Database password');
    }
}
$answers['name'] = $io->ask('Site name');
$answers['language'] = $io->choice('Language', ['en', 'fr'], 'en');
$answers['timezone'] = $io->ask('Time zone', 'UTC');
$answers['email'] = $io->ask('Administrator email');
$answers['password'] = $secret('Password (at least 12 characters)');
$answers['confirm'] = $secret('Confirm password');

return $answers;
