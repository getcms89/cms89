<?php

declare(strict_types=1);

namespace App\Tests\Functional;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Application\PageQueries;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Content\Domain\PageStatus;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class CmsTest extends WebTestCase
{
    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = static::createClient();
        $em = static::getContainer()->get(EntityManagerInterface::class);
        // Tests use a separate SQLite database, never the development database.
        TestDatabase::reset($em);
        (static::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
    }

    private function signIn(string $target = '/admin'): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', [
            '_username' => 'admin@example.test',
            '_password' => 'test-password-123',
        ]);
        self::assertResponseRedirects($target);
        $this->browser->followRedirect();
        self::assertResponseIsSuccessful();
    }

    private function draft(string $slug = 'about'): string
    {
        $page = new Page('About us', $slug, 'Private draft');
        static::getContainer()->get(PageRepository::class)->save($page);

        return $page->getId();
    }

    private function action(string $id, string $action): void
    {
        $crawler = $this->browser->request('GET', 'delete' === $action ? '/admin/pages/'.$id.'/delete' : '/admin/pages');
        $form = $crawler->filter('form[action="/admin/pages/'.$id.'/'.$action.'"]')->form();
        $this->browser->submit($form);
        self::assertResponseRedirects('/admin/pages', 303);
    }

    public function testAnonymousVisitorsCannotAccessAdministrationOrDrafts(): void
    {
        $id = $this->draft();
        foreach (['/admin', '/admin/pages', '/admin/pages/new', '/admin/pages/'.$id.'/edit', '/admin/pages/'.$id.'/delete'] as $path) {
            $this->browser->request('GET', $path);
            self::assertResponseRedirects('http://localhost/login');
        }
        $this->browser->request('POST', '/admin/pages/'.$id.'/publish');
        self::assertResponseRedirects('http://localhost/login');
        $this->browser->request('GET', '/about');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/');
        self::assertSelectorNotExists('a[href="/about"]');
    }

    public function testPublicPagesDoNotLoadAdministrationJavaScript(): void
    {
        foreach (['/', '/login'] as $path) {
            $this->browser->request('GET', $path);
            self::assertResponseIsSuccessful();
            self::assertSelectorNotExists('script[src^="/bundles/cms89cms/cms.js"], script[src^="/editor/"]');
        }

        $this->signIn();
        self::assertSelectorExists('script[src^="/bundles/cms89cms/cms.js?"][defer]');
    }

    public function testCreateEditPublishUnpublishAndDelete(): void
    {
        $this->signIn();
        $id = $this->draft();
        $editor = self::getContainer()->get(PageEditor::class);
        $editor->save($id, $editor->get($id)->version, 'About our team', 'about', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => "<script>alert('xss')</script>"]]],
            ],
        ]);
        $this->browser->request('GET', '/about');
        self::assertResponseStatusCodeSame(404);
        $this->action($id, 'publish');
        $this->browser->restart();
        $this->browser->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'About our team');
        self::assertSelectorNotExists('.page-content script');
        self::assertSelectorNotExists('script[src^="/bundles/cms89cms/cms.js"], script[src^="/editor/"]');
        self::assertStringContainsString('&lt;script&gt;', $this->browser->getResponse()->getContent());
        $this->browser->request('GET', '/');
        self::assertSelectorNotExists('a[href="/about"]');
        $this->signIn();
        $this->action($id, 'unpublish');
        $this->browser->request('GET', '/about');
        self::assertResponseStatusCodeSame(404);
        $this->action($id, 'delete');
        $this->browser->request('GET', '/admin/editor/pages/'.$id);
        self::assertResponseStatusCodeSame(404);
    }

    public function testPublishedPagesCanApplyDraftChangesFromTheLibrary(): void
    {
        $id = $this->draft();
        $this->signIn();
        $this->action($id, 'publish');
        $this->browser->request('GET', '/admin/pages');
        self::assertSelectorNotExists('form[action="/admin/pages/'.$id.'/publish"]');

        $this->saveNewerDraft($id);
        $crawler = $this->browser->request('GET', '/admin/pages');
        self::assertSelectorTextContains('form[action="/admin/pages/'.$id.'/publish"] button', 'Update live');
        self::assertSelectorExists('form[action="/admin/pages/'.$id.'/unpublish"]');
        $this->browser->submit($crawler->selectButton('Update live')->form());
        self::assertResponseRedirects('/admin/pages', 303);

        $this->browser->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Newer title');
        self::assertSelectorTextContains('.page-content', 'Newer content');
        $this->browser->request('GET', '/admin/pages');
        self::assertSelectorNotExists('form[action="/admin/pages/'.$id.'/publish"]');
    }

    public function testServerRenderedAdminNavigationWorksWithoutJavaScript(): void
    {
        $this->signIn();
        self::assertSelectorExists('.sidebar:not([hidden]):not(.is-collapsible)');
        foreach (['workspace-navigation' => '/admin/pages', 'extension-navigation' => '/admin/plugins', 'workspace-account' => '/account'] as $section => $destination) {
            self::assertSelectorExists('button[data-sidebar-toggle][hidden][aria-controls~="'.$section.'"]');
            self::assertSelectorExists('#'.$section.':not([hidden]) a[href="'.$destination.'"]:not([hidden])');
        }
        $this->browser->click($this->browser->getCrawler()->filter('#workspace-navigation a[href="/admin/pages"]')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main h1', 'Pages');
    }

    public function testWorkspaceNavigationIdentifiesTheSectionAndCurrentScreen(): void
    {
        $this->signIn();
        foreach ([
            ['/admin/editor/new', '/admin/pages', 'New page'],
            ['/admin/editor/posts/new', '/admin/posts', 'New post'],
            ['/admin/plugins/contact-form/inbox', '/admin/plugins/contact-form', 'Inbox'],
        ] as [$screen, $section, $breadcrumb]) {
            $this->browser->request('GET', $screen);
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(1, '.sidebar a[aria-current="page"]');
            self::assertSelectorExists('.sidebar a[href="'.$section.'"][aria-current="page"]');
            self::assertSelectorExists('.breadcrumbs a[href="'.$section.'"]');
            self::assertSelectorTextContains('.breadcrumbs [aria-current="page"]', $breadcrumb);
        }
    }

    #[DataProvider('editorialLibraries')]
    public function testEditorialLibrarySearchPaginationAndRowActions(string $path, string $editorType): void
    {
        $editor = static::getContainer()->get($editorType);
        $doc = ['type' => 'doc', 'version' => 1, 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Body']]]]];
        for ($i = 0; $i < 27; ++$i) {
            $item = $editor->save(bin2hex(random_bytes(16)), 0, 'Édition 50%_ '.$i, 'edition-'.$i, $doc);
        }
        $published = $editor->publish($item->id, $item->version);
        $editor->save($published->id, $published->version, 'Édition 50%_ revised', 'new-draft-url', $doc);
        $editor->save(bin2hex(random_bytes(16)), 0, 'Édition 5000', 'different', $doc);

        $this->signIn();
        $crawler = $this->browser->request('GET', '/admin/'.$path);
        self::assertSelectorExists('nav a[data-library-filter="all"][aria-current="page"]');
        $this->browser->submit($crawler->filter('form[role="search"]')->form(['q' => 'édition 50%_']));
        self::assertSelectorTextContains('[data-result-count][role="status"]', '27 '.$path);
        self::assertSelectorTextContains('[data-library-filter="draft"]', '26');
        $crawler = $this->browser->click($this->browser->getCrawler()->filter('[data-library-filter="draft"]')->link());
        self::assertCount(25, $crawler->filter('main tbody tr'));
        $first = $crawler->filter('.page-title')->each(static fn ($node): string => $node->text());
        $second = $this->browser->click($crawler->filter('a[rel="next"]')->link());
        self::assertCount(1, $second->filter('main tbody tr'));
        self::assertNotContains($second->filter('.page-title')->text(), $first);
        self::assertSelectorTextContains('[data-result-count]', '26 '.$path);
        self::assertSelectorExists('a[rel="prev"]');

        $crawler = $this->browser->click($second->filter('[data-library-filter="published"]')->link());
        self::assertCount(1, $crawler->filter('main tbody tr'));
        self::assertSelectorTextContains('main tbody tr', 'Unpublished changes');
        $this->browser->submit($crawler->selectButton('Update live')->form());
        self::assertResponseStatusCodeSame(303);
        $this->browser->followRedirect();
        self::assertSelectorExists('[data-library-filter="published"][aria-current="page"]');
        self::assertSelectorTextContains('[data-result-count]', '1 '.rtrim($path, 's'));
        self::assertSelectorTextNotContains('main tbody tr', 'Unpublished changes');

        $this->browser->request('GET', '/admin/'.$path.'?q=absent');
        self::assertSelectorTextSame('[data-library-results] h2', 'No matching '.$path);
        $this->browser->xmlHttpRequest('GET', '/admin/'.$path, ['q' => 'new-draft-url']);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[data-library-results]', 'Édition 50%_ revised');
        self::assertSelectorNotExists('main, .page-heading, script[src*="cms.js"]');
        self::assertContains('X-Requested-With', $this->browser->getResponse()->getVary());
        $this->browser->request('GET', '/admin/'.$path.'?status=unknown');
        self::assertResponseStatusCodeSame(400);
    }

    public static function editorialLibraries(): iterable
    {
        yield 'pages' => ['pages', PageEditor::class];
        yield 'posts' => ['posts', PostEditor::class];
    }

    public function testLibraryComparesPlainTextAndStructuredPageSnapshots(): void
    {
        $id = $this->draft();
        $editor = self::getContainer()->get(PageEditor::class);
        $page = $editor->publish($id, $editor->get($id)->version);
        $db = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $db->update('content_pages', ['published_document' => null], ['id' => $id]);

        $this->signIn();
        $this->browser->request('GET', '/admin/pages');
        self::assertSelectorExists('a[href="/about"]');
        self::assertSelectorTextNotContains('main tbody tr', 'Unpublished changes');

        $formatted = $page->document;
        $formatted['content'][0]['content'][0]['marks'] = [['type' => 'bold']];
        self::getContainer()->get(PageEditor::class)->save($id, $page->version, $page->title, $page->slug, $formatted);
        $this->browser->request('GET', '/admin/pages');
        self::assertSelectorTextContains('main tbody tr', 'Unpublished changes');
        self::assertSelectorTextContains('form[action="/admin/pages/'.$id.'/publish"]', 'Update live');
    }

    public function testAllMutationsRequireCsrfTokens(): void
    {
        $id = $this->draft();
        $this->signIn();
        foreach (['publish', 'unpublish', 'delete'] as $action) {
            $this->browser->request('POST', '/admin/pages/'.$id.'/'.$action, ['_token' => 'invalid']);
            self::assertResponseStatusCodeSame(403);
        }
    }

    public function testDeletionConfirmationDoesNotChangeThePage(): void
    {
        $id = $this->draft();
        $this->signIn();
        $this->browser->request('GET', '/admin/pages/'.$id.'/delete');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Delete this page?');
        self::assertSelectorTextContains('main', 'About us');
        self::assertSelectorExists('a[href="/admin/pages"]');
        self::assertSelectorExists('form[action="/admin/pages/'.$id.'/delete"] input[name="_token"]');
        self::assertSame('About us', self::getContainer()->get(PageEditor::class)->get($id)->title);
    }

    #[DataProvider('pageActions')]
    public function testStaleActionsCannotChangeNewerDraft(string $action): void
    {
        $id = $this->draft();
        $this->signIn();
        if ('unpublish' === $action) {
            $this->action($id, 'publish');
        }
        $crawler = $this->browser->request('GET', 'delete' === $action ? '/admin/pages/'.$id.'/delete' : '/admin/pages');
        $form = $crawler->filter('form[action="/admin/pages/'.$id.'/'.$action.'"]')->form();
        $this->saveNewerDraft($id);

        $this->browser->submit($form);

        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('h1', 'This page changed');
        $page = static::getContainer()->get(PageQueries::class)->get($id);
        self::assertSame('Newer title', $page->getTitle());
        self::assertSame('unpublish' === $action ? PageStatus::Published : PageStatus::Draft, $page->getStatus());
        self::assertSame('unpublish' === $action ? 'About us' : null, $page->getPublishedTitle());
        $this->action($id, $action);
    }

    public static function pageActions(): iterable
    {
        yield 'publish' => ['publish'];
        yield 'unpublish' => ['unpublish'];
        yield 'delete' => ['delete'];
    }

    public function testPageActionCannotOmitExpectedVersion(): void
    {
        $id = $this->draft();
        $this->signIn();
        $crawler = $this->browser->request('GET', '/admin/pages');
        $form = $crawler->filter('form[action="/admin/pages/'.$id.'/publish"]')->form();

        $this->browser->request('POST', '/admin/pages/'.$id.'/publish', ['_token' => $form['_token']->getValue()]);

        self::assertResponseStatusCodeSame(403);
        self::assertSame(PageStatus::Draft, static::getContainer()->get(PageQueries::class)->get($id)->getStatus());
    }

    private function saveNewerDraft(string $id): void
    {
        $editor = static::getContainer()->get(PageEditor::class);
        $page = $editor->get($id);
        $editor->save($id, $page->version, 'Newer title', 'about', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Newer content']]],
            ],
        ]);
    }

    public function testAuthenticationAndLogout(): void
    {
        $this->browser->request('POST', '/login', [
            '_username' => 'admin@example.test',
            '_password' => 'test-password-123',
            '_csrf_token' => 'invalid',
        ]);
        self::assertResponseRedirects('http://localhost/login');
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseRedirects('http://localhost/login');
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', [
            '_username' => 'admin@example.test',
            '_password' => 'wrong-password',
        ]);
        self::assertResponseRedirects('http://localhost/login');
        $this->browser->followRedirect();
        self::assertSelectorExists('[role="alert"]');
        $this->signIn('/admin/pages');
        $this->browser->request('POST', '/logout', ['_csrf_token' => 'invalid']);
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseIsSuccessful();
        $this->browser->submitForm('Sign out');
        self::assertResponseRedirects('/');
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseRedirects('http://localhost/login');
    }
}
