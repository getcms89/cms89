<?php

declare(strict_types=1);

namespace App\Tests\Mcp;

use App\Tests\Support\McpStdioClient;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Mcp\Application\Connections;
use Composer\InstalledVersions;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class StdioWorkflowTest extends KernelTestCase
{
    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();
        $warm = new \Symfony\Component\Process\Process([PHP_BINARY, 'bin/console', 'cache:clear', '--env=test', '--no-debug', '--no-ansi'], dirname(__DIR__, 2), ['APP_ENV' => 'test', 'APP_DEBUG' => '0']);
        $warm->setTimeout(30);
        $warm->mustRun();
    }

    public function testRealClientCanDiscoverReadComposeEditAndShareWithoutPublishingAndRevocationTakesEffect(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $user = self::getContainer()->get(ManageUsers::class)->create('stdio@mcp.test', 'test-password-123', 'editor', 'Local editor', 'stdio-editor');
        $settings = self::getContainer()->get(\Cms89\Cms\Site\Contracts\SiteConfiguration::class);
        $site = $settings->get();
        $settings->saveIdentity($site->version, [...$site->identity, 'writingGuide' => 'Cite original reports.']);
        $connection = self::getContainer()->get(Connections::class)->create($user->id, 'Desktop client', ['read', 'draft', 'preview', 'upload'], 7, 'https://cms.example.test/site');
        $client = new McpStdioClient($connection['token'], $em->getConnection());
        try {
            $info = $client->server['serverInfo'];
            self::assertSame('CMS89', $info['name']);
            self::assertSame(InstalledVersions::getPrettyVersion('cms89/cms'), $info['version']);
            self::assertSame('https://github.com/getcms89/cms', $info['websiteUrl']);
            $list = $client->request('tools/list')['result']['tools'];
            $names = array_column($list, 'name');
            $schemas = array_column($list, 'inputSchema', 'name');
            self::assertSame(['type', 'title', 'document'], $schemas['create_draft']['required']);
            self::assertArrayNotHasKey('required', $schemas['search_content']);
            self::assertContains('create_draft', $names);
            self::assertNotContains('publish', $names);
            self::assertNotContains('delete_content', $names);
            $guide = $client->request('resources/read', ['uri' => 'cms://editor-guide']);
            self::assertStringContainsString('expectedVersion', $guide['result']['contents'][0]['text']);
            $writing = $client->request('resources/read', ['uri' => 'cms://writing-guide']);
            self::assertSame('Cite original reports.', $writing['result']['contents'][0]['text']);
            $context = McpStdioClient::data($client->tool('get_editor_context'));
            self::assertSame(1, $context['documentVersion']);
            $resource = $client->request('resources/read', ['uri' => 'cms://editor-context']);
            self::assertArrayHasKey('contents', $resource['result']);
            $doc = ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'section', 'attrs' => ['tone' => 'subtle'], 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Created through the real MCP protocol.']]]]]]];
            $valid = McpStdioClient::data($client->tool('validate_document', ['document' => $doc]));
            self::assertSame('doc', $valid['document']['type']);
            $args = ['requestId' => 'stdio-create', 'type' => 'page', 'title' => 'A composed draft', 'slug' => 'stdio-composed', 'document' => $doc];
            $created = McpStdioClient::data($client->tool('create_draft', $args));
            self::assertSame('draft', $created['status']);
            self::assertSame('https://cms.example.test/site/admin/editor/pages/'.$created['id'], $created['editUrl']);
            $image = McpStdioClient::data($client->tool('upload_image', ['filename' => 'Chart.png', 'base64' => 'iVBORw0KGgoAAAANSUhEUgAAAA8AAAARCAIAAACNaGH2AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAEElEQVQokWNgGAWjYBRAAAADDgABldX1DAAAAABJRU5ErkJggg==', 'alt' => 'Chart']));
            self::assertSame('image', $image['block']['type']);
            $quick = McpStdioClient::data($client->tool('create_draft', ['type' => 'post', 'title' => 'A quick note', 'metadata' => ['featuredImage' => $image['featuredImage']], 'document' => ['content' => $doc['content']]]));
            $checked = McpStdioClient::data($client->tool('check_draft', ['type' => 'post', 'id' => $quick['id']]));
            self::assertStringNotContainsString('featured image', implode(' ', $checked['issues']));
            self::assertSame('a-quick-note', $quick['slug']);
            self::assertSame($created, McpStdioClient::data($client->tool('create_draft', $args)));
            $read = McpStdioClient::data($client->tool('get_content', ['type' => 'page', 'id' => $created['id']]));
            $updated = McpStdioClient::data($client->tool('update_draft', ['requestId' => 'stdio-edit', 'type' => 'page', 'id' => $created['id'], 'expectedVersion' => $read['version'], 'changes' => ['title' => 'Revised through MCP']]));
            self::assertGreaterThan($read['version'], $updated['version']);
            $conflict = $client->tool('update_draft', ['requestId' => 'stdio-stale', 'type' => 'page', 'id' => $created['id'], 'expectedVersion' => $read['version'], 'changes' => ['title' => 'Stale change']]);
            self::assertTrue($conflict['result']['isError'] ?? false, json_encode($conflict, JSON_THROW_ON_ERROR));
            $share = McpStdioClient::data($client->tool('share_draft_preview', ['requestId' => 'stdio-preview', 'type' => 'page', 'id' => $created['id'], 'expectedVersion' => $updated['version']]));
            self::assertStringStartsWith('https://cms.example.test/site/preview/', $share['preview']['url']);
            $target = ['type' => 'page', 'id' => $created['id']];
            $shared = McpStdioClient::data($client->tool('get_content', $target));
            self::assertSame($share['preview']['id'], $shared['previewId']);
            $revoked = McpStdioClient::data($client->tool('revoke_draft_preview', $target + ['previewId' => $shared['previewId']]));
            self::assertTrue($revoked['revoked']);
            $search = McpStdioClient::data($client->tool('search_content', ['type' => 'page', 'query' => 'Revised']));
            self::assertSame(1, $search['total']);
            $em->clear();
            $p = self::getContainer()->get(PageEditor::class)->get($created['id']);
            self::assertSame('draft', $p->status);
            // A human publishes the post, then changes the blog address while the client stays open.
            self::getContainer()->get(PostEditor::class)->publish($quick['id'], $quick['version']);
            $liveUrl = static fn () => McpStdioClient::data($client->tool('search_published', ['query' => 'quick note']))['items'][0]['url'];
            self::assertSame('/site/blog/a-quick-note', $liveUrl());
            $blog = new Page('Blog', 'journal', 'Notes.', routeKey: 'blog.index');
            $blog->publish();
            self::getContainer()->get(PageRepository::class)->save($blog);
            self::assertSame('/site/journal/a-quick-note', $liveUrl());
            self::getContainer()->get(Connections::class)->revoke($user->id, $connection['connection']->id);
            $denied = $client->tool('get_content', ['type' => 'page', 'id' => $created['id']]);
            self::assertTrue($denied['result']['isError']);
        } finally {
            $client->close();
        }
    }

    public function testAClientWithoutAConnectionTokenCannotStartTheServer(): void
    {
        $process = new \Symfony\Component\Process\Process([PHP_BINARY, 'bin/console', 'mcp:server', 'cms', '--env=test', '--no-debug', '--no-ansi'], dirname(__DIR__, 2), ['CMS_MCP_TOKEN' => '', 'APP_ENV' => 'test', 'APP_DEBUG' => '0']);
        $process->setTimeout(10);
        $process->run();
        self::assertNotSame(0, $process->getExitCode());
        self::assertStringContainsString('Set CMS_MCP_TOKEN', $process->getOutput().$process->getErrorOutput());
    }
}
