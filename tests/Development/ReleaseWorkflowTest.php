<?php

declare(strict_types=1);

namespace App\Tests\Development;

use PHPUnit\Framework\TestCase;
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
        self::assertEqualsCanonicalizing(array_diff(array_keys($ci['jobs']), ['publish']), $publish['needs']);
        self::assertContains('preflight', $split['jobs']['split']['needs']);
    }
}
