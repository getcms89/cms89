<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Contracts\PageSidebarChoices;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class PageSidebarChoicesTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
    }

    public static function themes(): iterable
    {
        yield 'Evergreen' => ['evergreen', 'mainSidebar', ['pageLayout' => 'reading', 'archiveLayout' => 'reading'], ['pageLayout' => 'sidebar', 'archiveLayout' => 'sidebar']];
        yield 'Mosaic' => ['mosaic', 'discoveryRail', ['showRail' => false], ['showRail' => true]];
    }

    #[DataProvider('themes')]
    public function testPublishedPageChoicesOverrideDefaultsAndReusableVariationsUpdateAllAssignedPages(string $theme, string $area, array $hidden, array $visible): void
    {
        $fixture = $this->content();
        $this->prepare($theme, $area, $hidden);
        $choice = $this->choice($theme, $area);
        $this->browser->request('GET', '/guide');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-theme-area="'.$area.'"]');
        $draft = $this->assign($fixture['page']->id, $choice, false);
        self::assertTrue($draft->hasUnpublishedChanges);
        $this->browser->request('GET', '/guide');
        self::assertSelectorNotExists('[data-theme-area="'.$area.'"]');

        self::getContainer()->get(PageEditor::class)->publish($draft->id, $draft->version);
        $this->assertSidebar('/guide', $area, 'Support links.');
        $this->browser->request('GET', '/other');
        self::assertSelectorNotExists('[data-theme-area="'.$area.'"]');
        $this->assign($fixture['other']->id, $choice);
        $this->assertSidebar('/other', $area, 'Support links.');
        $this->manager()->saveVariation($theme, str_repeat('b', 32), 'Support', $this->blocks('Updated support links.'), $this->manager()->state()->version);
        $this->assertSidebar('/guide', $area, 'Support links.');
        $this->assertSidebar('/other', $area, 'Support links.');
        $this->apply($theme);
        $this->assertSidebar('/guide', $area, 'Updated support links.');
        $this->assertSidebar('/other', $area, 'Updated support links.');

        $none = ['mode' => 'none', 'theme' => $theme, 'area' => $area];
        $draft = $this->assign($fixture['page']->id, $none, false);
        $this->assertSidebar('/guide', $area, 'Updated support links.');
        self::getContainer()->get(PageEditor::class)->publish($draft->id, $draft->version);
        $this->browser->request('GET', '/guide');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-theme-area="'.$area.'"]');
        self::assertSelectorTextContains('main', 'A public guide.');
        self::assertSelectorNotExists('main h1, main .article-header time');
        self::assertSelectorExists('meta[name="description"][content="Public guide description."]');
        if ('mosaic' === $theme) {
            self::assertSelectorExists('.mosaic-footer [data-theme-area="footerAbout"]');
        }
        $this->assertSidebar('/other', $area, 'Updated support links.');

        $this->apply($theme, $visible);
        $this->browser->request('GET', '/guide');
        self::assertSelectorNotExists('[data-theme-area="'.$area.'"]');
        $this->assign($fixture['page']->id, []);
        $this->assertSidebar('/guide', $area, 'Shared default.');
        $this->browser->request('GET', '/blog/a-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.post-comments', 'An approved reply.');
        self::assertSelectorTextContains('.page-content', 'The public article.');
        self::assertSelectorExists('meta[name="description"][content="Public story description."]');
        self::assertSelectorTextNotContains('body', 'PRIVATE');
    }

    public function testEditorApiKeepsSidebarDraftPrivateAndUsesTheChoiceInPreviewBeforePublishing(): void
    {
        $fixture = $this->content();
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->manager()->saveAreas('evergreen', ['mainSidebar' => $this->blocks('Shared default.')], 0);
        $this->apply('evergreen', ['pageLayout' => 'reading']);
        $this->manager()->saveVariation('evergreen', str_repeat('b', 32), 'Support', $this->blocks('Support links.'), $this->manager()->state()->version);
        $this->login();
        $config = $this->editorConfig($fixture['page']->id);
        self::assertTrue($config['sidebarOptions']['supported']);
        self::assertTrue($config['sidebarOptions']['allowNone']);
        self::assertSame([], $config['sidebarOptions']['variations']);
        $choice = $this->choice('evergreen', 'mainSidebar');
        $this->saveApi($config, $choice);
        self::assertResponseStatusCodeSame(422);
        self::assertSame([], self::getContainer()->get(PageEditor::class)->get($fixture['page']->id)->sidebar);
        $this->apply('evergreen');
        $config = $this->editorConfig($fixture['page']->id);
        self::assertSame(str_repeat('b', 32), $config['sidebarOptions']['variations'][0]['id']);
        self::assertSame('/admin/appearance/evergreen/sidebars', $config['sidebarOptions']['manageUrl']);
        $this->saveApi($config, $choice);
        self::assertResponseIsSuccessful();
        $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertEquals($choice, $saved['sidebar']);
        self::assertTrue($saved['hasUnpublishedChanges']);
        $this->browser->request('GET', '/guide');
        self::assertSelectorNotExists('[data-theme-area="mainSidebar"]');
        $this->browser->jsonRequest('POST', $config['previewUrl'], [
            'pageId' => $fixture['page']->id, 'title' => 'Draft preview', 'document' => $this->document('Unsaved preview body.'),
            'showTitle' => false, 'showDate' => false, 'sidebar' => $choice,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[data-theme-area="mainSidebar"]', 'Support links.');
        self::assertSelectorTextContains('main', 'Unsaved preview body.');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->jsonRequest('POST', $config['publishUrl'], ['version' => $saved['version']], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        $this->assertSidebar('/guide', 'mainSidebar', 'Support links.');

        $config = $this->editorConfig($fixture['page']->id);
        $none = ['mode' => 'none', 'theme' => 'evergreen', 'area' => 'mainSidebar'];
        $this->saveApi($config, $none);
        self::assertResponseIsSuccessful();
        $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        $this->assertSidebar('/guide', 'mainSidebar', 'Support links.');
        $this->browser->jsonRequest('POST', $config['publishUrl'], ['version' => $saved['version']], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/guide');
        self::assertSelectorNotExists('[data-theme-area="mainSidebar"]');
    }

    public function testUnavailableChoicesFallBackAfterThemeSwitchOrAppliedRemovalWithoutBlockingUnrelatedEdits(): void
    {
        $fixture = $this->content();
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->prepare('evergreen', 'mainSidebar', ['pageLayout' => 'sidebar']);
        $choice = $this->choice('evergreen', 'mainSidebar');
        $this->assign($fixture['page']->id, $choice);
        $this->manager()->saveAreas('mosaic', ['discoveryRail' => $this->blocks('Mosaic default.')], $this->manager()->state()->version);
        $this->apply('mosaic');
        $this->assertSidebar('/guide', 'discoveryRail', 'Mosaic default.');
        $this->login();
        $config = $this->editorConfig($fixture['page']->id);
        self::assertFalse($config['sidebarOptions']['available']);
        self::assertEquals($choice, $config['page']['sidebar']);
        $this->saveApi($config, $choice, 'Unrelated draft edit.');
        self::assertResponseIsSuccessful();
        self::assertEquals($choice, json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR)['sidebar']);
        $this->assertSidebar('/guide', 'discoveryRail', 'Mosaic default.');
        $this->apply('evergreen');
        $this->assertSidebar('/guide', 'mainSidebar', 'Support links.');
        $this->manager()->removeVariation('evergreen', str_repeat('b', 32), $this->manager()->state()->version);
        $this->assertSidebar('/guide', 'mainSidebar', 'Support links.');
        $this->apply('evergreen');
        $this->assertSidebar('/guide', 'mainSidebar', 'Shared default.');
        self::assertFalse(self::getContainer()->get(PageSidebarChoices::class)->options($choice)['available']);

        $this->apply('after-hours');
        $config = $this->editorConfig($fixture['other']->id);
        self::assertFalse($config['sidebarOptions']['supported']);
        self::assertNull($config['sidebarOptions']['manageUrl']);
        $this->saveApi($config, ['mode' => 'none', 'theme' => 'after-hours', 'area' => 'mainSidebar']);
        self::assertResponseStatusCodeSame(422);
        self::assertSame([], self::getContainer()->get(PageEditor::class)->get($fixture['other']->id)->sidebar);
    }

    public function testSidebarAssignmentsFollowAnOrdinaryOrBlogHomepageAndDoNotLeakToOtherArchives(): void
    {
        $fixture = $this->content();
        $this->prepare('evergreen', 'mainSidebar', ['pageLayout' => 'reading', 'archiveLayout' => 'reading']);
        $choice = $this->choice('evergreen', 'mainSidebar');
        $this->assign($fixture['page']->id, $choice);
        $this->homepage($fixture['page']->id);
        $this->assertSidebar('/', 'mainSidebar', 'Support links.');
        $this->assign($fixture['blog'], $choice);
        $this->homepage($fixture['blog']);
        $this->assertSidebar('/', 'mainSidebar', 'Support links.');
        self::assertSelectorTextContains('.blog-card', 'A public story');
        $this->browser->request('GET', '/blog');
        self::assertResponseRedirects('/');
        $this->browser->followRedirect();
        self::assertSelectorTextContains('[data-theme-area="mainSidebar"]', 'Support links.');
        $this->browser->request('GET', '/blog/search/results?q=public');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-theme-area="mainSidebar"]');
        self::assertSelectorTextContains('.blog-card', 'A public story');
        $this->assign($fixture['blog'], ['mode' => 'none', 'theme' => 'evergreen', 'area' => 'mainSidebar']);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-theme-area="mainSidebar"]');
        self::assertSelectorTextContains('.blog-card', 'A public story');
    }

    private function content(): array
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Guide', 'guide', $this->document('A public guide.'), showTitle: false, showDate: false, seo: ['description' => 'Public guide description.']);
        $page = $pages->publish($page->id, $page->version);
        $other = $pages->save(bin2hex(random_bytes(16)), 0, 'Other', 'other', $this->document('Another public page.'));
        $other = $pages->publish($other->id, $other->version);
        $blog = new Page('Our stories', 'blog', '', document: Document::fromArray([
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => []]]],
        ]), routeKey: 'blog.index');
        $blog->publish();
        self::getContainer()->get(PageRepository::class)->save($blog);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save(0, null, [['id' => str_repeat('c', 32), 'type' => 'page', 'target' => $page->id, 'label' => 'Guide', 'children' => []]]);
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A public story', 'a-story', $this->document('The public article.'), seo: ['description' => 'Public story description.']);
        $post = $posts->publish($post->id, $post->version);
        $comment = (self::getContainer()->get(SubmitComment::class))($post->id, str_repeat('d', 32), 'Reader', 'An approved reply.');
        (self::getContainer()->get(ModerateComment::class))($comment->id, $comment->version, 'approve');

        return ['page' => $page, 'other' => $other, 'blog' => $blog->getId()];
    }

    private function prepare(string $theme, string $area, array $settings): void
    {
        $manager = $this->manager();
        $manager->saveAreas($theme, [$area => $this->blocks('Shared default.')], $manager->state()->version);
        $manager->saveVariation($theme, str_repeat('b', 32), 'Support', $this->blocks('Support links.'), $manager->state()->version);
        $this->apply($theme, $settings);
    }

    private function choice(string $theme, string $area): array
    {
        return ['mode' => 'variation', 'theme' => $theme, 'area' => $area, 'variationId' => str_repeat('b', 32)];
    }

    private function assign(string $id, array $choice, bool $publish = true): EditorPage
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($id);
        $page = $pages->save($page->id, $page->version, $page->title, $page->slug, $page->document, $page->showTitle, $page->showDate, $page->seo, $choice);

        return $publish ? $pages->publish($page->id, $page->version) : $page;
    }

    private function assertSidebar(string $url, string $area, string $text): void
    {
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '[data-theme-area="'.$area.'"]');
        self::assertSelectorTextContains('[data-theme-area="'.$area.'"]', $text);
        self::assertSelectorNotExists('.theme-preview-error');
    }

    private function editorConfig(string $id): array
    {
        $crawler = $this->browser->request('GET', '/admin/editor/pages/'.$id);
        self::assertResponseIsSuccessful();

        return json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
    }

    private function saveApi(array $config, array $choice, ?string $text = null): void
    {
        $page = $config['page'];
        $this->browser->jsonRequest('PUT', $config['saveUrl'], [
            'title' => $page['title'], 'slug' => $page['slug'], 'document' => null === $text ? $page['document'] : $this->document($text),
            'version' => $page['version'], 'showTitle' => $page['showTitle'], 'showDate' => $page['showDate'], 'seo' => $page['seo'], 'sidebar' => $choice,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
    }

    private function manager(): ThemeManager
    {
        return self::getContainer()->get(ThemeManager::class);
    }

    private function apply(string $theme, array $settings = []): void
    {
        $manager = $this->manager();
        if ([] !== $settings) {
            $manager->saveSettings($theme, $settings, $manager->state()->version);
        }
        $manager->activate($theme, $manager->state()->version);
    }

    private function homepage(string $id): void
    {
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $id, $site->get()->items);
    }

    private function blocks(string $text): array
    {
        return [['id' => str_repeat('a', 32), 'type' => 'content.custom', 'settings' => ['title' => 'Helpful links', 'document' => $this->document($text)]]];
    }

    private function document(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }
}
