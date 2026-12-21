<?php

declare(strict_types=1);

namespace App\Tests\Blog\Functional;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\Contracts\PostLibrary;
use Cms89\Cms\Blog\Domain\Series;
use Cms89\Cms\Blog\Domain\SeriesRepository;
use Cms89\Cms\Blog\Domain\TaxonomyRepository;
use Cms89\Cms\Blog\Domain\TaxonomyTerm;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\File\UploadedFile;

#[Group('database')]
final class BlogTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $id;
    private string $csrf;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $landing = new Page('Blog', 'blog', 'Stories, notes, and ideas worth sharing.', routeKey: 'blog.index');
        $document = $landing->getDocument()->toArray();
        $document['content'][] = ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list', 'pageSize' => 10]]];
        $landing->reviseDocument('Blog', 'blog', Document::fromArray($document));
        $landing->setDisplay(true, false);
        $landing->publish();
        self::getContainer()->get(PageRepository::class)->save($landing);
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('editor@example.test', 'test-password-123', 'editor');
        $users->create('visitor@example.test', 'test-password-123', 'user');
    }

    private function login(string $email = 'editor@example.test'): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $email, '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }

    public function testReaderDatesOnlyAdvanceForPublishedRevisions(): void
    {
        $this->editor();
        $url = '/admin/editor/api/posts/'.$this->id.'/publish';
        $live = $this->send('POST', $url, ['version' => $this->save()['version']]);
        $this->browser->request('GET', '/blog/first-story');
        self::assertSelectorCount(1, '.blog-reading time');

        $db = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $db->update('blog_posts', ['published_at' => '2020-03-05 10:00:00', 'published_updated_at' => null], ['id' => $this->id]);
        $draft = $this->save($live['version'], 'Corrected');
        $live = $this->send('POST', $url, ['version' => $draft['version'], 'minor' => true]);
        $draft = $this->save($live['version'], 'New edition');
        $this->browser->request('GET', '/blog/first-story');
        self::assertSelectorTextContains('h1', 'Corrected');
        self::assertSelectorCount(1, '.blog-reading time');
        self::assertSelectorExists('meta[property="article:modified_time"][content^="2020-03-05"]');

        $live = $this->send('POST', $url, ['version' => $draft['version']]);
        $crawler = $this->browser->request('GET', '/blog/first-story');
        self::assertSelectorTextContains('.blog-reading', 'Updated');
        self::assertSelectorCount(2, '.blog-reading time');
        $schema = json_decode($crawler->filter('script[type="application/ld+json"]')->text(), true, flags: JSON_THROW_ON_ERROR);
        self::assertStringStartsWith('2020-03-05', $schema['datePublished']);
        self::assertGreaterThan($schema['datePublished'], $schema['dateModified']);

        $posts = self::getContainer()->get(PostEditor::class);
        $hidden = $posts->save($this->id, $live['version'], 'Hidden date', 'first-story', $this->document('Body'), showDate: false);
        $posts->publish($this->id, $hidden->version);
        $this->browser->request('GET', '/blog/first-story');
        self::assertSelectorNotExists('.blog-reading time, meta[property="article:modified_time"], script[type="application/ld+json"]');
    }

    public function testRevertedAutosaveKeepsLegacyPublicationDateButRealSeoChangesAdvanceIt(): void
    {
        $this->editor();
        $url = '/admin/editor/api/posts/'.$this->id;
        $live = $this->send('POST', $url.'/publish', ['version' => $this->save()['version']]);
        $db = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $db->update('blog_posts', ['published_at' => '2020-03-05 10:00:00', 'published_updated_at' => null], ['id' => $this->id]);
        $payload = [
            'title' => 'Our first story', 'slug' => 'first-story', 'excerpt' => 'A short introduction.',
            'document' => $this->document('The story body.'), 'seo' => [],
        ];
        $edited = $this->send('PUT', $url, ['version' => $live['version'], 'title' => 'Temporary title'] + $payload);
        self::assertTrue($edited['hasUnpublishedChanges']);
        $reverted = $this->send('PUT', $url, ['version' => $edited['version']] + $payload);
        self::assertFalse($reverted['hasUnpublishedChanges']);
        $live = $this->send('POST', $url.'/publish', ['version' => $reverted['version']]);
        $this->browser->request('GET', '/blog/first-story');
        self::assertSelectorExists('meta[property="article:modified_time"][content^="2020-03-05"]');
        self::assertSelectorCount(1, '.blog-reading time');

        $edited = $this->send('PUT', $url, ['version' => $live['version'], 'seo' => ['title' => 'New search title']] + $payload);
        self::assertTrue($edited['hasUnpublishedChanges']);
        $this->send('POST', $url.'/publish', ['version' => $edited['version']]);
        $this->browser->request('GET', '/blog/first-story');
        self::assertSelectorCount(2, '.blog-reading time');
        self::assertSelectorTextContains('title', 'New search title');
    }

    public function testReorderedJsonPropertiesKeepReaderDatesButReorderedParagraphsAdvanceThem(): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $document = $this->document('First');
        $document['content'][] = $this->document('Second')['content'][0];
        $draft = $posts->save(bin2hex(random_bytes(16)), 0, 'Order', 'order', $document);
        $live = $posts->publish($draft->id, $draft->version);
        $stored = $live->document;
        $stored['content'][0] = array_reverse($stored['content'][0], true);
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->getConnection()->update('blog_posts', [
            'published_document' => json_encode($stored, JSON_THROW_ON_ERROR),
            'published_at' => '2020-03-05 10:00:00', 'published_updated_at' => null,
        ], ['id' => $live->id]);
        $em->clear();
        self::assertFalse($posts->get($live->id)->hasUnpublishedChanges);
        $library = self::getContainer()->get(PostLibrary::class);
        self::assertFalse((bool) $library->list('Order', 'published', 1)['items'][0]['hasUnpublishedChanges']);
        $live = $posts->publish($live->id, $live->version);
        $this->browser->request('GET', '/blog/order');
        self::assertSelectorCount(1, '.blog-reading time');

        $document['content'] = array_reverse($document['content']);
        $posts = self::getContainer()->get(PostEditor::class);
        $draft = $posts->save($live->id, $live->version, 'Order', 'order', $document);
        self::assertTrue($draft->hasUnpublishedChanges);
        $library = self::getContainer()->get(PostLibrary::class);
        self::assertTrue((bool) $library->list('Order', 'published', 1)['items'][0]['hasUnpublishedChanges']);
        $posts->publish($draft->id, $draft->version);
        $this->browser->request('GET', '/blog/order');
        self::assertSelectorCount(2, '.blog-reading time');
    }

    public function testRevisionPreviewsKeepPublicationAndRespectMinorCorrections(): void
    {
        $this->editor();
        $live = $this->send('POST', '/admin/editor/api/posts/'.$this->id.'/publish', ['version' => $this->save()['version']]);
        $db = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $db->update('blog_posts', ['published_at' => '2020-03-05 10:00:00', 'published_updated_at' => '2021-06-01 10:00:00'], ['id' => $this->id]);
        $preview = [
            'postId' => $this->id, 'title' => 'Updated story', 'document' => $this->document('The story body.'),
            'slug' => 'first-story', 'excerpt' => 'A short introduction.',
        ];
        $unchanged = ['title' => 'Our first story'] + $preview;
        $this->browser->jsonRequest('POST', '/admin/editor/posts/preview', $unchanged, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.blog-reading time[datetime^="2021-06-01"]');
        foreach ([true, false] as $minor) {
            $this->browser->jsonRequest('POST', '/admin/editor/posts/preview', $preview + ['minor' => $minor], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
            self::assertResponseIsSuccessful();
            self::assertSelectorExists('.blog-reading time[datetime^="2020-03-05"]');
            self::assertSelectorCount(2, '.blog-reading time');
            self::assertSelectorCount($minor ? 1 : 0, '.blog-reading time[datetime^="2021-06-01"]');
        }
        $this->browser->jsonRequest('POST', '/admin/editor/posts/preview', $preview + ['showDate' => false], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertSelectorNotExists('.blog-reading time');

        $draft = $this->save($live['version'], 'Updated story');
        $state = self::getContainer()->get(PublicationWorkflow::class)->shareIfCurrent('post', $this->id, $draft['version'], 7, null);
        $this->browser->restart();
        $this->browser->request('GET', $state['preview']['url']);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.blog-reading time[datetime^="2020-03-05"]');
        self::assertSelectorCount(2, '.blog-reading time');
        self::assertSelectorNotExists('.blog-reading time[datetime^="2021-06-01"]');
        $this->browser->request('GET', '/blog/first-story');
        self::assertSelectorExists('.blog-reading time[datetime^="2021-06-01"]');
    }

    private function editor(): array
    {
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/editor/posts/new');
        self::assertResponseIsSuccessful();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->id = $config['page']['id'];
        $this->csrf = $config['csrf'];

        return $config;
    }

    private function document(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]],
        ]];
    }

    private function send(string $method, string $path, array $payload, ?string $token = null): array
    {
        $this->browser->jsonRequest($method, $path, $payload, ['HTTP_X_CSRF_TOKEN' => $token ?? $this->csrf]);

        return json_decode($this->browser->getResponse()->getContent(), true) ?? [];
    }

    private function save(int $version = 0, string $title = 'Our first story', string $slug = 'first-story', string $excerpt = 'A short introduction.'): array
    {
        return $this->send('PUT', '/admin/editor/api/posts/'.$this->id, [
            'title' => $title, 'slug' => $slug, 'version' => $version,
            'document' => $this->document('The story body.'), 'excerpt' => $excerpt,
        ]);
    }

    private function post(string $title, string $slug, bool $publish = true): EditorPost
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, $title, $slug, $this->document('Story body for '.$title));

        return $publish ? $posts->publish($post->id, $post->version) : $post;
    }

    public function testLibraryCombinesFiltersOnEditableVersionsAndPreservesThemOnReturn(): void
    {
        $this->login();
        $terms = self::getContainer()->get(TaxonomyRepository::class);
        $terms->insert($category = new TaxonomyTerm('category', 'Energy', 'energy'));
        $terms->insert($tag = new TaxonomyTerm('tag', 'Storage', 'storage'));
        $series = new Series(bin2hex(random_bytes(16)), 'Batteries', 'batteries');
        self::getContainer()->get(SeriesRepository::class)->save($series);
        $ids = [$category->getId(), $tag->getId()];
        $reading = ['seriesId' => $series->getId(), 'showToc' => false];
        $posts = self::getContainer()->get(PostEditor::class);
        $doc = $this->document('Battery storage');
        $draft = $posts->save(bin2hex(random_bytes(16)), 0, 'Wind storage', 'wind', $doc, taxonomyIds: $ids, reading: $reading);
        $live = $posts->save(bin2hex(random_bytes(16)), 0, 'Solar storage', 'solar', $doc, taxonomyIds: $ids, reading: $reading);
        $live = $posts->publish($live->id, $live->version);
        $posts->save($live->id, $live->version, $live->title, $live->slug, $doc, taxonomyIds: [$category->getId()], reading: $reading);
        $posts->save(bin2hex(random_bytes(16)), 0, 'Other storage', 'other', $doc, taxonomyIds: $ids);

        $filters = ['q' => 'storage', 'category' => $category->getId(), 'tag' => $tag->getId(), 'series' => $series->getId()];
        $url = '/admin/posts?'.http_build_query($filters);
        $crawler = $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[data-result-count]', '1 post');
        self::assertSelectorTextContains('tbody', 'Wind storage');
        self::assertSelectorTextContains('[data-library-filter="published"]', '0');
        self::assertSelectorTextContains('select[name="series"] option[selected]', 'Batteries');
        self::assertSelectorExists('[data-library-reset][href="/admin/posts"]:not([hidden])');
        self::assertSelectorExists('details.library-actions-menu a[aria-label="Delete Wind storage"]');
        self::assertStringContainsString('back%5Btag%5D='.$tag->getId(), $crawler->filter('[data-library-edit-blog]')->attr('href'));
        $editor = $this->browser->click($crawler->filter('[data-library-focus="open-'.$draft->id.'"]')->link());
        $config = json_decode($editor->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($url, $config['listUrl']);

        $crawler = $this->browser->request('GET', $url.'&page=12', server: ['HTTP_X_REQUESTED_WITH' => 'XMLHttpRequest']);
        self::assertSelectorExists('form[action="/admin/posts/'.$draft->id.'/publish?'.http_build_query($filters).'"]');
        $this->browser->submit($crawler->filter('form[action*="/publish?"]')->form());
        self::assertResponseRedirects($url, 303);
        $this->browser->request('GET', '/admin/posts?category='.$tag->getId());
        self::assertSelectorTextContains('main h2', 'No matching posts');
        $this->browser->request('GET', '/admin/posts?tag=invalid');
        self::assertResponseStatusCodeSame(400);
    }

    public function testArchiveIsPublicAndVisitorsCannotEnterAnyPostAdministration(): void
    {
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Blog');
        self::assertSelectorTextContains('.blog-empty', 'published');
        self::assertSelectorNotExists('script[src^="/editor/"], script[src^="/bundles/cms89cms/cms.js"]');
        $this->browser->request('GET', '/admin/posts');
        self::assertResponseRedirects('http://localhost/login');
        $this->login('visitor@example.test');
        foreach (['/admin/posts', '/admin/editor/posts/new', '/admin/editor/api/posts/'.str_repeat('a', 32), '/admin/media', '/admin/site/navigation'] as $path) {
            $this->browser->request('GET', $path);
            self::assertResponseStatusCodeSame(403);
        }
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.site-workspace-link');
        self::assertSelectorExists('form[action="/logout"] input[name="_csrf_token"]');
    }

    public function testPostEditorUsesTheSharedLibraryAndDistinctRecoveryNamespace(): void
    {
        $config = $this->editor();
        self::assertSame('post', $config['contentType']);
        self::assertSame('post', $config['mediaContentType']);
        self::assertSame('/blog/', $config['publicBase']);
        self::assertSame('/admin/posts', $config['listUrl']);
        self::assertSame('/admin/editor/api/posts/'.$this->id, $config['saveUrl']);
        self::assertTrue($config['supportsMinorCorrections']);
        self::assertSame('/admin/editor/posts/preview', $config['previewUrl']);
        self::assertStringEndsWith(':post:new', $config['recoveryKey']);
        self::assertSelectorExists('.sidebar a[href="/admin/posts"][aria-current="page"]');
        self::assertSelectorNotExists('.sidebar a[href="/admin/pages"][aria-current="page"]');
        self::assertSelectorTextContains('title', 'Create post');
        $post = $this->save();
        self::assertResponseIsSuccessful();
        self::assertSame('A short introduction.', $post['excerpt']);
        $this->browser->request('GET', '/admin/editor/posts/'.$this->id);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('title', 'Edit post');
        $this->browser->request('GET', '/admin/posts');
        self::assertSelectorTextContains('table', 'Our first story');
        self::assertSelectorExists('a[href="/admin/editor/posts/'.$this->id.'"]');
    }

    public function testAutosavesAndExcerptChangesStayPrivateUntilPublished(): void
    {
        $this->editor();
        $post = $this->save();
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog/first-story');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/blog');
        self::assertSelectorNotExists('.blog-card');
        $post = $this->send('POST', '/admin/editor/api/posts/'.$this->id.'/publish', ['version' => $post['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog/first-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Our first story');
        self::assertSelectorTextContains('.rich-document', 'The story body.');
        $this->browser->request('GET', '/blog');
        self::assertSelectorTextContains('.blog-card', 'A short introduction.');
        self::assertSelectorNotExists('script[src^="/editor/"], script[src^="/bundles/cms89cms/cms.js"]');

        $post = $this->save($post['version'], 'Private replacement title', 'changed-story', 'Private replacement excerpt.');
        self::assertResponseIsSuccessful();
        self::assertTrue($post['hasUnpublishedChanges']);
        $this->browser->request('GET', '/blog');
        self::assertSelectorTextContains('.blog-card', 'Our first story');
        self::assertSelectorTextContains('.blog-card', 'A short introduction.');
        self::assertSelectorTextNotContains('body', 'Private replacement');
        $this->browser->request('GET', '/blog/changed-story');
        self::assertResponseStatusCodeSame(404);
        $this->send('POST', '/admin/editor/api/posts/'.$this->id.'/publish', ['version' => $post['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog/changed-story');
        self::assertSelectorTextContains('h1', 'Private replacement title');
        $this->browser->request('GET', '/blog/first-story');
        self::assertResponseRedirects('/blog/changed-story', 301);
        $this->browser->request('GET', '/blog');
        self::assertSelectorTextContains('.blog-card', 'Private replacement excerpt.');
    }

    public function testPreviewUsesUnsavedDisplayChoicesAndEscapesContentWithoutSaving(): void
    {
        $this->editor();
        $payload = [
            'title' => '<script>title</script>', 'document' => $this->document('<script>literal text</script>'),
            'showTitle' => false, 'showDate' => false, 'excerpt' => 'Preview excerpt.',
        ];
        $this->browser->jsonRequest('POST', '/admin/editor/posts/preview', $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main h1, main .article-header, .rich-document script');
        self::assertSelectorTextContains('title', '<script>title</script>');
        self::assertSelectorTextContains('.rich-document', '<script>literal text</script>');
        $this->browser->request('GET', '/admin/editor/api/posts/'.$this->id);
        self::assertResponseStatusCodeSame(404);

        $post = $this->save(excerpt: '<script>Literal excerpt</script>');
        $this->send('POST', '/admin/editor/api/posts/'.$this->id.'/publish', ['version' => $post['version']]);
        $this->browser->request('GET', '/blog');
        self::assertSelectorNotExists('.blog-card script');
        self::assertSelectorTextContains('.blog-excerpt', '<script>Literal excerpt</script>');
    }

    public function testArchivePaginationIsBoundedAndNeverIncludesDrafts(): void
    {
        for ($index = 1; $index <= 12; ++$index) {
            $this->post('Published story '.$index, 'published-story-'.$index);
        }
        $this->post('A secret draft', 'secret-draft', false);
        $first = $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(10, '.blog-card');
        self::assertSelectorExists('a[rel="next"][href="/blog?page=2"]');
        self::assertSelectorTextNotContains('body', 'A secret draft');
        $firstTitles = $first->filter('.blog-card h2')->extract(['_text']);
        $second = $this->browser->request('GET', '/blog?page=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(2, '.blog-card');
        self::assertSelectorExists('a[rel="prev"][href="/blog"]');
        self::assertEmpty(array_intersect($firstTitles, $second->filter('.blog-card h2')->extract(['_text'])));
        foreach (['/blog?page=3', '/blog?page=0', '/blog?page=100001'] as $path) {
            $this->browser->request('GET', $path);
            self::assertResponseStatusCodeSame(404);
        }
    }

    public function testStaleMutationsAndInvalidPayloadsCannotOverwritePosts(): void
    {
        $this->editor();
        $first = $this->save();
        $latest = $this->save($first['version'], 'A newer title');
        self::assertResponseIsSuccessful();
        $this->save($first['version'], 'Stale title');
        self::assertResponseStatusCodeSame(409);
        $this->send('POST', '/admin/editor/api/posts/'.$this->id.'/publish', ['version' => $first['version']]);
        self::assertResponseStatusCodeSame(409);
        $this->send('PUT', '/admin/editor/api/posts/'.$this->id, [
            'title' => 'Invalid excerpt', 'slug' => 'first-story', 'document' => $this->document('Body'),
            'version' => $latest['version'], 'excerpt' => str_repeat('x', 501),
        ]);
        self::assertResponseStatusCodeSame(422);
        $this->send('POST', '/admin/editor/api/posts/'.$this->id.'/publish', ['version' => $latest['version']], 'invalid');
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/admin/editor/api/posts/'.$this->id);
        self::assertResponseIsSuccessful();
        $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('A newer title', $saved['title']);
        self::assertSame('draft', $saved['status']);
    }

    public function testBlogAndPublishedPostsCanBeAddedToTheSiteMenu(): void
    {
        $published = $this->post('Public story', 'public-story');
        $draft = $this->post('Private story', 'private-story', false);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $item = static fn (string $target, string $label): array => [
            'id' => bin2hex(random_bytes(16)), 'type' => 'blog', 'target' => $target,
            'label' => $label, 'children' => [],
        ];
        $site->save($site->get()->version, null, [
            $item('index', 'News'), $item($published->id, 'Our announcement'), $item($draft->id, 'Private announcement'),
        ]);
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('nav[aria-label="Main navigation"] a[href="/blog"][aria-current="page"]');
        self::assertSelectorTextContains('nav[aria-label="Main navigation"] a[href="/blog/public-story"]', 'Our announcement');
        self::assertSelectorTextNotContains('nav[aria-label="Main navigation"]', 'Private announcement');
    }

    public function testSharedImagesFollowPublishedPostReferencesAndKeepTheirLibraryEntry(): void
    {
        $this->editor();
        $image = tempnam(sys_get_temp_dir(), 'cms-blog-image-');
        file_put_contents($image, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
        try {
            $this->browser->request('POST', '/admin/editor/images', [], [
                'image' => new UploadedFile($image, 'blog-picture.png', 'image/png', test: true),
            ], ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json']);
            self::assertResponseStatusCodeSame(201);
            $asset = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        } finally {
            unlink($image);
        }
        $post = $this->send('PUT', '/admin/editor/api/posts/'.$this->id, [
            'title' => 'Photo story', 'slug' => 'photo-story', 'version' => 0,
            'document' => ['version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'image', 'attrs' => ['src' => $asset['src'], 'alt' => 'A reusable photo', 'caption' => 'A shared source']],
            ]],
        ]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/media?contentType=post&contentId='.$this->id);
        self::assertResponseIsSuccessful();
        $media = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertCount(1, $media['items']);
        self::assertSame('post', $media['items'][0]['usages'][0]['type']);

        $cookies = clone $this->browser->getCookieJar();
        $this->browser->restart();
        $this->browser->request('GET', $asset['src']);
        self::assertResponseStatusCodeSame(404);
        $this->browser->getCookieJar()->clear();
        foreach ($cookies->all() as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
        $post = $this->send('POST', '/admin/editor/api/posts/'.$this->id.'/publish', ['version' => $post['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->restart();
        $this->browser->request('GET', '/blog/photo-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('figure img[alt="A reusable photo"]');
        $this->browser->request('GET', $asset['src']);
        self::assertResponseIsSuccessful();
        foreach ($cookies->all() as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
        $this->send('POST', '/admin/editor/api/posts/'.$this->id.'/unpublish', ['version' => $post['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/media');
        self::assertResponseIsSuccessful();
        self::assertCount(1, json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR)['items']);
        $this->browser->restart();
        $this->browser->request('GET', $asset['src']);
        self::assertResponseStatusCodeSame(404);
    }

    public function testAdminListCanPublishUnpublishAndDeleteWithCsrfAndExpectedVersion(): void
    {
        $this->editor();
        $post = $this->save();
        $this->browser->request('POST', '/admin/posts/'.$this->id.'/publish', ['_token' => 'invalid', 'version' => $post['version']]);
        self::assertResponseStatusCodeSame(403);
        $crawler = $this->browser->request('GET', '/admin/posts');
        $form = $crawler->filter('form[action="/admin/posts/'.$this->id.'/publish"]')->form();
        $this->browser->submit($form);
        self::assertResponseRedirects('/admin/posts', 303);
        $crawler = $this->browser->request('GET', '/admin/posts');
        $this->browser->submit($crawler->filter('form[action="/admin/posts/'.$this->id.'/unpublish"]')->form());
        self::assertResponseRedirects('/admin/posts', 303);
        $crawler = $this->browser->request('GET', '/admin/posts/'.$this->id.'/delete');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Delete this post?');
        $form = $crawler->selectButton('Delete permanently')->form();
        $current = self::getContainer()->get(PostEditor::class)->get($this->id);
        self::getContainer()->get(PostEditor::class)->save($this->id, $current->version, 'Newer saved post', $current->slug, $current->document);
        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(409);
        $crawler = $this->browser->request('GET', '/admin/posts/'.$this->id.'/delete');
        $this->browser->submit($crawler->selectButton('Delete permanently')->form());
        self::assertResponseRedirects('/admin/posts', 303);
        $this->browser->request('GET', '/admin/editor/api/posts/'.$this->id);
        self::assertResponseStatusCodeSame(404);
    }
}
