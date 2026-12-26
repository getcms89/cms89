<?php

declare(strict_types=1);

namespace App\Tests\Development;

use Composer\Semver\Semver;
use PHPUnit\Framework\Attributes\TestWith;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Process\Process;
use Symfony\Component\Yaml\Yaml;

final class ReleaseWorkflowTest extends TestCase
{
    public function testCoreRejectsUnpatchedDirectAndTransitiveSymfonyComponents(): void
    {
        $core = json_decode(file_get_contents(dirname(__DIR__, 2).'/packages/cms/composer.json'), true, flags: JSON_THROW_ON_ERROR);
        foreach ([
            'cache', 'error-handler', 'expression-language', 'form', 'http-client', 'http-foundation',
            'http-kernel', 'mailer', 'mime', 'psr-http-message-bridge', 'routing', 'security-bundle',
            'security-core', 'security-http', 'serializer', 'validator',
        ] as $component) {
            $name = 'symfony/'.$component;
            $allowed = static fn (string $version): bool => Semver::satisfies($version, $core['require'][$name] ?? '*')
                && (!isset($core['conflict'][$name]) || !Semver::satisfies($version, $core['conflict'][$name]));
            self::assertFalse($allowed('8.2.0'), $name);
            self::assertFalse($allowed('8.2.1'), $name);
            self::assertTrue($allowed('8.2.2'), $name);
        }
    }

    #[TestWith(['packages/cms/README.md'])]
    #[TestWith(['website/README.md'])]
    public function testProductionInstructionsStopOnFailure(string $guide): void
    {
        $markdown = file_get_contents(dirname(__DIR__, 2).'/'.$guide);
        $blocks = explode('```', $markdown);
        $examples = array_filter($blocks, static fn (string $block): bool => str_contains($block, 'composer audit --locked --no-dev'));
        self::assertCount(1, $examples);
        $commands = preg_replace('/^sh\s+/', '', reset($examples));
        $stubs = <<<'SH'
            composer() { echo "$1"; test "$1" != "$FAIL"; }
            php() { composer "$2"; }
            SH;

        $steps = ['audit', 'install', 'doctrine:migrations:migrate', 'cache:clear'];
        foreach ([...$steps, 'none'] as $index => $failure) {
            $process = new Process(['sh', '-c', $stubs."\n".$commands], null, ['FAIL' => $failure]);
            self::assertSame('none' === $failure ? 0 : 1, $process->run());
            self::assertSame(array_slice($steps, 0, $index + 1), explode("\n", trim($process->getOutput())));
        }
    }

    public function testPublicationRequiresEveryCiJobAndCannotRunDirectly(): void
    {
        $workflows = dirname(__DIR__, 2).'/.github/workflows/';
        $ci = Yaml::parseFile($workflows.'ci.yml');
        $split = Yaml::parseFile($workflows.'split.yml');
        self::assertSame(['workflow_call'], array_keys($split['on']));
        self::assertSame(['branches' => ['main'], 'tags' => ['v*']], $ci['on']['push']);

        self::assertStringContainsString('github.event_name', $ci['concurrency']['group']);
        $publish = $ci['jobs']['publish'];
        self::assertSame('./.github/workflows/split.yml', $publish['uses']);
        self::assertSame("github.event_name == 'push' && !github.event.deleted", $publish['if']);
        self::assertEqualsCanonicalizing(array_diff(array_keys($ci['jobs']), ['publish', 'release']), $publish['needs']);
        self::assertContains('standalone', $publish['needs']);
        $release = $ci['jobs']['release'];
        self::assertSame('publish', $release['needs']);
        self::assertSame('${{ jobs.packages.outputs.matrix }}', $split['on']['workflow_call']['outputs']['matrix']['value']);
        self::assertSame('${{ fromJSON(needs.publish.outputs.matrix) }}', $release['strategy']['matrix']);
        self::assertSame("github.event_name == 'push' && startsWith(github.ref, 'refs/tags/v') && !github.event.deleted", $release['if']);
        self::assertContains('preflight', $split['jobs']['split']['needs']);
    }

    #[TestWith(['cms', 'cms89.zip', 'docs/standalone.md', 'v1.2.3', false])]
    #[TestWith(['cms', 'cms89.zip', 'docs/standalone.md', 'v1.2.3-rc.1', true])]
    #[TestWith(['contact-form', 'cms89-contact-form.zip', 'src/Plugins/README.md#zip-installation', 'v1.2.3', false])]
    public function testReleasePublishesTheTestedZipAndChecksumOnThePackageTag(string $package, string $zip, string $guide, string $tag, bool $prerelease): void
    {
        $ci = Yaml::parseFile(dirname(__DIR__, 2).'/.github/workflows/ci.yml');
        $steps = $ci['jobs']['release']['steps'];
        self::assertSame('standalone', $steps[0]['with']['name']);
        $publish = $steps[1];
        self::assertSame('getcms89/${{ matrix.package }}', $publish['env']['GH_REPO']);
        self::assertSame('${{ secrets.CMS_RELEASE_TOKEN }}', $publish['env']['GH_TOKEN']);

        $script = <<<'BASH'
            work=$(mktemp -d)
            trap 'rm -rf -- "$work"' EXIT
            cd "$work"
            mkdir plugin-zips
            printf 'tested archive' > cms89.zip
            printf 'tested plugin' > plugin-zips/cms89-contact-form.zip
            gh() {
                echo "$@"
                sha256sum -c "$5"
            }
            BASH;
        $process = new Process(['bash', '-ec', $script."\n".$publish['run']], null, [
            'GH_TOKEN' => 'fixture',
            'GH_REPO' => 'getcms89/'.$package,
            'GITHUB_REF_NAME' => $tag,
        ]);
        $output = $process->mustRun()->getOutput();
        self::assertStringStartsWith("release create $tag $zip $zip.sha256 --verify-tag", $output);
        self::assertSame($prerelease, str_contains($output, ' --prerelease '));
        self::assertStringContainsString($zip.': OK', $output);
        self::assertStringContainsString('https://github.com/getcms89/cms/blob/'.$tag.'/'.$guide, $output);
        self::assertFileExists(dirname(__DIR__, 2).'/packages/cms/'.explode('#', $guide)[0]);
    }
}
