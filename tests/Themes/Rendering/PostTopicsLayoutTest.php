<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\ModerateComment;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Symfony\Component\Filesystem\Filesystem;

final class PostTopicsLayoutTest extends WebTestCase
{
    use CreatesDocuments;

    private KernelBrowser $browser;
    private array $archives = [];
    private array $installedThemes = [];

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
    }

    protected function tearDown(): void
    {
        foreach ($this->installedThemes as $id) {
            if (!preg_match('/^test-topics-[a-f0-9]{12}$/D', $id)) {
                throw new \LogicException('Unexpected theme fixture.');
            }
            (new Filesystem())->remove(self::getContainer()->getParameter('kernel.project_dir').'/var/themes_test/'.$id);
        }
        foreach ($this->archives as $archive) {
            if (is_file($archive)) {
                unlink($archive);
            }
        }
        parent::tearDown();
    }

    public function testThemeOwnedReadingLayoutLabelsPublishedTopicsAndKeepsDraftsPrivate(): void
    {
        $fixture = $this->post();
        $post = $fixture['post'];
        $draftOnly = self::getContainer()->get(ManageTaxonomy::class)->save(null, 'tag', 'PRIVATE draft topic', 'private-draft-topic');
        $editor = self::getContainer()->get(PostEditor::class);
        $draft = $editor->save($post->id, $post->version, 'PRIVATE working title', $post->slug, $this->document('PRIVATE draft body.'), taxonomyIds: [$draftOnly->id]);

        $crawler = $this->browser->request('GET', '/blog/layout-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('article.theme-post[data-post-layout="reading"]');
        self::assertSelectorNotExists('.theme-post-sidebar');
        $this->assertBothTopics();
        self::assertSame(1, $crawler->filter('.post-topic-group[data-topic-type="tag"]')->count());
        self::assertSelectorNotExists('.post-topics kids');
        self::assertSelectorTextContains('.post-comments', 'A published response.');
        self::assertSelectorExists('meta[name="description"][content="A public description."]');
        self::assertSelectorTextNotContains('main', 'PRIVATE');
        $html = $this->browser->getResponse()->getContent();
        self::assertLessThan(strpos($html, 'class="post-topics"'), strpos($html, 'Article body remains readable.'));
        self::assertEquals($draft, self::getContainer()->get(PostEditor::class)->get($post->id));
    }

    public function testPostLayoutsFollowTheSelectedContentWidth(): void
    {
        $this->post();
        foreach (['comfortable', 'wide'] as $width) {
            foreach (['reading', 'sidebar'] as $layout) {
                $this->apply(['width' => $width, 'postLayout' => $layout], 'evergreen');
                $this->browser->request('GET', '/blog/layout-story');
                self::assertResponseIsSuccessful();
                self::assertSelectorExists('article.theme-post[data-post-layout="'.$layout.'"]');
                self::assertStringContainsString('--theme-content-width:'.('wide' === $width ? '1100px' : '800px'), $this->browser->getResponse()->getContent());
                self::assertSelectorTextContains('.post-main .page-content', 'Article body remains readable.');
                self::assertSelectorTextContains('.post-comments', 'A published response.');
            }
        }
    }

    public function testWholeSidebarIncludesPublicationTopicsAndActionsWithoutChangingContent(): void
    {
        $fixture = $this->post();
        $this->apply(['postLayout' => 'sidebar'], 'evergreen');
        $this->browser->request('GET', '/blog/layout-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('article.theme-post.has-sidebar[data-post-layout="sidebar"]');
        self::assertSelectorExists('.theme-post-grid > .post-main');
        self::assertSelectorExists('.theme-post-grid > aside.theme-post-sidebar');
        self::assertSelectorTextContains('.post-main .page-content', 'Article body remains readable.');
        self::assertSelectorExists('.theme-post-sidebar time');
        $this->assertBothTopics('.theme-post-sidebar ');
        self::assertSelectorExists('.theme-post-sidebar .theme-post-actions a[href="/blog"]');
        self::assertSelectorExists('.theme-post-sidebar .theme-post-actions a[href="#comments"]');
        self::assertSelectorNotExists('.theme-post-sidebar .post-comments');
        self::assertSelectorNotExists('.theme-post-grid .post-comments');
        self::assertSelectorCount(1, '#comments');
        self::assertSelectorTextContains('.post-comments', 'A published response.');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/blog/layout-story"]');
        self::assertSame($fixture['post']->version, self::getContainer()->get(PostEditor::class)->get($fixture['post']->id)->version);
    }

    public function testSidebarRemainsUsefulWithoutTopicsAndCanHideTopicsAsAThemeOption(): void
    {
        $fixture = $this->post(false, false);
        $this->apply(['postLayout' => 'sidebar'], 'evergreen');
        $this->browser->request('GET', '/blog/layout-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.theme-post-sidebar time');
        self::assertSelectorExists('.theme-post-sidebar .theme-post-actions a[href="/blog"]');
        self::assertSelectorExists('.theme-post-sidebar .theme-post-actions a[href="#comments"]');
        self::assertSelectorNotExists('.post-topics');
        self::assertSelectorNotExists('.post-topic-group');

        $editor = self::getContainer()->get(PostEditor::class);
        $saved = $editor->save($fixture['post']->id, $fixture['post']->version, 'A layout story', 'layout-story', $this->document('Article body remains readable.'), taxonomyIds: [$fixture['category']->id, $fixture['tag']->id]);
        $editor->publish($saved->id, $saved->version);
        $this->apply(['postLayout' => 'sidebar', 'showTopics' => false], 'evergreen');
        $this->browser->request('GET', '/blog/layout-story');
        self::assertSelectorExists('.theme-post-sidebar');
        self::assertSelectorNotExists('.post-topics');
        self::assertSelectorExists('.theme-post-sidebar .theme-post-actions');
        self::assertSelectorTextContains('.page-content', 'Article body remains readable.');
        self::assertSelectorTextContains('.post-comments', 'A published response.');
    }

    public function testPublicationTitleAndDateFlagsWorkInReadingAndSidebarLayouts(): void
    {
        $fixture = $this->post();
        $editor = self::getContainer()->get(PostEditor::class);
        $saved = $editor->save($fixture['post']->id, $fixture['post']->version, 'Hidden publication title', 'layout-story', $this->document('Article body remains readable.'), showTitle: false, showDate: false, taxonomyIds: [$fixture['category']->id, $fixture['tag']->id]);
        $editor->publish($saved->id, $saved->version);
        foreach ([[], ['postLayout' => 'sidebar']] as $settings) {
            $this->apply($settings, 'evergreen');
            $crawler = $this->browser->request('GET', '/blog/layout-story');
            self::assertResponseIsSuccessful();
            self::assertSelectorNotExists('.theme-post h1');
            self::assertSelectorCount(1, '.post-comments time');
            self::assertSame($crawler->filter('.post-comments time')->count(), $crawler->filter('.theme-post time')->count());
            self::assertSelectorTextContains('.page-content', 'Article body remains readable.');
            $this->assertBothTopics();
        }
    }

    public function testOnlyAuthorSupportedLayoutChoicesAppearAndSavedLayoutRequiresApply(): void
    {
        $this->post();
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $this->browser->request('GET', '/admin/appearance/evergreen/design');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[name="theme_design[postLayout]"]');
        $this->browser->request('GET', '/admin/appearance/mosaic/design');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[name="theme_design[postLayout]"]');
        self::assertSelectorNotExists('[name="theme_design[postTopicsPosition]"]');
        $crawler = $this->browser->request('GET', '/admin/appearance/evergreen/design');
        self::assertResponseIsSuccessful();
        self::assertSame(['reading', 'sidebar'], $crawler->filter('[name="theme_design[postLayout]"] option')->each(static fn (Crawler $node): string => $node->attr('value')));
        self::assertSelectorExists('[name="theme_design[showTopics]"]');
        self::assertSelectorNotExists('[name="theme_design[postTopicsPosition]"]');
        self::assertSelectorNotExists('[name="theme_design[sidebarPosition]"]');

        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate('evergreen', $manager->state()->version);
        $manager->saveSettings('evergreen', ['postLayout' => 'sidebar'], $manager->state()->version);
        $this->browser->request('GET', '/blog/layout-story');
        self::assertSelectorExists('article[data-post-layout="reading"]');
        $this->browser->request('GET', '/blog/layout-story?theme_preview=evergreen');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('article[data-post-layout="sidebar"]');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/blog/layout-story');
        self::assertSelectorExists('article[data-post-layout="reading"]');
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate('evergreen', $manager->state()->version);
        $this->browser->request('GET', '/blog/layout-story');
        self::assertSelectorExists('article[data-post-layout="sidebar"]');
    }

    public function testLegacyTagPositionDoesNotRearrangeTheThemeOrRewriteStoredPreferences(): void
    {
        $this->post();
        $settings = new \Cms89\Cms\Themes\Domain\ThemeSettings();
        $legacy = [
            'accent' => '#438f75', 'background' => '#faf9f6', 'text' => '#203c35',
            'muted' => '#69756e', 'font' => 'serif', 'width' => 'comfortable',
            'radius' => 'soft', 'postTopicsPosition' => 'left',
        ];
        $settings->saveDesign('evergreen', $legacy);
        $settings->activate('evergreen', $legacy);
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->persist($settings);
        $em->flush();
        $before = $em->getConnection()->fetchAssociative('SELECT settings_by_id, active_settings FROM theme_settings');
        $this->browser->request('GET', '/blog/layout-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-topics-position]');
        self::assertSelectorNotExists('.theme-post-sidebar');
        $this->assertBothTopics();
        $after = self::getContainer()->get(EntityManagerInterface::class)->getConnection()->fetchAssociative('SELECT settings_by_id, active_settings FROM theme_settings');
        self::assertSame($before, $after);
    }

    public function testCustomTemplateOwnsCompositionAndConsumesItsOwnDeclaredSetting(): void
    {
        $this->post();
        $theme = $this->installTheme();
        $this->apply(['showTopics' => true], $theme);
        $this->browser->request('GET', '/blog/layout-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.custom-reading', 'Article body remains readable.');
        self::assertSelectorTextContains('.custom-categories', 'Categories');
        self::assertSelectorTextContains('.custom-tags', 'Tags');
        self::assertSelectorExists('.custom-category-data a[href="/blog/category/guides"]');
        self::assertSelectorExists('.custom-tag-data a[href="/blog/tag/astrid-kids"]');
        self::assertSelectorExists('.post-comments');
        self::assertSelectorExists('meta[property="og:type"][content="article"]');
        $this->apply(['showTopics' => false], $theme);
        $this->browser->request('GET', '/blog/layout-story');
        self::assertSelectorTextContains('.custom-reading', 'Article body remains readable.');
        self::assertSelectorNotExists('.custom-categories');
        self::assertSelectorNotExists('.custom-tags');
        self::assertSelectorTextContains('.custom-category-data', 'Guides');
    }

    public function testPostEditorPreviewUsesTheThemeLayoutAndRespectsDisplayFlags(): void
    {
        $fixture = $this->post();
        $this->apply(['postLayout' => 'sidebar'], 'evergreen');
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/editor/posts/'.$fixture['post']->id);
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->browser->jsonRequest('POST', '/admin/editor/posts/preview', [
            'title' => 'Unsaved preview title', 'document' => $this->document('Unsaved preview body.'),
            'showTitle' => false, 'showDate' => false, 'taxonomyIds' => [$fixture['category']->id, $fixture['tag']->id],
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('article.theme-post.has-sidebar[data-post-layout="sidebar"]');
        self::assertSelectorTextContains('.post-main', 'Unsaved preview body.');
        $this->assertBothTopics('.theme-post-sidebar ');
        self::assertSelectorNotExists('.theme-post h1');
        self::assertSelectorNotExists('.theme-post > .article-header time, .theme-post-published time');
        self::assertSelectorExists('.sidebar-post-date');
        self::assertSelectorNotExists('.theme-post-actions a[href="#comments"]');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertSame('A layout story', self::getContainer()->get(PostEditor::class)->get($fixture['post']->id)->title);
    }

    private function assertBothTopics(string $prefix = ''): void
    {
        self::assertSelectorTextContains($prefix.'.post-topic-group[data-topic-type="category"] h2', 'Categories');
        self::assertSelectorTextContains($prefix.'.post-topic-group[data-topic-type="tag"] h2', 'Tags');
        self::assertSelectorTextContains($prefix.'.post-topic-group[data-topic-type="category"]', 'Guides');
        self::assertSelectorTextContains($prefix.'.post-topic-group[data-topic-type="tag"]', 'Astrid <kids>');
        self::assertSelectorExists($prefix.'.post-topic-group[data-topic-type="category"] a[href="/blog/category/guides"]');
        self::assertSelectorExists($prefix.'.post-topic-group[data-topic-type="tag"] a[href="/blog/tag/astrid-kids"]');
    }

    private function post(bool $withCategory = true, bool $withTag = true): array
    {
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $category = $terms->save(null, 'category', 'Guides', 'guides');
        $tag = $terms->save(null, 'tag', 'Astrid <kids>', 'astrid-kids');
        $ids = [...($withCategory ? [$category->id] : []), ...($withTag ? [$tag->id] : [])];
        $editor = self::getContainer()->get(PostEditor::class);
        $post = $editor->save(bin2hex(random_bytes(16)), 0, 'A layout story', 'layout-story', $this->document('Article body remains readable.'), excerpt: 'A public summary.', taxonomyIds: $ids, seo: ['description' => 'A public description.']);
        $post = $editor->publish($post->id, $post->version);
        $comment = (self::getContainer()->get(SubmitComment::class))($post->id, str_repeat('1', 32), 'Reader', 'A published response.');
        (self::getContainer()->get(ModerateComment::class))($comment->id, $comment->version, 'approve');

        return ['post' => $post, 'category' => $category, 'tag' => $tag];
    }

    private function apply(array $settings, string $theme = 'evergreen'): void
    {
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->saveSettings($theme, $settings, $manager->state()->version);
        $manager->activate($theme, $manager->state()->version);
    }

    private function login(): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
    }

    private function installTheme(): string
    {
        $id = 'test-topics-'.bin2hex(random_bytes(6));
        $archive = tempnam(sys_get_temp_dir(), 'cms89-topics-theme-');
        if (false === $archive) {
            throw new \RuntimeException('Cannot create theme archive.');
        }
        $this->archives[] = $archive;
        $zip = new \ZipArchive();
        $zip->open($archive, \ZipArchive::CREATE | \ZipArchive::OVERWRITE);
        $zip->addFromString('theme.json', json_encode([
            'apiVersion' => 1, 'id' => $id, 'name' => 'Topic layout fixture', 'version' => '1.0.0',
            'styles' => ['assets/theme.css'], 'templates' => ['post' => 'templates/post.html.twig'],
            'settings' => ['showTopics' => ['type' => 'boolean', 'label' => 'Show topics', 'group' => 'post']],
            'defaults' => ['showTopics' => true],
        ], JSON_THROW_ON_ERROR));
        $zip->addFromString('assets/theme.css', '.custom-post-topics{display:block}');
        $zip->addFromString('templates/post.html.twig', '<article class="custom-reading">{{ slots.header }}{{ slots.featuredImage }}{{ slots.content }}{% if settings.showTopics %}<div class="custom-categories">{{ slots.categories }}</div><div class="custom-tags">{{ slots.tags }}</div>{% endif %}<ul class="custom-category-data">{% for item in post.categories %}<li><a href="{{ item.url }}">{{ item.name }}</a></li>{% endfor %}</ul><ul class="custom-tag-data">{% for item in post.tags %}<li><a href="{{ item.url }}">{{ item.name }}</a></li>{% endfor %}</ul>{{ slots.comments }}</article>');
        $zip->close();
        self::getContainer()->get(ThemeManager::class)->install($archive);
        $this->installedThemes[] = $id;

        return $id;
    }
}
