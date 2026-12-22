<?php

declare(strict_types=1);

namespace App\Tests\Site\Functional;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Content\Application\DeletePage;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class PublicNavigationTest extends WebTestCase
{
    use CreatesDocuments;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = static::createClient();
        $em = static::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
    }

    private function page(string $title, string $slug, string $text, bool $published = true): EditorPage
    {
        $pages = static::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, $title, $slug, $this->document($text));

        return $published ? $pages->publish($page->id, $page->version) : $page;
    }

    /** @return array<string, mixed> */

    /**
     * @param list<array<string, mixed>> $children
     *
     * @return array<string, mixed>
     */
    private function item(string $type, ?string $target, string $label, array $children = []): array
    {
        return ['id' => bin2hex(random_bytes(16)), 'type' => $type, 'target' => $target, 'label' => $label, 'children' => $children];
    }

    /** @param list<array<string, mixed>> $items */
    private function configure(?string $homepageId, array $items): void
    {
        $configuration = static::getContainer()->get(SiteConfiguration::class);
        $configuration->save($configuration->get()->version, $homepageId, $items);
    }

    public function testAnUnconfiguredHomepageNeverListsPublishedPages(): void
    {
        $this->page('An ordinary page', 'ordinary-page', 'Public content outside the homepage.');
        $this->page('Private draft', 'private-draft', 'Never reveal this.', false);

        $this->browser->request('GET', '/');

        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('main a[href="/ordinary-page"], main a[href="/private-draft"]');
        self::assertSelectorTextNotContains('main', 'Public content outside the homepage.');
        self::assertSelectorTextNotContains('main', 'Never reveal this.');
        self::assertSelectorNotExists('script[src^="/bundles/cms89cms/cms.js"], script[src^="/editor/"]');
        self::assertSelectorNotExists('script[src^="/bundles/cms89cms/navigation.js"]');
        $this->browser->request('GET', '/ordinary-page');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'An ordinary page');
    }

    public function testTheHomepageAndNestedMenuUsePublishedContentAndExplicitLabels(): void
    {
        $home = $this->page('Welcome to our site', 'welcome', 'This is the live homepage.');
        $about = $this->page('About our company', 'about', 'The company page is not the homepage.');
        $draft = $this->page('Secret draft title', 'secret', 'Secret body.', false);
        $this->configure($home->id, [
            $this->item('page', $home->id, 'Start here'),
            $this->item('group', null, 'Company', [
                $this->item('page', $about->id, 'Our team'),
                $this->item('url', 'https://example.com/docs', 'Docs & guides'),
            ]),
            $this->item('page', $draft->id, 'Secret area'),
            $this->item('group', null, 'Hidden collection', [
                $this->item('page', $draft->id, 'Hidden child'),
            ]),
        ]);

        $crawler = $this->browser->request('GET', '/');

        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Welcome to our site');
        self::assertSelectorTextContains('main .rich-document', 'This is the live homepage.');
        self::assertSelectorTextNotContains('main', 'The company page is not the homepage.');
        self::assertSelectorExists('nav[aria-label="Main navigation"] a[href="/"][aria-current="page"]');
        self::assertSelectorTextContains('nav[aria-label="Main navigation"] a[href="/about"]', 'Our team');
        self::assertSelectorTextContains('nav[aria-label="Main navigation"] a[href="https://example.com/docs"]', 'Docs & guides');
        self::assertSelectorExists('nav[aria-label="Main navigation"] details summary');
        self::assertSelectorExists('nav[aria-label="Main navigation"] details a[href="/about"]');
        self::assertSelectorTextNotContains('nav[aria-label="Main navigation"]', 'Secret area');
        self::assertSelectorTextNotContains('nav[aria-label="Main navigation"]', 'Hidden collection');
        $links = $crawler->filter('nav[aria-label="Main navigation"] a')->extract(['href']);
        self::assertSame(['/', '/about', 'https://example.com/docs'], array_values(array_filter($links, static fn (string $url): bool => in_array($url, ['/', '/about', 'https://example.com/docs'], true))));
        self::assertSelectorNotExists('script[src^="/bundles/cms89cms/cms.js"], script[src^="/editor/"]');
    }

    public function testBreadcrumbOnlyPageKeepsItsPublishedParentAndDoesNotCrowdThePrimaryMenu(): void
    {
        $section = $this->page('Local resources', 'resources', 'The parent page.');
        $child = $this->page('Parks and gardens', 'parks', 'The child page.');
        $configuration = static::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Neighbourhood', 'language' => 'fr']);
        $this->configure(null, [
            $this->item('page', $section->id, 'Le quartier', [
                $this->item('page', $child->id, 'Parcs & jardins') + ['breadcrumbOnly' => true],
            ]),
        ]);

        $crawler = $this->browser->request('GET', '/parks');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('html[lang="fr"]');
        self::assertSelectorExists('nav[aria-label="Navigation principale"] a[href="/resources"][aria-current="location"]');
        self::assertSelectorNotExists('nav[aria-label="Navigation principale"] a[href="/parks"]');
        self::assertSelectorExists('nav[aria-label="Fil d’Ariane"] a[href="/resources"]');
        self::assertSelectorTextSame('nav[aria-label="Fil d’Ariane"] [aria-current="page"]', 'Parcs & jardins');
        self::assertSame(['/', '/resources'], $crawler->filter('.public-breadcrumbs a')->extract(['href']));
        self::assertSelectorTextContains('main h1', 'Parks and gardens');

        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.public-breadcrumbs');
        self::assertSelectorNotExists('nav[aria-label="Navigation principale"] a[href="/parks"]');
    }

    public function testDraftChangesStayPrivateAndStableMenuReferencesFollowPublishedSlugChanges(): void
    {
        $page = $this->page('Original page title', 'original-address', 'Original live body.');
        $this->configure(null, [$this->item('page', $page->id, 'A custom menu label')]);
        $pages = static::getContainer()->get(PageEditor::class);
        $draft = $pages->save($page->id, $page->version, 'Unpublished title', 'changed-address', $this->document('Unpublished body.'));

        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('nav[aria-label="Main navigation"] a[href="/original-address"]', 'A custom menu label');
        self::assertSelectorTextNotContains('body', 'Unpublished title');
        self::assertSelectorNotExists('a[href="/changed-address"]');
        $this->browser->request('GET', '/original-address');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Original page title');
        self::assertSelectorTextContains('main .rich-document', 'Original live body.');
        self::assertSelectorTextNotContains('main', 'Unpublished body.');
        $this->browser->request('GET', '/changed-address');
        self::assertResponseStatusCodeSame(404);

        $pages = static::getContainer()->get(PageEditor::class);
        $pages->publish($draft->id, $draft->version);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('nav[aria-label="Main navigation"] a[href="/changed-address"]', 'A custom menu label');
        self::assertSelectorNotExists('a[href="/original-address"]');
        $this->browser->request('GET', '/original-address');
        self::assertResponseRedirects('/changed-address', 301);
        $this->browser->request('GET', '/changed-address');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Unpublished title');
        self::assertSelectorTextContains('main .rich-document', 'Unpublished body.');
    }

    public function testHomepageAliasRedirectsAreTemporaryAndChangeWithTheSelection(): void
    {
        $first = $this->page('The first front page', 'first-front', 'First front content.');
        $second = $this->page('The second front page', 'second-front', 'Second front content.');
        $items = [$this->item('page', $first->id, 'First'), $this->item('page', $second->id, 'Second')];
        $this->configure($first->id, $items);

        $this->browser->request('GET', '/first-front');
        self::assertResponseRedirects('/', 302);
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/second-front');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'The second front page');

        $this->configure($second->id, $items);
        $this->browser->request('GET', '/second-front');
        self::assertResponseRedirects('/', 302);
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/first-front');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'The first front page');
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'The second front page');
        self::assertSelectorTextContains('nav[aria-label="Main navigation"] a[href="/first-front"]', 'First');
        self::assertSelectorTextContains('nav[aria-label="Main navigation"] a[href="/"]', 'Second');
    }

    public function testUnpublishedAndDeletedHomepageTargetsNeverLeakAndHideTheirSubmenus(): void
    {
        $home = $this->page('Public front page', 'public-front', 'Published home body.');
        $child = $this->page('Nested public page', 'nested-public', 'Child page body.');
        $this->configure($home->id, [$this->item('page', $home->id, 'Welcome', [
            $this->item('page', $child->id, 'Nested child'),
        ])]);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('nav[aria-label="Main navigation"] details>summary .site-menu-label', 'Welcome');
        self::assertSelectorExists('nav[aria-label="Main navigation"] details a[aria-label="Welcome overview"][href="/"][aria-current="page"]');
        self::assertSelectorExists('script[type="module"][src^="/bundles/cms89cms/navigation.js?v="]');
        $this->browser->request('GET', '/nested-public');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.article-end');
        self::assertStringNotContainsString('Thanks for reading.', $this->browser->getResponse()->getContent());
        self::assertSelectorCount(1, 'footer.site-footer');

        $pages = static::getContainer()->get(PageEditor::class);
        $unpublished = $pages->unpublish($home->id, $home->version);
        $pages->save($home->id, $unpublished->version, 'Private replacement title', 'private-replacement', $this->document('Private replacement body.'));

        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextNotContains('main', 'Published home body.');
        self::assertSelectorTextNotContains('body', 'Private replacement title');
        self::assertSelectorTextNotContains('body', 'Private replacement body.');
        self::assertSelectorTextNotContains('nav[aria-label="Main navigation"]', 'Nested child');
        self::assertSelectorNotExists('nav[aria-label="Main navigation"] a[href="/public-front"]');
        self::assertSame($home->id, static::getContainer()->get(SiteConfiguration::class)->get()->homepageId);

        $pages = static::getContainer()->get(PageEditor::class);
        $current = $pages->get($home->id);
        $republished = $pages->publish($home->id, $current->version);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main .rich-document', 'Private replacement body.');

        (static::getContainer()->get(DeletePage::class))($home->id, $republished->version);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextNotContains('main', 'Private replacement body.');
        self::assertSelectorTextNotContains('nav[aria-label="Main navigation"]', 'Welcome');
        self::assertSelectorTextNotContains('nav[aria-label="Main navigation"]', 'Nested child');
    }
}
