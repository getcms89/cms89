<?php

declare(strict_types=1);

namespace App\Tests\Patterns\UI\Http;

use App\Tests\Support\JsonValue;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Patterns\Contracts\PatternLibrary;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class PatternLibraryTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $csrf;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
    }

    public function testOnlyStaffCanReadOrCreatePatterns(): void
    {
        $this->browser->request('GET', '/admin/patterns');
        self::assertResponseRedirects('http://localhost/login');
        self::getContainer()->get(ManageUsers::class)->create('reader@example.test', 'test-password-123', 'user');
        $this->login('reader@example.test', false);
        $this->browser->request('GET', '/admin/patterns');
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/admin/editor/patterns');
        self::assertResponseStatusCodeSame(403);
        $this->browser->jsonRequest('POST', '/admin/editor/patterns', $this->payload());
        self::assertResponseStatusCodeSame(403);
        self::assertSame(0, self::getContainer()->get(PatternLibrary::class)->search()->total);
        $this->browser->restart();
        self::getContainer()->get(ManageUsers::class)->create('writer@example.test', 'test-password-123', 'editor');
        $this->login('writer@example.test');
        $this->send('POST', '/admin/editor/patterns', $this->payload());
        self::assertResponseStatusCodeSame(201);
        $this->browser->request('GET', '/admin/patterns');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('table', 'Reusable introduction');
    }

    public function testEditorCanCreateSearchLoadAndUpdateNormalizedPatterns(): void
    {
        $this->login();
        $saved = $this->send('POST', '/admin/editor/patterns', $this->payload());
        self::assertResponseStatusCodeSame(201);
        self::assertSame(1, $saved['version']);
        self::assertSame(1, $saved['blocks']);
        self::assertSame('Reusable introduction', $saved['name']);
        $this->browser->request('GET', '/admin/editor/patterns', ['search' => 'INTRODUCTION', 'limit' => 1]);
        self::assertResponseIsSuccessful();
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $list = $this->response();
        self::assertSame(1, $list['total']);
        self::assertSame($saved['id'], $list['items'][0]['id']);
        self::assertNull($list['items'][0]['document']);
        $this->browser->request('GET', '/admin/editor/patterns/'.$saved['id']);
        self::assertResponseIsSuccessful();
        self::assertSame(JsonValue::canonical($saved['document']), JsonValue::canonical($this->response()['document']));
        $updated = $this->send('PUT', '/admin/editor/patterns/'.$saved['id'], [
            'name' => 'Updated introduction', 'version' => $saved['version'], 'document' => $this->document('Updated rich content'),
        ]);
        self::assertResponseIsSuccessful();
        self::assertGreaterThan($saved['version'], $updated['version']);
        self::assertSame('Updated rich content', $updated['document']['content'][0]['content'][0]['text']);
        $this->send('PUT', '/admin/editor/patterns/'.$saved['id'], [
            'name' => 'Stale overwrite', 'version' => $saved['version'], 'document' => $this->document('Stale'),
        ]);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('Updated introduction', self::getContainer()->get(PatternLibrary::class)->get($saved['id'])->name);
    }

    public function testInvalidCsrfPayloadsAndDocumentsCannotCreatePatterns(): void
    {
        $this->login();
        $this->send('POST', '/admin/editor/patterns', $this->payload(), 'invalid');
        self::assertResponseStatusCodeSame(403);
        $unsafe = $this->document('Unsafe');
        $unsafe['content'][0]['content'][0]['marks'] = [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]];
        foreach ([
            [...$this->payload(), 'name' => ''],
            [...$this->payload(), 'name' => str_repeat('x', 121)],
            [...$this->payload(), 'version' => -1],
            [...$this->payload(), 'document' => $unsafe],
            [...$this->payload(), 'document' => ['version' => 1, 'type' => 'doc', 'content' => []]],
        ] as $payload) {
            $this->send('POST', '/admin/editor/patterns', $payload);
            self::assertResponseStatusCodeSame(422);
        }
        $this->send('POST', '/admin/editor/patterns', [...$this->payload(), 'version' => 4]);
        self::assertResponseStatusCodeSame(409);
        self::assertSame(0, self::getContainer()->get(PatternLibrary::class)->search()->total);
    }

    public function testAdminCanRenameAndPreviewLiteralTextSafely(): void
    {
        $this->login();
        $saved = $this->send('POST', '/admin/editor/patterns', [
            'name' => '<script>Literal name</script>', 'version' => 0,
            'document' => $this->document('<script>alert("Literal body")</script>'),
        ]);
        self::assertResponseStatusCodeSame(201);
        $this->browser->request('GET', '/admin/patterns/'.$saved['id']);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', '<script>Literal name</script>');
        self::assertSelectorTextContains('.rich-document', '<script>alert("Literal body")</script>');
        self::assertSelectorNotExists('.rich-document script');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->submitForm('Rename pattern', ['pattern_metadata[name]' => 'New pattern name']);
        self::assertResponseRedirects('/admin/patterns/'.$saved['id'], 303);
        $this->browser->followRedirect();
        self::assertInputValueSame('pattern_metadata[name]', 'New pattern name');
        self::assertSelectorTextContains('main > .notice[role="status"]', 'Pattern renamed.');
    }

    public function testRenameAndDeleteRejectStaleVersionsAndDeleteRequiresCsrf(): void
    {
        $this->login();
        $saved = $this->send('POST', '/admin/editor/patterns', $this->payload());
        $crawler = $this->browser->request('GET', '/admin/patterns/'.$saved['id']);
        $rename = $crawler->selectButton('Rename pattern')->form();
        $delete = $crawler->selectButton('Remove saved pattern')->form();
        $patterns = self::getContainer()->get(PatternLibrary::class);
        $latest = $patterns->rename($saved['id'], $saved['version'], 'A newer name');
        $this->browser->submit($rename, ['pattern_metadata[name]' => 'Stale name']);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('A newer name', self::getContainer()->get(PatternLibrary::class)->get($saved['id'])->name);
        $this->browser->submit($delete);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('[role="alert"]', 'changed in another tab');
        $this->browser->request('POST', '/admin/patterns/'.$saved['id'].'/delete', ['version' => $latest->version, '_token' => 'invalid']);
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/admin/patterns/'.$saved['id']);
        $this->browser->submitForm('Remove saved pattern');
        self::assertResponseRedirects('/admin/patterns', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('main > .notice[role="status"]', 'Pattern removed.');
        self::assertSelectorTextContains('.empty-state', 'Keep a good idea close.');
        $this->browser->request('GET', '/admin/editor/patterns/'.$saved['id']);
        self::assertResponseStatusCodeSame(404);
    }

    public function testMissingPatternsAndUnboundedSearchesAreRejected(): void
    {
        $this->login();
        $id = str_repeat('f', 32);
        $this->browser->request('GET', '/admin/patterns/'.$id);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/editor/patterns/'.$id);
        self::assertResponseStatusCodeSame(404);
        $this->send('PUT', '/admin/editor/patterns/'.$id, $this->payload());
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/editor/patterns', ['limit' => 51]);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/patterns', ['offset' => -1]);
        self::assertResponseStatusCodeSame(404);
    }

    private function login(string $email = 'admin@example.test', bool $editor = true): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $email, '_password' => 'test-password-123']);
        self::assertResponseRedirects();
        if ($editor) {
            $crawler = $this->browser->request('GET', '/admin/editor/new');
            $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
            $this->csrf = $config['csrf'];
        }
    }

    private function payload(): array
    {
        return ['name' => 'Reusable introduction', 'version' => 0, 'document' => $this->document('A reusable opening')];
    }

    private function document(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }

    private function send(string $method, string $url, array $data, ?string $csrf = null): array
    {
        $this->browser->jsonRequest($method, $url, $data, ['HTTP_X_CSRF_TOKEN' => $csrf ?? $this->csrf]);

        return $this->response();
    }

    private function response(): array
    {
        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }
}
