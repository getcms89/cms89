<?php

declare(strict_types=1);

namespace App\Tests\Editor\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\File\UploadedFile;

final class EditorTest extends WebTestCase
{
    use LogsIn;

    public function testImageUploadsStayPrivateUntilTheirPageIsPublishedAndReturnToPrivateOnUnpublish(): void
    {
        $image = tempnam(sys_get_temp_dir(), 'cms-image-');
        file_put_contents($image, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
        try {
            $this->browser->request('POST', '/admin/editor/images', [], [
                'image' => new UploadedFile($image, 'picture.png', 'image/png', test: true),
            ], ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json']);
            self::assertResponseStatusCodeSame(201);
            $asset = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
            self::assertMatchesRegularExpression('~^/media/images/[a-f0-9]{64}\.png$~', $asset['src']);
            self::assertSame(1, $asset['width']);
            $this->browser->request('GET', $asset['src']);
            self::assertResponseIsSuccessful();
            self::assertResponseHeaderSame('Content-Type', 'image/png');
            self::assertResponseHeaderSame('X-Content-Type-Options', 'nosniff');
            self::assertStringContainsString('no-store', $this->browser->getResponse()->headers->get('Cache-Control'));

            $document = ['version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'image', 'attrs' => [
                    'src' => $asset['src'], 'alt' => 'A landscape <script>literal</script>',
                    'caption' => 'Picture caption', 'size' => 'medium',
                ]],
                ['type' => 'paragraph', 'content' => [
                    ['type' => 'text', 'text' => 'Colorful', 'marks' => [
                        ['type' => 'textColor', 'attrs' => ['tone' => 'blue']],
                        ['type' => 'highlight', 'attrs' => ['tone' => 'yellow']],
                        ['type' => 'superscript'],
                    ]],
                ]],
            ]];
            $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
                'title' => 'Image page', 'slug' => 'image-page', 'version' => 0, 'document' => $document,
            ]);
            self::assertResponseIsSuccessful();
            $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
            self::assertResponseIsSuccessful();
            $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
            self::assertSame($page['document'], $saved['document']);
            $this->browser->jsonRequest('POST', '/admin/editor/preview', ['title' => 'Image page', 'document' => $document], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
            self::assertResponseIsSuccessful();
            self::assertSelectorExists('figure[data-size="medium"] img[alt="A landscape <script>literal</script>"]');
            self::assertSelectorTextContains('figcaption', 'Picture caption');
            self::assertSelectorTextContains('[data-text-color="blue"] [data-highlight="yellow"] sup', 'Colorful');
            self::assertSelectorNotExists('.rich-document script');

            $adminCookies = $this->browser->getCookieJar()->all();
            $this->browser->restart();
            $this->browser->request('GET', $asset['src']);
            self::assertResponseStatusCodeSame(404);
            foreach ($adminCookies as $cookie) {
                $this->browser->getCookieJar()->set($cookie);
            }
            $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
            self::assertResponseIsSuccessful();
            $this->browser->restart();
            $this->browser->request('GET', $asset['src']);
            self::assertResponseIsSuccessful();
            $this->browser->request('GET', '/image-page');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('figcaption', 'Picture caption');
            self::assertSelectorExists('mark[data-highlight="yellow"] sup');
            foreach ($adminCookies as $cookie) {
                $this->browser->getCookieJar()->set($cookie);
            }
            $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/unpublish', ['version' => $page['version']]);
            self::assertResponseIsSuccessful();
            $this->browser->restart();
            $this->browser->request('GET', $asset['src']);
            self::assertResponseStatusCodeSame(404);
        } finally {
            unlink($image);
        }
    }

    public function testImageUploadRejectsUnsafeFilesMissingCsrfAndAnonymousUsers(): void
    {
        $image = tempnam(sys_get_temp_dir(), 'cms-invalid-image-');
        file_put_contents($image, '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
        try {
            $this->browser->request('POST', '/admin/editor/images', [], [
                'image' => new UploadedFile($image, 'image.png', 'image/png', test: true),
            ], ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json']);
            self::assertResponseStatusCodeSame(422);
            file_put_contents($image, str_repeat('x', 2000001));
            $this->browser->request('POST', '/admin/editor/images', [], [
                'image' => new UploadedFile($image, 'too-large.png', 'image/png', test: true),
            ], ['HTTP_X_CSRF_TOKEN' => $this->csrf, 'HTTP_ACCEPT' => 'application/json']);
            self::assertResponseStatusCodeSame(422);
            file_put_contents($image, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
            $this->browser->request('POST', '/admin/editor/images', [], [
                'image' => new UploadedFile($image, 'image.png', 'image/png', test: true),
            ], ['HTTP_X_CSRF_TOKEN' => 'invalid', 'HTTP_ACCEPT' => 'application/json']);
            self::assertResponseStatusCodeSame(403);
            $this->browser->restart();
            $this->browser->request('POST', '/admin/editor/images', [], [
                'image' => new UploadedFile($image, 'image.png', 'image/png', test: true),
            ]);
            self::assertResponseRedirects('http://localhost/login');
        } finally {
            unlink($image);
        }
    }

    public function testDocumentRejectsArbitraryColorCssAndExternalImageSources(): void
    {
        foreach ([
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Unsafe', 'marks' => [['type' => 'highlight', 'attrs' => ['tone' => 'url(javascript:bad)']]]]]],
            ['type' => 'image', 'attrs' => ['src' => 'https://external.example/image.png']],
            ['type' => 'image', 'attrs' => ['src' => '/media/images/../../secrets.png']],
        ] as $block) {
            $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
                'title' => 'Invalid', 'slug' => 'invalid', 'version' => 0,
                'document' => ['version' => 1, 'type' => 'doc', 'content' => [$block]],
            ]);
            self::assertResponseStatusCodeSame(422);
        }
    }

    public function testMergedCellsSurviveSavingReloadingPreviewAndPublication(): void
    {
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Converted heading', 'marks' => [['type' => 'bold']]]]],
            ['type' => 'table', 'content' => [
                ['type' => 'tableRow', 'content' => [
                    ['type' => 'tableCell', 'attrs' => ['colspan' => 2, 'rowspan' => 2, 'colwidth' => [240, 160]], 'content' => [
                        ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Merged content']]],
                    ]],
                ]],
                ['type' => 'tableRow', 'content' => []],
            ]],
        ]];
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Merged table', 'slug' => 'merged-table', 'version' => 0, 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseIsSuccessful();
        $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($page['document'], $saved['document']);
        self::assertSame(2, $saved['document']['content'][1]['content'][0]['content'][0]['attrs']['rowspan']);

        $this->browser->jsonRequest('POST', '/admin/editor/preview', ['title' => 'Merged table', 'document' => $document], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('td[colspan="2"][rowspan="2"]', 'Merged content');
        self::assertSelectorTextContains('h2 strong', 'Converted heading');
        self::assertSelectorExists('col[style="width: 240px"]');
        self::assertSelectorCount(2, '.rich-document tr');

        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/merged-table');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('td[colspan="2"][rowspan="2"]', 'Merged content');
        self::assertSelectorCount(2, '.rich-document tr');
    }

    public function testRichBlocksSavePreviewAndPublishWithTheirStructure(): void
    {
        $p = static fn (string $text): array => ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]];
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'callout', 'attrs' => ['tone' => 'warning', 'onclick' => 'alert(1)'], 'content' => [$p('Keep a backup <script>literal</script>')]],
            ['type' => 'taskList', 'content' => [
                ['type' => 'taskItem', 'attrs' => ['checked' => true], 'content' => [$p('Write the first draft')]],
                ['type' => 'taskItem', 'attrs' => ['checked' => false], 'content' => [$p('Review it')]],
            ]],
            ['type' => 'table', 'content' => [
                ['type' => 'tableRow', 'content' => [
                    ['type' => 'tableHeader', 'attrs' => ['colwidth' => [240]], 'content' => [$p('Feature')]],
                    ['type' => 'tableHeader', 'attrs' => ['colwidth' => [160]], 'content' => [$p('Status')]],
                ]],
                ['type' => 'tableRow', 'content' => [
                    ['type' => 'tableCell', 'content' => [$p('Editor')]],
                    ['type' => 'tableCell', 'attrs' => ['style' => 'background:url(javascript:bad)'], 'content' => [$p('Ready')]],
                ]],
            ]],
        ]];
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Rich blocks', 'slug' => 'rich-blocks', 'version' => 0, 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        self::assertSame(['tone' => 'warning'], $page['document']['content'][0]['attrs']);
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseIsSuccessful();
        $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($page['document'], $saved['document']);

        $this->browser->jsonRequest('POST', '/admin/editor/preview', ['title' => 'Rich blocks', 'document' => $document], ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        $this->assertRichBlocksRendered();
        $this->browser->request('GET', '/rich-blocks');
        self::assertResponseStatusCodeSame(404);

        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/rich-blocks');
        self::assertResponseIsSuccessful();
        $this->assertRichBlocksRendered();

        $document['content'][0]['attrs']['tone'] = 'success';
        $document['content'][1]['content'][1]['attrs']['checked'] = true;
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Rich blocks', 'slug' => 'rich-blocks', 'version' => $page['version'], 'document' => $document,
        ]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/rich-blocks');
        self::assertSelectorExists('.content-callout[data-tone="warning"]');
        self::assertSelectorCount(1, 'input[type="checkbox"][checked]');
        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        $this->browser->request('GET', '/rich-blocks');
        self::assertSelectorExists('.content-callout[data-tone="success"]');
        self::assertSelectorCount(2, 'input[type="checkbox"][checked]');
    }

    private function assertRichBlocksRendered(): void
    {
        self::assertSelectorTextContains('.content-callout[data-tone="warning"]', 'Keep a backup');
        self::assertSelectorNotExists('.rich-document script, .rich-document [onclick], .rich-document td[style]');
        self::assertSelectorExists('.rich-document table[style="width: 400px"]');
        self::assertSelectorExists('.rich-document col[style="width: 240px"]');
        self::assertSelectorCount(2, '.rich-document input[type="checkbox"][disabled]');
        self::assertSelectorCount(1, '.rich-document input[type="checkbox"][checked]');
        self::assertSelectorTextContains('.rich-document th', 'Feature');
        self::assertSelectorTextContains('.rich-document td', 'Editor');
        self::assertSelectorExists('.table-scroll[tabindex="0"] table');
    }

    public function testInvalidRichBlocksReturnValidationErrorsWithoutSaving(): void
    {
        foreach ([
            ['type' => 'callout', 'attrs' => ['tone' => 'javascript:bad'], 'content' => [['type' => 'paragraph']]],
            ['type' => 'taskList', 'content' => [['type' => 'taskItem', 'attrs' => ['checked' => 'true'], 'content' => [['type' => 'paragraph']]]]],
            ['type' => 'table', 'content' => [['type' => 'tableCell', 'content' => [['type' => 'paragraph']]]]],
        ] as $block) {
            $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
                'title' => 'Invalid', 'slug' => 'invalid', 'version' => 0,
                'document' => ['type' => 'doc', 'version' => 1, 'content' => [$block]],
            ]);
            self::assertResponseStatusCodeSame(422);
        }
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseStatusCodeSame(404);
    }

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
        self::assertResponseIsSuccessful();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->csrf = $config['csrf'];
        $this->id = $config['page']['id'];
    }

    private function document(string $text, bool $rich = false): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => $rich ? 'heading' : 'paragraph', ...($rich ? ['attrs' => ['level' => 2]] : []), 'content' => [
                ['type' => 'text', 'text' => $text, 'marks' => $rich ? [['type' => 'bold']] : []],
            ]],
        ]];
    }

    private function send(string $method, string $path, array $payload, ?string $token = null): array
    {
        $this->browser->jsonRequest($method, $path, $payload, ['HTTP_X_CSRF_TOKEN' => $token ?? $this->csrf]);

        return json_decode($this->browser->getResponse()->getContent(), true) ?? [];
    }

    private function save(int $version, string $title = 'Original', string $slug = 'original', string $text = 'Published text'): array
    {
        return $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => $title, 'slug' => $slug, 'document' => $this->document($text, true), 'version' => $version,
        ]);
    }

    public function testPublishingOffersAnExplicitHomepageSetupOnlyWhileTheSiteNeedsOne(): void
    {
        $page = $this->save(0, 'Welcome', 'welcome');
        self::assertResponseIsSuccessful();
        $url = '/admin/site/navigation?homepageCandidate='.$this->id.'#homepage';
        $published = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        self::assertSame($url, $published['homepageSetupUrl']);

        $site = self::getContainer()->get(SiteConfiguration::class);
        self::assertNull($site->get()->homepageId);
        $crawler = $this->browser->request('GET', '/admin/editor/pages/'.$this->id);
        self::assertResponseIsSuccessful();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($url, $config['homepageSetupUrl']);

        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $this->id, []);
        $page = $this->save($published['version'], 'Welcome back', 'welcome');
        self::assertResponseIsSuccessful();
        $published = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        self::assertArrayNotHasKey('homepageSetupUrl', $published);
    }

    public function testEditorCanPublishButDoesNotReceiveAnAdministrativeHomepageAction(): void
    {
        self::getContainer()->get(ManageUsers::class)->create('editor@example.test', 'test-password-123', 'editor');
        $this->browser->restart();
        $this->login('editor@example.test');
        $crawler = $this->browser->request('GET', '/admin/editor/new');
        self::assertResponseIsSuccessful();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->id = $config['page']['id'];
        $this->csrf = $config['csrf'];

        $page = $this->save(0);
        self::assertResponseIsSuccessful();
        $published = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        self::assertArrayNotHasKey('homepageSetupUrl', $published);
        self::assertNull(self::getContainer()->get(SiteConfiguration::class)->get()->homepageId);
    }

    public function testAutosavesStayPrivateUntilExplicitPublishAndUpdate(): void
    {
        $page = $this->save(0);
        self::assertResponseIsSuccessful();
        self::assertSame(1, $page['version']);
        $this->browser->request('GET', '/original');
        self::assertResponseStatusCodeSame(404);
        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $liveVersion = $page['version'];
        $site = static::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, null, [[
            'id' => bin2hex(random_bytes(16)), 'type' => 'page', 'target' => $this->id,
            'label' => 'Main page', 'children' => [],
        ]]);
        $this->browser->request('GET', '/original');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Original');
        self::assertSelectorTextContains('.rich-document h2 strong', 'Published text');
        $page = $this->save($liveVersion, 'Changed title', 'changed-url', 'Private changes');
        self::assertResponseIsSuccessful();
        self::assertTrue($page['hasUnpublishedChanges']);
        $this->browser->request('GET', '/original');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Original');
        self::assertSelectorTextContains('.rich-document', 'Published text');
        self::assertStringNotContainsString('Private changes', $this->browser->getResponse()->getContent());
        $this->browser->request('GET', '/changed-url');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/');
        self::assertSelectorExists('a[href="/original"]');
        self::assertSelectorNotExists('a[href="/changed-url"]');
        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/changed-url');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Changed title');
        $this->browser->request('GET', '/original');
        self::assertResponseRedirects('/changed-url', 301);
        $this->browser->followRedirect();
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Changed title');
    }

    public function testStaleSavesAndStalePublicationCannotOverwriteNewerDrafts(): void
    {
        $page = $this->save(0);
        $current = $this->save($page['version'], text: 'Newer work');
        self::assertResponseIsSuccessful();
        self::assertGreaterThan($page['version'], $current['version']);
        $this->save($page['version'], text: 'Stale work');
        self::assertResponseStatusCodeSame(409);
        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseStatusCodeSame(409);
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseIsSuccessful();
        self::assertStringContainsString('Newer work', $this->browser->getResponse()->getContent());
        self::assertStringNotContainsString('Stale work', $this->browser->getResponse()->getContent());
    }

    public function testCsrfAndAuthenticationProtectEveryEditorMutation(): void
    {
        $this->save(0);
        self::assertResponseIsSuccessful();
        $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Bad', 'slug' => 'bad', 'document' => $this->document('Bad'), 'version' => 1,
        ], 'invalid');
        self::assertResponseStatusCodeSame(403);
        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => 1], 'invalid');
        self::assertResponseStatusCodeSame(403);
        $this->send('POST', '/admin/editor/preview', ['title' => 'Bad', 'document' => $this->document('Bad')], 'invalid');
        self::assertResponseStatusCodeSame(403);
        $this->browser->jsonRequest('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Bad', 'slug' => 'bad', 'document' => $this->document('Bad'), 'version' => 1,
        ]);
        self::assertResponseStatusCodeSame(403, 'A missing token is refused, not answered with a sign-in redirect.');
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertSame('Original', json_decode($this->browser->getResponse()->getContent(), true)['title']);
        $this->browser->restart();
        foreach (['/admin/editor/new', '/admin/editor/pages/'.$this->id, '/admin/editor/api/pages/'.$this->id] as $path) {
            $this->browser->request('GET', $path);
            self::assertResponseRedirects('http://localhost/login');
        }
        $this->browser->jsonRequest('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => 'Bad', 'slug' => 'bad', 'document' => $this->document('Bad'), 'version' => 1,
        ]);
        self::assertResponseRedirects('http://localhost/login');
    }

    public function testPreviewEscapesTextAndDoesNotPersistOrExposeDrafts(): void
    {
        $payload = ['title' => '<script>title</script>', 'document' => $this->document('<script>alert(1)</script>', true)];
        $this->browser->jsonRequest('POST', '/admin/editor/preview', $payload, ['HTTP_X_CSRF_TOKEN' => $this->csrf]);
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.rich-document script');
        self::assertSelectorExists('body.public-layout');
        self::assertSelectorNotExists('.sidebar');
        self::assertStringContainsString('&lt;script&gt;', $this->browser->getResponse()->getContent());
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseStatusCodeSame(404);
        $payload['document']['content'][0]['content'][0]['marks'] = [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]];
        $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [...$payload, 'slug' => 'unsafe', 'version' => 0]);
        self::assertResponseStatusCodeSame(422);
    }

    public function testPublishedUrlsRemainReservedWhileDraftSlugChanges(): void
    {
        $page = $this->save(0);
        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        $this->save($page['version'], slug: 'new-url');
        self::assertResponseIsSuccessful();
        $this->id = bin2hex(random_bytes(16));
        $this->save(0, slug: 'original');
        self::assertResponseStatusCodeSame(422);
    }

    public function testPageDisplaySettingsPublishIndependentlyAndKeepTheInternalTitle(): void
    {
        $payload = [
            'title' => 'Homepage admin name', 'slug' => 'display-settings', 'version' => 0,
            'document' => $this->document('A body with its own design.'),
            'showTitle' => false, 'showDate' => false,
        ];
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, $payload);
        self::assertResponseIsSuccessful();
        self::assertFalse($page['showTitle']);
        self::assertFalse($page['showDate']);
        self::assertSame('Homepage admin name', $page['title']);
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseIsSuccessful();
        $loaded = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertFalse($loaded['showTitle']);
        self::assertFalse($loaded['showDate']);
        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/display-settings');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main h1, main .article-header');
        self::assertSelectorTextContains('title', 'Homepage admin name');
        self::assertSelectorTextContains('.rich-document', 'A body with its own design.');

        // A display-only change is a draft change; it cannot alter the current live snapshot.
        $payload['version'] = $page['version'];
        $payload['showDate'] = true;
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, $payload);
        self::assertResponseIsSuccessful();
        self::assertTrue($page['hasUnpublishedChanges']);
        $this->browser->request('GET', '/display-settings');
        self::assertSelectorNotExists('main .article-header');
        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        $this->browser->request('GET', '/display-settings');
        self::assertSelectorNotExists('main h1');
        self::assertSelectorExists('main .article-header time');

        $payload['version'] = $page['version'];
        $payload['showTitle'] = true;
        $payload['showDate'] = false;
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, $payload);
        $page = $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertFalse($page['hasUnpublishedChanges']);
        $this->browser->request('GET', '/display-settings');
        self::assertSelectorTextContains('main h1', 'Homepage admin name');
        self::assertSelectorNotExists('main .article-header time');

        $site = static::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $this->id, []);
        $payload['version'] = $page['version'];
        $payload['showTitle'] = false;
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, $payload);
        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main h1, main .article-header');
        self::assertSelectorTextContains('title', 'Homepage admin name');
        self::assertSelectorTextContains('.homepage-content .rich-document', 'A body with its own design.');
    }

    public function testPreviewRespectsDisplaySettingsAndRejectsInvalidBooleanPayloads(): void
    {
        $payload = [
            'title' => 'Kept in the browser tab', 'document' => $this->document('Preview content'),
            'showTitle' => false, 'showDate' => false,
        ];
        $this->send('POST', '/admin/editor/preview', $payload);
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main h1, main .article-header');
        self::assertSelectorTextContains('title', 'Kept in the browser tab');
        $payload['showDate'] = true;
        $this->send('POST', '/admin/editor/preview', $payload);
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main h1');
        self::assertSelectorExists('main .article-header time');
        $payload['showTitle'] = true;
        $payload['showDate'] = false;
        $this->send('POST', '/admin/editor/preview', $payload);
        self::assertSelectorTextContains('main h1', 'Kept in the browser tab');
        self::assertSelectorNotExists('main .article-header time');

        foreach (['showTitle', 'showDate'] as $field) {
            $invalid = [...$payload, 'slug' => 'invalid-display', 'version' => 0, $field => 'false'];
            $this->send('PUT', '/admin/editor/api/pages/'.$this->id, $invalid);
            self::assertResponseStatusCodeSame(422);
        }
        $this->browser->request('GET', '/admin/editor/api/pages/'.$this->id);
        self::assertResponseStatusCodeSame(404);
    }

    public function testEmptyDocumentsCanAutosaveButCannotPublish(): void
    {
        $page = $this->send('PUT', '/admin/editor/api/pages/'.$this->id, [
            'title' => '', 'slug' => '', 'document' => ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph']]],
            'version' => 0,
        ]);
        self::assertResponseIsSuccessful();
        self::assertSame('Untitled page', $page['title']);
        $this->send('POST', '/admin/editor/api/pages/'.$this->id.'/publish', ['version' => $page['version']]);
        self::assertResponseStatusCodeSame(422);
    }

    public function testRetiredFormsCannotCreateOrFlattenPageDrafts(): void
    {
        $saved = $this->save(0);
        foreach (['/admin/pages/new', '/admin/pages/'.$this->id.'/edit'] as $path) {
            $this->browser->request('POST', $path, ['page' => [
                'title' => 'Changed title', 'slug' => 'changed', 'content' => 'Published text', 'version' => $saved['version'],
            ]]);
            self::assertResponseStatusCodeSame(405);
        }
        $page = self::getContainer()->get(PageEditor::class)->get($this->id);
        self::assertSame($saved['version'], $page->version);
        self::assertSame($saved['document'], $page->document);
        self::assertSame('Original', $page->title);
    }

    #[Group('database')]
    public function testDraftsCannotClaimReservedOrAlreadyUsedSlugs(): void
    {
        $this->save(0);
        $this->id = bin2hex(random_bytes(16));
        foreach (['original', 'login', 'admin', 'logout'] as $slug) {
            $this->save(0, slug: $slug);
            self::assertResponseStatusCodeSame(422);
        }
        $other = $this->save(0, slug: 'other');
        $this->save($other['version'], slug: 'original');
        self::assertResponseStatusCodeSame(422);
        self::assertSame('other', self::getContainer()->get(PageEditor::class)->get($this->id)->slug);
    }

    #[Group('database')]
    public function testLegacyPlainTextPagesOpenInTheRichEditorWithoutLoss(): void
    {
        $page = new Page('Legacy', 'legacy', "Line one\n<script>literal</script>");
        static::getContainer()->get(PageRepository::class)->save($page);
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->getConnection()->update('content_pages', ['draft_document' => null], ['id' => $page->getId()]);
        $em->clear();
        $this->browser->request('GET', '/admin/editor/pages/'.$page->getId());
        self::assertResponseIsSuccessful();
        $saved = static::getContainer()->get(PageEditor::class)->get($page->getId());
        self::assertSame('Line one', $saved->document['content'][0]['content'][0]['text']);
        self::assertSame('<script>literal</script>', $saved->document['content'][1]['content'][0]['text']);
    }
}
