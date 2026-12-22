<?php

declare(strict_types=1);

namespace App\Tests\Admin;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;

final class EditorWorkflowTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        self::getContainer()->get(ManageUsers::class)->create('workflow-editor@example.test', 'test-password-123', 'editor');
        $this->login('workflow-editor@example.test');
    }

    public function testEditingAndRestoringFromAFilteredLibraryKeepsItsSearchAndPage(): void
    {
        self::getContainer()->get(PageRepository::class)->save(new Page('The journal', 'blog', 'News from the workshop.', routeKey: 'blog.index'));
        $posts = self::getContainer()->get(PostEditor::class);
        $document = ['type' => 'doc', 'version' => 1, 'content' => [['type' => 'paragraph']]];
        foreach (range(1, 26) as $number) {
            $post = $posts->save(bin2hex(random_bytes(16)), 0, "Dispatch $number", "dispatch-$number", $document);
            $posts->save($post->id, $post->version, "Dispatch $number revised", $post->slug, $document);
        }

        $library = '/admin/posts?q=Dispatch&status=draft&page=2';
        $crawler = $this->browser->request('GET', $library);
        self::assertSelectorCount(1, '[data-library-results] tbody tr');
        $editor = $this->config($this->browser->click($crawler->filter('[data-library-results] .page-title')->link()));
        self::assertSame($library, $editor['listUrl']);
        self::assertSelectorExists('.breadcrumbs a[href="'.$library.'"]');

        $this->browser->request('GET', $editor['historyUrl']);
        self::assertSelectorExists('.back-link[href="'.$editor['editUrl'].'"]');
        $this->browser->submitForm('Compare versions', method: 'GET');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.back-link[href="'.$editor['editUrl'].'"]');
        $this->browser->submitForm('Restore to draft');
        self::assertResponseRedirects($editor['editUrl'], 303);
        self::assertSame($library, $this->config($this->browser->followRedirect())['listUrl']);

        $libraryScreen = $this->browser->request('GET', $library);
        $blogPage = $this->config($this->browser->click($libraryScreen->selectLink('Edit blog page')->link()));
        self::assertSame($library, $blogPage['listUrl']);
        self::assertSame('Posts', $blogPage['listLabel']);
    }

    public function testEditorReturnsToOverviewDraftsAndRejectsUnrecognizedDestinations(): void
    {
        $overview = $this->browser->request('GET', '/admin?view=drafts');
        $config = $this->config($this->browser->click($overview->selectLink('New post')->link()));
        self::assertSame('Overview drafts', $config['listLabel']);
        self::assertSame('/admin?view=drafts#desk-activity-title', $config['listUrl']);

        $this->browser->request('GET', '/admin/editor/posts/new', ['back' => ['from' => 'https://example.test/']]);
        self::assertResponseStatusCodeSame(400);
    }

    public function testPlainTextPublishingReturnsToTheOverviewDrafts(): void
    {
        $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'Plain-text draft', 'plain-text-draft', [
            'type' => 'doc', 'version' => 1, 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A note from the workshop.']]]],
        ]);
        $this->browser->request('GET', '/admin/pages/'.$page->id.'/edit', ['back' => ['from' => 'drafts']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.back-link[href="/admin?view=drafts#desk-activity-title"]');
        $this->browser->submitForm('Publish saved page');
        self::assertResponseRedirects('/admin?view=drafts#desk-activity-title', 303);
        $this->browser->request('GET', '/plain-text-draft');
        self::assertResponseIsSuccessful();
    }

    public function testMediaUsageEditorReturnsToTheSelectedFileAndItsFilteredResults(): void
    {
        $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'Workshop', 'workshop', [
            'type' => 'doc', 'version' => 1, 'content' => [['type' => 'paragraph']],
        ]);
        $asset = str_repeat('a', 64).'.webp';
        $folder = str_repeat('b', 32);
        $back = ['from' => 'media', 'q' => 'Field study', 'asset' => $asset, 'folderId' => $folder, 'kind' => 'image', 'usage' => 'live', 'sort' => 'oldest', 'mediaStatus' => 'archived', 'offset' => 24];
        $route = '/admin/editor/pages/'.$page->id;
        $editor = $this->config($this->browser->request('GET', $route, ['back' => $back]));
        $library = '/admin/media?asset='.$asset.'&q=Field%20study&folderId='.$folder.'&kind=image&usage=live&sort=oldest&status=archived&offset=24';
        self::assertSame('Media', $editor['listLabel']);
        self::assertSame($library, $editor['listUrl']);
        self::assertSelectorExists('.breadcrumbs a[href="'.$library.'"]');
        $media = $this->browser->request('GET', $editor['listUrl']);
        self::assertResponseIsSuccessful();
        $configuration = json_decode($media->filter('[data-media-config]')->attr('data-media-config'), true, flags: \JSON_THROW_ON_ERROR);
        self::assertNull($configuration['siteSettingsUrl']);
        self::assertNull($configuration['themeAreasUrl']);
        $this->browser->request('GET', $editor['historyUrl']);
        self::assertSelectorExists('.back-link[href="'.$editor['editUrl'].'"]');
        $this->browser->request('GET', $route, ['back' => ['from' => 'media', 'asset' => 'not-an-asset']]);
        self::assertResponseStatusCodeSame(400);
    }

    private function config(Crawler $crawler): array
    {
        self::assertResponseIsSuccessful();

        return json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: \JSON_THROW_ON_ERROR);
    }
}
