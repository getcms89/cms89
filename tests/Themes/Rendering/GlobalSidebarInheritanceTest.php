<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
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

final class GlobalSidebarInheritanceTest extends WebTestCase
{
    use LogsIn;

    private const SUPPORT = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
    private const MARKETING = 'cccccccccccccccccccccccccccccccc';
    private const EXTRA = 'dddddddddddddddddddddddddddddddd';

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
        yield 'Evergreen' => ['evergreen', 'mainSidebar', ['pageLayout' => 'reading', 'postLayout' => 'reading', 'archiveLayout' => 'reading']];
        yield 'Mosaic' => ['mosaic', 'discoveryRail', ['showRail' => false]];
    }

    #[DataProvider('themes')]
    public function testPublishingSharedRulesUpdatesExistingContentWithoutRepublishingItsDrafts(string $theme, string $area, array $hidden): void
    {
        $fixture = $this->content();
        $this->prepare($theme, $area, $hidden);
        $this->assign($fixture['exception']->id, ['mode' => 'none', 'theme' => $theme, 'area' => $area]);
        $page = self::getContainer()->get(PageEditor::class)->get($fixture['page']->id);
        $page = self::getContainer()->get(PageEditor::class)->save($page->id, $page->version, $page->title, $page->slug, $this->document('PRIVATE page draft.'));
        $post = self::getContainer()->get(PostEditor::class)->get($fixture['post']->id);
        $post = self::getContainer()->get(PostEditor::class)->save($post->id, $post->version, $post->title, $post->slug, $this->document('PRIVATE post draft.'), taxonomyIds: $post->taxonomyIds);

        $rules = ['page' => self::SUPPORT, 'post' => self::MARKETING, 'archive' => 'area', 'home' => 'theme'];
        $this->rules($theme, $rules);
        foreach (['/guide', '/other', '/blog/a-story', '/blog'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorNotExists('[data-theme-area="'.$area.'"]');
        }

        $this->publish($theme);
        $this->assertSidebar('/guide', $area, 'Support links.');
        self::assertSelectorTextContains('main', 'A public guide.');
        self::assertSelectorTextNotContains('body', 'PRIVATE');
        $this->assertSidebar('/other', $area, 'Support links.');
        $this->assertSidebar('/blog/a-story', $area, 'Marketing links.');
        self::assertSelectorTextContains('main', 'The public article.');
        self::assertSelectorTextNotContains('body', 'PRIVATE');
        $this->assertSidebar('/blog', $area, 'Shared default.');
        self::assertSelectorTextContains('.blog-card', 'A public story');
        self::assertSelectorTextNotContains('[data-theme-area="'.$area.'"]', 'Marketing links.');
        $this->browser->request('GET', '/landing');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-theme-area="'.$area.'"]');

        $this->manager()->saveVariation($theme, self::SUPPORT, 'Support', $this->blocks('Updated support links.'), $this->manager()->state()->version);
        $this->assertSidebar('/guide', $area, 'Support links.');
        $this->publish($theme);
        $this->assertSidebar('/guide', $area, 'Updated support links.');
        $this->assertSidebar('/other', $area, 'Updated support links.');
        $this->browser->request('GET', '/landing');
        self::assertSelectorNotExists('[data-theme-area="'.$area.'"]');
        $savedPage = self::getContainer()->get(PageEditor::class)->get($page->id);
        $savedPost = self::getContainer()->get(PostEditor::class)->get($post->id);
        self::assertSame($page->version, $savedPage->version);
        self::assertSame($post->version, $savedPost->version);
        self::assertTrue($savedPage->hasUnpublishedChanges);
        self::assertTrue($savedPost->hasUnpublishedChanges);
        self::assertSame($fixture['other']->version, self::getContainer()->get(PageEditor::class)->get($fixture['other']->id)->version);
    }

    public static function classicThemes(): iterable
    {
        yield 'Evergreen' => ['evergreen'];
    }

    #[DataProvider('classicThemes')]
    public function testNoSidebarRuleRemovesPostDetailsColumnAndKeepsMetadataAndTopicsInTheArticle(string $theme): void
    {
        $this->content();
        $this->prepare($theme, 'mainSidebar', ['postLayout' => 'sidebar', 'showTopics' => true]);
        $this->browser->request('GET', '/blog/a-story');
        self::assertSelectorExists('.theme-post-sidebar');
        self::assertSelectorExists('.theme-post-sidebar time');
        $this->rules($theme, ['post' => 'none']);
        $this->publish($theme);
        $this->browser->request('GET', '/blog/a-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('article.theme-post[data-post-layout="reading"]');
        self::assertSelectorNotExists('.theme-post-sidebar, .theme-post-actions');
        self::assertSelectorNotExists('[data-theme-area="mainSidebar"]');
        self::assertSelectorTextContains('.post-main .page-content', 'The public article.');
        self::assertSelectorExists('.theme-post > .article-header time');
        self::assertSelectorTextContains('.post-main .post-topic-group[data-topic-type="category"]', 'Guides');
        self::assertSelectorTextContains('.post-main .post-topic-group[data-topic-type="tag"]', 'Symfony');
    }

    public static function homepageKinds(): iterable
    {
        yield 'ordinary page' => ['page', 'Support links.'];
        yield 'blog page' => ['blog', 'Shared default.'];
    }

    #[DataProvider('homepageKinds')]
    public function testHomepageCanInheritItsContentKindOrUseItsOwnRule(string $kind, string $inherited): void
    {
        $fixture = $this->content();
        $this->prepare('evergreen', 'mainSidebar', ['pageLayout' => 'reading', 'archiveLayout' => 'reading']);
        $rules = ['page' => self::SUPPORT, 'post' => self::MARKETING, 'archive' => 'area', 'home' => 'theme'];
        $this->rules('evergreen', $rules);
        $this->publish('evergreen');
        $id = 'blog' === $kind ? $fixture['blog'] : $fixture['page']->id;
        $this->homepage($id);
        $this->assertSidebar('/', 'mainSidebar', $inherited);

        $this->rules('evergreen', [...$rules, 'home' => self::MARKETING]);
        $this->publish('evergreen');
        $this->assertSidebar('/', 'mainSidebar', 'Marketing links.');
        if ('blog' === $kind) {
            self::assertSelectorTextContains('.blog-card', 'A public story');
        }
        $this->assertSidebar('/other', 'mainSidebar', 'Support links.');
        $this->assertSidebar('/blog/search/results?q=public', 'mainSidebar', 'Shared default.');
        $this->assign($id, ['mode' => 'none', 'theme' => 'evergreen', 'area' => 'mainSidebar']);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-theme-area="mainSidebar"]');
    }

    public function testDeletedPageExceptionFallsBackToTheSharedNamedDefaultWithoutRewritingThePage(): void
    {
        $fixture = $this->content();
        $this->prepare('evergreen', 'mainSidebar', ['pageLayout' => 'reading']);
        $this->rules('evergreen', ['page' => self::SUPPORT]);
        $this->manager()->saveVariation('evergreen', self::EXTRA, 'Old campaign', $this->blocks('Old campaign links.'), $this->manager()->state()->version);
        $this->publish('evergreen');
        $choice = ['mode' => 'variation', 'theme' => 'evergreen', 'area' => 'mainSidebar', 'variationId' => self::EXTRA];
        $page = $this->assign($fixture['page']->id, $choice);
        $this->assertSidebar('/guide', 'mainSidebar', 'Old campaign links.');
        $this->manager()->removeVariation('evergreen', self::EXTRA, $this->manager()->state()->version);
        $this->assertSidebar('/guide', 'mainSidebar', 'Old campaign links.');
        $this->publish('evergreen');
        $this->assertSidebar('/guide', 'mainSidebar', 'Support links.');
        $options = self::getContainer()->get(PageSidebarChoices::class)->options($choice);
        self::assertFalse($options['available']);
        self::assertSame('Support', $options['inheritedLabel']);
        $stored = self::getContainer()->get(PageEditor::class)->get($page->id);
        self::assertSame($choice, $stored->sidebar);
        self::assertSame($page->version, $stored->version);
    }

    public function testAdministratorsCanPreviewAnUnassignedDraftSidebarWithoutPublishingOrLeakingIt(): void
    {
        $this->content();
        $this->prepare('evergreen', 'mainSidebar', ['pageLayout' => 'reading']);
        $this->rules('evergreen', ['page' => self::SUPPORT]);
        $this->publish('evergreen');
        $this->manager()->saveVariation('evergreen', self::EXTRA, 'Unassigned campaign', $this->blocks('PRIVATE unassigned campaign.'), $this->manager()->state()->version);
        $before = $this->manager()->state();
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $this->assertSidebar('/guide?theme_preview=evergreen&sidebar_preview='.self::EXTRA, 'mainSidebar', 'PRIVATE unassigned campaign.');
        self::assertSelectorExists('[data-theme-preview="evergreen"]');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->assertSidebar('/guide?sidebar_preview='.self::EXTRA, 'mainSidebar', 'Support links.');
        self::assertSelectorTextNotContains('body', 'PRIVATE');
        self::assertEquals($before, $this->manager()->state());

        $this->browser->getCookieJar()->clear();
        $this->assertSidebar('/guide?theme_preview=evergreen&sidebar_preview='.self::EXTRA, 'mainSidebar', 'Support links.');
        self::assertSelectorNotExists('[data-theme-preview]');
        self::assertSelectorTextNotContains('body', 'PRIVATE');
    }

    public function testMosaicRegionsHaveIndependentDefaultsExceptionsAndEmptyColumnCollapse(): void
    {
        $fixture = $this->content();
        $this->prepare('mosaic', 'discoveryRail', ['showRail' => false]);
        $this->manager()->saveVariation('mosaic', self::EXTRA, 'Topics', $this->blocks('Left shared links.'), $this->manager()->state()->version, 'navigationRail');
        $rules = ['page' => ['discoveryRail' => self::SUPPORT, 'navigationRail' => self::EXTRA]];
        $this->rules('mosaic', $rules);
        $this->publish('mosaic');
        $this->assertSidebar('/guide', 'discoveryRail', 'Support links.');
        self::assertSelectorTextContains('[data-theme-area="navigationRail"]', 'Left shared links.');
        self::assertSelectorExists('[data-mosaic-layout="both"]');
        $choice = ['areas' => [
            'discoveryRail' => ['mode' => 'variation', 'theme' => 'mosaic', 'area' => 'discoveryRail', 'variationId' => self::MARKETING],
            'navigationRail' => ['mode' => 'none', 'theme' => 'mosaic', 'area' => 'navigationRail'],
        ]];
        $this->assign($fixture['page']->id, $choice);
        $this->assertSidebar('/guide', 'discoveryRail', 'Marketing links.');
        self::assertSelectorNotExists('[data-theme-area="navigationRail"]');
        self::assertSelectorExists('[data-mosaic-layout="discovery"]');
        $this->assertSidebar('/other', 'navigationRail', 'Left shared links.');
        self::assertSelectorTextContains('[data-theme-area="discoveryRail"]', 'Support links.');

        $this->assign($fixture['page']->id, ['areas' => ['navigationRail' => $choice['areas']['navigationRail']]]);
        $this->assertSidebar('/guide', 'discoveryRail', 'Support links.');
        self::assertSelectorNotExists('[data-theme-area="navigationRail"]');
        $this->rules('mosaic', ['page' => ['discoveryRail' => 'none', 'navigationRail' => self::EXTRA]]);
        $this->publish('mosaic');
        $this->assertSidebar('/other', 'navigationRail', 'Left shared links.');
        self::assertSelectorNotExists('[data-theme-area="discoveryRail"]');
        self::assertSelectorExists('[data-mosaic-layout="navigation"]');
        $this->rules('mosaic', ['page' => ['discoveryRail' => 'none', 'navigationRail' => 'none']]);
        $this->publish('mosaic');
        $this->browser->request('GET', '/other');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.mosaic-main > aside');
        self::assertSelectorExists('[data-mosaic-layout="full"]');
        self::assertSelectorExists('[data-theme-area="footerAbout"]');
        self::assertSelectorTextContains('main', 'Another public page.');
    }

    public function testMosaicPrivatePreviewChangesOnlyItsRequestedRegion(): void
    {
        $this->content();
        $this->prepare('mosaic', 'discoveryRail', ['showRail' => false]);
        $this->rules('mosaic', ['page' => ['discoveryRail' => self::SUPPORT, 'navigationRail' => 'none']]);
        $this->publish('mosaic');
        $this->manager()->saveVariation('mosaic', self::EXTRA, 'Private left', $this->blocks('PRIVATE left arrangement.'), $this->manager()->state()->version, 'navigationRail');
        $before = $this->manager()->state();
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $this->assertSidebar('/guide?theme_preview=mosaic&sidebar_preview='.self::EXTRA.'&sidebar_area=navigationRail', 'navigationRail', 'PRIVATE left arrangement.');
        self::assertSelectorTextContains('[data-theme-area="discoveryRail"]', 'Support links.');
        $this->assertSidebar('/guide?theme_preview=mosaic&sidebar_preview='.self::EXTRA.'&sidebar_area=discoveryRail', 'discoveryRail', 'Support links.');
        self::assertSelectorNotExists('[data-theme-area="navigationRail"]');
        self::assertSelectorTextNotContains('body', 'PRIVATE');
        $this->assertSidebar('/guide?theme_preview=mosaic&sidebar_preview=area&sidebar_area[]=navigationRail', 'discoveryRail', 'Support links.');
        self::assertSelectorNotExists('[data-theme-area="navigationRail"]');
        self::assertEquals($before, $this->manager()->state());
        $this->browser->getCookieJar()->clear();
        $this->assertSidebar('/guide?theme_preview=mosaic&sidebar_preview='.self::EXTRA.'&sidebar_area=navigationRail', 'discoveryRail', 'Support links.');
        self::assertSelectorNotExists('[data-theme-area="navigationRail"]');
        self::assertSelectorTextNotContains('body', 'PRIVATE');
    }

    public function testEditingOneRegionKeepsAnUnchangedUnavailableOverrideInAnotherRegion(): void
    {
        $fixture = $this->content();
        $this->prepare('mosaic', 'discoveryRail', ['showRail' => false]);
        $this->manager()->saveVariation('mosaic', self::EXTRA, 'Left topics', $this->blocks('Left shared links.'), $this->manager()->state()->version, 'navigationRail');
        $this->rules('mosaic', ['page' => ['discoveryRail' => self::SUPPORT, 'navigationRail' => 'none']]);
        $this->publish('mosaic');
        $right = ['mode' => 'variation', 'theme' => 'mosaic', 'area' => 'discoveryRail', 'variationId' => self::MARKETING];
        $left = ['mode' => 'none', 'theme' => 'mosaic', 'area' => 'navigationRail'];
        $this->assign($fixture['page']->id, ['areas' => ['discoveryRail' => $right, 'navigationRail' => $left]]);
        $this->manager()->removeVariation('mosaic', self::MARKETING, $this->manager()->state()->version);
        $this->publish('mosaic');
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/editor/pages/'.$fixture['page']->id);
        self::assertResponseIsSuccessful();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertCount(2, $config['sidebarOptions']['regions']);
        self::assertFalse($config['sidebarOptions']['regions'][0]['available']);
        self::assertTrue($config['sidebarOptions']['regions'][1]['available']);
        self::assertSame([self::EXTRA], array_column($config['sidebarOptions']['regions'][1]['variations'], 'id'));
        $left = ['mode' => 'variation', 'theme' => 'mosaic', 'area' => 'navigationRail', 'variationId' => self::EXTRA];
        $choice = ['areas' => ['discoveryRail' => $right, 'navigationRail' => $left]];
        $page = $config['page'];
        $this->browser->jsonRequest('PUT', $config['saveUrl'], [
            'version' => $page['version'], 'title' => 'PRIVATE safe edit', 'slug' => $page['slug'], 'document' => $page['document'],
            'showTitle' => $page['showTitle'], 'showDate' => $page['showDate'], 'sidebar' => $choice,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        $saved = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame($choice, $saved['sidebar']);
        $this->browser->jsonRequest('POST', $config['previewUrl'], [
            'pageId' => $page['id'], 'title' => $saved['title'], 'document' => $page['document'],
            'sidebar' => $choice,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[data-theme-area="navigationRail"]', 'Left shared links.');
        self::assertSelectorTextContains('[data-theme-area="discoveryRail"]', 'Support links.');
        $this->assertSidebar('/guide', 'discoveryRail', 'Support links.');
        self::assertSelectorNotExists('[data-theme-area="navigationRail"]');
        self::assertSelectorTextNotContains('body', 'PRIVATE');
        $wrong = ['areas' => ['discoveryRail' => [...$right, 'variationId' => self::EXTRA], 'navigationRail' => $left]];
        $this->browser->jsonRequest('PUT', $config['saveUrl'], [
            'version' => $saved['version'], 'title' => 'Rejected edit', 'slug' => $page['slug'], 'document' => $page['document'],
            'sidebar' => $wrong,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('PRIVATE safe edit', self::getContainer()->get(PageEditor::class)->get($page['id'])->title);
    }

    private function content(): array
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Guide', 'guide', $this->document('A public guide.'));
        $page = $pages->publish($page->id, $page->version);
        $other = $pages->save(bin2hex(random_bytes(16)), 0, 'Other', 'other', $this->document('Another public page.'));
        $other = $pages->publish($other->id, $other->version);
        $exception = $pages->save(bin2hex(random_bytes(16)), 0, 'Landing', 'landing', $this->document('A public landing page.'));
        $exception = $pages->publish($exception->id, $exception->version);
        $blog = new Page('Our stories', 'blog', '', document: Document::fromArray([
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => []]]],
        ]), routeKey: 'blog.index');
        $blog->publish();
        self::getContainer()->get(PageRepository::class)->save($blog);
        self::getContainer()->get(SiteConfiguration::class)->save(0, null, [
            ['id' => str_repeat('e', 32), 'type' => 'page', 'target' => $page->id, 'label' => 'Guide', 'children' => []],
        ]);
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $category = $terms->save(null, 'category', 'Guides', 'guides');
        $tag = $terms->save(null, 'tag', 'Symfony', 'symfony');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A public story', 'a-story', $this->document('The public article.'), taxonomyIds: [$category->id, $tag->id]);
        $post = $posts->publish($post->id, $post->version);

        return ['page' => $page, 'other' => $other, 'exception' => $exception, 'blog' => $blog->getId(), 'post' => $post];
    }

    private function prepare(string $theme, string $area, array $settings): void
    {
        $manager = $this->manager();
        $manager->saveAreas($theme, [$area => $this->blocks('Shared default.')], $manager->state()->version);
        $manager->saveVariation($theme, self::SUPPORT, 'Support', $this->blocks('Support links.'), $manager->state()->version);
        $manager->saveVariation($theme, self::MARKETING, 'Marketing', $this->blocks('Marketing links.'), $manager->state()->version);
        $manager->saveSettings($theme, $settings, $manager->state()->version);
        $manager->activate($theme, $manager->state()->version);
    }

    private function rules(string $theme, array $rules): void
    {
        $manager = $this->manager();
        $manager->saveSidebarAssignments($theme, $rules, $manager->state()->version);
    }

    private function publish(string $theme): void
    {
        $manager = $this->manager();
        $manager->publishSidebars($theme, $manager->state()->version);
    }

    private function assign(string $id, array $choice): EditorPage
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->get($id);
        $page = $pages->save($page->id, $page->version, $page->title, $page->slug, $page->document, $page->showTitle, $page->showDate, $page->seo, $choice);

        return $pages->publish($page->id, $page->version);
    }

    private function assertSidebar(string $url, string $area, string $text): void
    {
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '[data-theme-area="'.$area.'"]');
        self::assertSelectorTextContains('[data-theme-area="'.$area.'"]', $text);
        self::assertSelectorNotExists('.theme-preview-error');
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

    private function manager(): ThemeManager
    {
        return self::getContainer()->get(ThemeManager::class);
    }
}
