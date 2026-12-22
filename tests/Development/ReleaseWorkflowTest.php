<?php

declare(strict_types=1);

namespace App\Tests\Development;

use PHPUnit\Framework\TestCase;
use Symfony\Component\Process\Process;
use Symfony\Component\Yaml\Yaml;

final class ReleaseWorkflowTest extends TestCase
{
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
        self::assertSame("github.event_name == 'push' && startsWith(github.ref, 'refs/tags/v') && !github.event.deleted", $release['if']);
        self::assertContains('preflight', $split['jobs']['split']['needs']);
    }

    public function testReleasePublishesTheTestedZipAndChecksumOnTheCoreTag(): void
    {
        $ci = Yaml::parseFile(dirname(__DIR__, 2).'/.github/workflows/ci.yml');
        $steps = $ci['jobs']['release']['steps'];
        self::assertSame('standalone', $steps[0]['with']['name']);
        $publish = $steps[1];
        self::assertSame('getcms89/cms', $publish['env']['GH_REPO']);
        self::assertSame('${{ secrets.CMS_RELEASE_TOKEN }}', $publish['env']['GH_TOKEN']);

        $script = <<<'BASH'
            work=$(mktemp -d)
            trap 'rm -f "$work/cms89.zip" "$work/cms89.zip.sha256"; rmdir "$work"' EXIT
            cd "$work"
            printf 'tested archive' > cms89.zip
            gh() {
                echo "$@"
                sha256sum -c cms89.zip.sha256
            }
            BASH;
        $process = new Process(['bash', '-ec', $script."\n".$publish['run']], null, [
            'GH_TOKEN' => 'fixture',
            'GITHUB_REF_NAME' => 'v1.2.3',
        ]);
        $output = $process->mustRun()->getOutput();
        self::assertStringStartsWith('release create v1.2.3 cms89.zip cms89.zip.sha256 --verify-tag', $output);
        self::assertStringContainsString('cms89.zip: OK', $output);
        self::assertStringContainsString('https://github.com/getcms89/cms/blob/v1.2.3/docs/standalone.md', $output);
        self::assertFileExists(dirname(__DIR__, 2).'/packages/cms/docs/standalone.md');
    }
}
