<?php

declare(strict_types=1);

namespace App\Tests\Blog\Functional;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\File\UploadedFile;

final class PostCardsTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $landingId;
    private string $csrf;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $landing = new Page('Our journal', 'blog', '', document: Document::fromArray($this->document([
            $this->paragraph('Above the live posts.'),
            $this->feed(),
            $this->paragraph('Below the live posts.'),
        ])), routeKey: 'blog.index');
        $landing->setDisplay(true, false);
        $landing->publish();
        self::getContainer()->get(PageRepository::class)->save($landing);
        $this->landingId = $landing->getId();
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
        $crawler = $this->browser->request('GET', '/admin/editor/posts/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
    }

    private function paragraph(string $text): array
    {
        return ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]];
    }

    private function feed(array $settings = []): array
    {
        return ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => [
            'layout' => 'grid', 'columns' => 3, 'pageSize' => 3, 'showImage' => true, 'showExcerpt' => true, 'showDate' => true, ...$settings,
        ]]];
    }

    private function document(array $content): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => $content];
    }

    private function post(string $title, string $slug, bool $published = true): array
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, $title, $slug, $this->document([$this->paragraph('Story body for '.$title)]), excerpt: 'A short card summary.');
        if ($published) {
            $post = $posts->publish($post->id, $post->version);
        }

        return (array) $post;
    }

    private function saveLanding(array $content): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($this->landingId);
        $draft = $pages->save($page->id, $page->version, $page->title, $page->slug, $this->document($content));
        $pages->publish($draft->id, $draft->version);
    }

    public function testTheFeedRendersInPlaceWithGridAndListSettingsAndOnlyLivePosts(): void
    {
        $this->post('First public story', 'first-story');
        $this->post('Second public story', 'second-story');
        $this->post('Private draft title', 'private-story', false);
        $crawler = $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.blog-feed[data-layout="grid"][data-columns="3"]');
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorTextNotContains('main', 'Private draft title');
        $html = $crawler->filter('.blog-page-content')->html();
        self::assertLessThan(strpos($html, 'class="blog-feed"'), strpos($html, 'Above the live posts.'));
        self::assertLessThan(strpos($html, 'Below the live posts.'), strpos($html, 'class="blog-feed"'));
        self::assertSelectorTextContains('.blog-excerpt', 'A short card summary.');

        $this->saveLanding([$this->paragraph('A different order.'), $this->feed(['layout' => 'list', 'columns' => 2, 'showImage' => false, 'showExcerpt' => false, 'showDate' => false])]);
        $this->browser->request('GET', '/blog');
        self::assertSelectorExists('.blog-feed[data-layout="list"]');
        self::assertSelectorNotExists('.blog-card-image, .blog-date, .blog-excerpt');
        self::assertSelectorCount(2, '.blog-card h2');
    }

    public function testFeedPaginationUsesItsOwnBoundedPageSizeAndRemovalReallyRemovesTheList(): void
    {
        for ($index = 1; $index <= 5; ++$index) {
            $this->post('Story '.$index, 'story-'.$index);
        }
        $this->browser->request('GET', '/blog');
        self::assertSelectorCount(3, '.blog-card');
        self::assertSelectorExists('a[rel="next"][href="/blog?page=2"]');
        $this->browser->request('GET', '/blog?page=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorTextContains('.blog-page-content', 'Above the live posts.');
        self::assertSelectorTextContains('.blog-page-content', 'Below the live posts.');
        $this->saveLanding([$this->paragraph('A curated page without a feed.')]);
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.blog-feed, .blog-card');
        self::assertSelectorTextContains('main', 'A curated page without a feed.');
        $this->browser->request('GET', '/blog?page=2');
        self::assertResponseStatusCodeSame(404);
    }

    public function testPaginationCanBeDisabledThroughTheEditorWithNormalPreviewAndPublication(): void
    {
        for ($index = 1; $index <= 5; ++$index) {
            $this->post('Story '.$index, 'story-'.$index);
        }
        $page = self::getContainer()->get(PageEditor::class)->get($this->landingId);
        $document = $this->document([$this->paragraph('Latest writing.'), $this->feed(['pageSize' => 2, 'showPagination' => false])]);
        $this->browser->jsonRequest('PUT', '/admin/editor/api/pages/'.$page->id, [
            'title' => $page->title, 'slug' => $page->slug, 'version' => $page->version, 'document' => $document,
        ], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        $draft = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertFalse($draft['document']['content'][1]['attrs']['settings']['showPagination']);

        $this->browser->request('GET', '/blog');
        self::assertSelectorCount(3, '.blog-card');
        self::assertSelectorExists('.blog-pagination a[rel="next"]');
        $this->browser->jsonRequest('POST', '/admin/editor/preview', [
            'pageId' => $page->id, 'title' => $page->title, 'document' => $document,
        ], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorNotExists('.blog-pagination');

        $this->browser->jsonRequest('POST', '/admin/editor/api/pages/'.$page->id.'/publish', [
            'version' => $draft['version'],
        ], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorNotExists('.blog-pagination');
        $this->browser->request('GET', '/blog?page=2');
        self::assertResponseStatusCodeSame(404);

        $this->saveLanding([$this->feed(['pageSize' => 2, 'showPagination' => true])]);
        $this->browser->request('GET', '/blog?page=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorExists('.blog-pagination a[rel="prev"]');
        self::assertSelectorExists('.blog-pagination a[rel="next"]');
    }

    public function testAHomepageCanShowJustAFewPostsWhileTheBlogKeepsItsPagination(): void
    {
        for ($index = 1; $index <= 5; ++$index) {
            $this->post('Story '.$index, 'story-'.$index);
        }
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Personal home', 'personal-home', $this->document([
            $this->paragraph('Welcome to my website.'),
            $this->feed(['pageSize' => 2, 'showPagination' => false]),
        ]));
        $pages->publish($page->id, $page->version);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $page->id, []);

        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorTextContains('.page-content', 'Welcome to my website.');
        self::assertSelectorNotExists('.blog-pagination');
        $this->browser->request('GET', '/?page=2');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/blog?page=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorExists('.blog-pagination a[rel="prev"]');
    }

    public function testFeaturedImagesRoundTripThroughTheEditorAndAppearInArticleHeadersCardsAndPreview(): void
    {
        $temporary = tempnam(sys_get_temp_dir(), 'cms-featured-');
        file_put_contents($temporary, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
        try {
            $this->browser->request('POST', '/admin/editor/images', [], ['image' => new UploadedFile($temporary, 'Featured image.png', 'image/png', test: true)], [
                'HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json',
            ]);
            self::assertResponseStatusCodeSame(201);
            $asset = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        } finally {
            unlink($temporary);
        }
        $id = bin2hex(random_bytes(16));
        $payload = [
            'title' => 'A photo story', 'slug' => 'photo-story', 'version' => 0,
            'document' => $this->document([$this->paragraph('The story body.')]),
            'featuredImage' => ['src' => $asset['src'], 'alt' => 'A meaningful header', 'naturalWidth' => 1, 'naturalHeight' => 1],
        ];
        $this->browser->jsonRequest('PUT', '/admin/editor/api/posts/'.$id, $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        $draft = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('A meaningful header', $draft['featuredImage']['alt']);
        $this->browser->jsonRequest('POST', '/admin/editor/posts/preview', $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.blog-featured-image img[alt="A meaningful header"]');
        $cookies = clone $this->browser->getCookieJar();
        $this->browser->restart();
        $this->browser->request('GET', $asset['src']);
        self::assertResponseStatusCodeSame(404);
        foreach ($cookies->all() as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
        $this->browser->jsonRequest('POST', '/admin/editor/api/posts/'.$id.'/publish', ['version' => $draft['version']], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', '/blog/photo-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.blog-featured-image img[alt="A meaningful header"]');
        $this->browser->request('GET', '/blog');
        self::assertSelectorExists('.blog-card-image img[src="'.$asset['src'].'/sizes/640"][loading="lazy"][srcset]');
        $this->browser->request('GET', '/feed.xml');
        self::assertResponseIsSuccessful();
        self::assertStringContainsString('<media:thumbnail url="http://localhost'.$asset['src'].'/sizes/1280"', $this->browser->getResponse()->getContent());
        $this->browser->request('GET', $asset['src']);
        self::assertResponseIsSuccessful();
    }

    public function testInvalidFeaturedImagesAndFeedSettingsAreRejectedByHttpCallers(): void
    {
        $payload = ['title' => 'Unsafe', 'slug' => 'unsafe', 'version' => 0, 'document' => $this->document([$this->paragraph('Body')]), 'featuredImage' => ['src' => 'https://outside.example/image.png']];
        $this->browser->jsonRequest('PUT', '/admin/editor/api/posts/'.str_repeat('a', 32), $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseStatusCodeSame(422);
        $page = self::getContainer()->get(PageEditor::class)->get($this->landingId);
        $this->browser->jsonRequest('PUT', '/admin/editor/api/pages/'.$page->id, [
            'title' => $page->title, 'slug' => $page->slug, 'version' => $page->version,
            'document' => $this->document([$this->feed(['pageSize' => 10000])]),
        ], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseStatusCodeSame(422);
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.blog-feed[data-layout="grid"]');
    }
}
