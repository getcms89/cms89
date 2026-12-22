<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class EmojiWritingTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;
    private string $csrf;
    private string $id;

    protected function setUp(): void
    {
        $this->browser = static::createClient();
        $em = static::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        (static::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/editor/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
        $this->id = $config['page']['id'];
    }

    private function send(string $method, string $url, array $payload): array
    {
        $this->browser->jsonRequest($method, $url, $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function save(array $document, int $version): array
    {
        return $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Emoji writing 🚀', 'slug' => 'emoji-writing', 'version' => $version, 'document' => $document,
        ]);
    }

    private function preview(array $document): void
    {
        $this->browser->jsonRequest('POST', '/admin/editor/preview', [
            'title' => 'Emoji writing 🚀', 'document' => $document,
        ], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
    }

    public function testNativeEmojiRetainUnicodeAndFormattingAcrossDraftPreviewAndPublication(): void
    {
        $emoji = '❤️ 👍🏽 👩🏽‍💻 👨‍👩‍👧‍👦';
        $paragraph = static fn (string $text): array => ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]];
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Launch 🚀']]],
            ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => 'Celebrating '],
                ['type' => 'text', 'text' => $emoji, 'marks' => [['type' => 'bold'], ['type' => 'italic']]],
                ['type' => 'text', 'text' => ' Literal shortcode: :rocket:'],
            ]],
            ['type' => 'bulletList', 'content' => [
                ['type' => 'listItem', 'content' => [$paragraph('Ready ✅')]],
            ]],
            ['type' => 'table', 'content' => [
                ['type' => 'tableRow', 'content' => [
                    ['type' => 'tableCell', 'content' => [$paragraph('Status 🎉')]],
                ]],
            ]],
            ['type' => 'codeBlock', 'content' => [['type' => 'text', 'text' => ':smile: stays code']]],
        ]];

        $page = $this->save($document, 0);
        self::assertResponseIsSuccessful();
        self::assertSame('Emoji writing 🚀', $page['title']);
        self::assertSame($emoji, $page['document']['content'][1]['content'][1]['text']);
        self::assertSame([['type' => 'bold'], ['type' => 'italic']], $page['document']['content'][1]['content'][1]['marks']);
        self::assertSame('Literal shortcode: :rocket:', trim($page['document']['content'][1]['content'][2]['text']));
        self::assertSame(':smile: stays code', $page['document']['content'][4]['content'][0]['text']);

        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseIsSuccessful();
        $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($page['document'], $saved['document']);

        $this->preview($document);
        $this->assertEmojiRendered($emoji);
        $this->browser->request('GET', '/emoji-writing');
        self::assertResponseStatusCodeSame(404);

        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/emoji-writing');
        self::assertResponseIsSuccessful();
        $this->assertEmojiRendered($emoji);

        $newEmoji = '🤝🏿 🌈 🏳️‍🌈';
        $document['content'][1]['content'][1]['text'] = $newEmoji;
        $page = $this->save($document, $page['version']);
        self::assertResponseIsSuccessful();
        self::assertSame($newEmoji, $page['document']['content'][1]['content'][1]['text']);
        $this->preview($document);
        $this->assertEmojiRendered($newEmoji);

        $this->browser->request('GET', '/emoji-writing');
        self::assertResponseIsSuccessful();
        $this->assertEmojiRendered($emoji);
        self::assertSelectorTextNotContains('.rich-document', $newEmoji);

        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', '/emoji-writing');
        self::assertResponseIsSuccessful();
        $this->assertEmojiRendered($newEmoji);
        self::assertSelectorTextNotContains('.rich-document', $emoji);
    }

    private function assertEmojiRendered(string $emoji): void
    {
        self::assertSelectorTextContains('.rich-document h2', 'Launch 🚀');
        self::assertSelectorTextContains('.rich-document p strong em', $emoji);
        self::assertSelectorTextContains('.rich-document li p', 'Ready ✅');
        self::assertSelectorTextContains('.rich-document td p', 'Status 🎉');
        self::assertSelectorTextContains('.rich-document pre code', ':smile: stays code');
        self::assertSelectorTextContains('.rich-document', 'Literal shortcode: :rocket:');
        self::assertSelectorNotExists('.rich-document img, .rich-document svg, .rich-document script');
    }
}
