<?php

declare(strict_types=1);

namespace App\Tests\Blog\Functional;

use App\Tests\Support\CreatesAdminBrowser;
use Cms89\Cms\Blog\Application\InlineTags;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Identity\Application\ManageUsers;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class InlineTagsTest extends WebTestCase
{
    use CreatesAdminBrowser;

    private string $csrf = '';

    public function testOnlyStaffCanSearchOrCreateTags(): void
    {
        $this->browser->request('GET', '/admin/editor/tags');
        self::assertResponseRedirects('http://localhost/login');
        self::getContainer()->get(ManageUsers::class)->create('reader@example.test', 'test-password-123', 'user');
        $this->login('reader@example.test', false);
        $this->browser->request('GET', '/admin/editor/tags');
        self::assertResponseStatusCodeSame(403);
        $this->browser->jsonRequest('POST', '/admin/editor/tags', ['name' => 'Forbidden']);
        self::assertResponseStatusCodeSame(403);
        self::assertSame([], self::getContainer()->get(InlineTags::class)->search());
        $this->browser->restart();
        self::getContainer()->get(ManageUsers::class)->create('writer@example.test', 'test-password-123', 'editor');
        $this->login('writer@example.test');
        $this->create('Writer tag');
        self::assertResponseIsSuccessful();
    }

    public function testStaffCanCreateAndReuseNamedTagsWithoutLeavingThePostEditor(): void
    {
        $this->login();
        $existing = self::getContainer()->get(ManageTaxonomy::class)->save(null, 'tag', 'Symfony', 'custom-route');
        self::getContainer()->get(ManageTaxonomy::class)->save(null, 'category', 'Symfony category', 'symfony-category');
        $reused = $this->create(' SYMFONY ');
        self::assertResponseIsSuccessful();
        self::assertSame($existing->id, $reused['id']);
        self::assertSame('custom-route', $reused['slug']);
        $created = $this->create('Web  Design');
        self::assertResponseIsSuccessful();
        self::assertSame('Web Design', $created['name']);
        self::assertSame('web-design', $created['slug']);
        self::assertSame('tag', $created['type']);
        self::assertSame($created['id'], $this->create('web design')['id']);
        $this->browser->request('GET', '/admin/editor/tags', ['search' => 'SYMF', 'limit' => 1]);
        self::assertResponseIsSuccessful();
        self::assertSame([$existing->id], array_column($this->response()['items'], 'id'));
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/admin/editor/tags', ['search' => 'not found']);
        self::assertSame([], $this->response()['items']);
        $literal = $this->create('<script>literal</script>');
        self::assertResponseIsSuccessful();
        self::assertSame('<script>literal</script>', $literal['name']);
        $this->browser->request('GET', '/admin/taxonomy?type=tag');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main script');
        self::assertSelectorTextContains('main', '<script>literal</script>');
    }

    public function testCsrfValidationAndBoundedQueriesRejectInvalidInput(): void
    {
        $this->login();
        $this->create('Missing CSRF', 'invalid');
        self::assertResponseStatusCodeSame(403);
        foreach (['', '   ', str_repeat('x', 101), "null\0byte"] as $name) {
            $this->create($name);
            self::assertResponseStatusCodeSame(422);
        }
        foreach (['search' => str_repeat('x', 101), 'limit' => 21] as $key => $value) {
            $this->browser->request('GET', '/admin/editor/tags', [$key => $value]);
            self::assertResponseStatusCodeSame(404);
        }
        $this->browser->request('GET', '/admin/editor/tags?limit=0');
        self::assertResponseStatusCodeSame(404);
        self::assertSame([], self::getContainer()->get(InlineTags::class)->search());
    }

    public function testCreatingATagDoesNotAttachOrPublishItUntilThePostIsSavedAndPublished(): void
    {
        $this->login();
        $post = self::getContainer()->get(PostEditor::class)->save(bin2hex(random_bytes(16)), 0, 'A story', 'a-story', [
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Published content.']]]],
        ]);
        $post = self::getContainer()->get(PostEditor::class)->publish($post->id, $post->version);
        $tag = $this->create('In progress');
        self::assertResponseIsSuccessful();
        self::assertSame([], self::getContainer()->get(PostEditor::class)->get($post->id)->taxonomyIds);
        $payload = ['version' => $post->version, 'title' => $post->title, 'slug' => $post->slug, 'document' => $post->document, 'taxonomyIds' => [$tag['id']]];
        $this->browser->jsonRequest('PUT', '/admin/editor/api/posts/'.$post->id, $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        $saved = $this->response();
        self::assertSame([$tag['id']], $saved['taxonomyIds']);
        $this->browser->request('GET', '/blog/tag/'.$tag['slug']);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(0, '.blog-card');
        $this->browser->jsonRequest('POST', '/admin/editor/api/posts/'.$post->id.'/publish', ['version' => $saved['version']], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog/tag/'.$tag['slug']);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.blog-card a[href="/blog/a-story"]');
    }

    private function create(string $name, ?string $csrf = null): array
    {
        $this->browser->jsonRequest('POST', '/admin/editor/tags', ['name' => $name], ['HTTP_X_CSRF_TOKEN' => $csrf ?? $this->csrf]);

        return $this->response();
    }

    private function response(): array
    {
        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    private function login(string $email = 'admin@example.test', bool $editor = true): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $email, '_password' => 'test-password-123']);
        if ($editor) {
            $crawler = $this->browser->request('GET', '/admin/editor/posts/new');
            self::assertResponseIsSuccessful();
            $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
            $this->csrf = $config['csrf'];
            self::assertSame('/admin/editor/tags', $config['tagsUrl']);
        }
    }
}
