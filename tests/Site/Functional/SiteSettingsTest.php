<?php

declare(strict_types=1);

namespace App\Tests\Site\Functional;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class SiteSettingsTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = static::createClient();
        $manager = static::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($manager);
        static::getContainer()->get(CreateAdministrator::class)('admin@example.test', 'test-password-123');
    }

    private function configuration(array $query = []): array
    {
        $crawler = $this->browser->request('GET', '/admin/site/navigation', $query);
        self::assertResponseIsSuccessful();

        return json_decode($crawler->filter('[data-navigation-config]')->attr('data-navigation-config'), true, flags: JSON_THROW_ON_ERROR);
    }

    private function page(string $title, string $slug, bool $publish): string
    {
        $pages = static::getContainer()->get(PageEditor::class);
        $id = bin2hex(random_bytes(16));
        $page = $pages->save($id, 0, $title, $slug, ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Page content']]],
        ]]);
        if ($publish) {
            $pages->publish($id, $page->version);
        }

        return $id;
    }

    private function save(array $config, array $payload, ?string $csrf = null): array
    {
        $this->browser->jsonRequest('PUT', $config['saveUrl'], $payload, ['HTTP_X_CSRF_TOKEN' => $csrf ?? $config['csrf']]);

        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }

    public function testAdministrationRequiresLoginAndProvidesHomepageAndMenuConfiguration(): void
    {
        $this->browser->request('GET', '/admin/site/navigation');
        self::assertResponseRedirects('http://localhost/login');
        $this->login();
        $published = $this->page('Homepage', 'welcome', true);
        $draft = $this->page('Draft information', 'draft-information', false);
        $config = $this->configuration();
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertSame(0, $config['site']['version']);
        self::assertNull($config['site']['homepageId']);
        self::assertNull($config['homepageCandidate']);
        self::assertNull($config['homepageCandidateMessage']);
        self::assertSame([], $config['site']['items']);
        self::assertNotEmpty($config['csrf']);
        self::assertSame('/admin/site/navigation', $config['saveUrl']);
        self::assertSame('/admin/editor/new', $config['createPageUrl']);
        $targets = array_column($config['targets'], null, 'id');
        self::assertSame('/welcome', $targets[$published]['url']);
        self::assertNull($targets[$draft]['url']);
        self::assertSame('/admin/editor/pages/'.$published, $targets[$published]['editUrl']);
        self::assertSelectorExists('script[type="module"][src^="/bundles/cms89cms/editor/editor.js?v="]');
    }

    public function testHomepageProposalKeepsSavedSettingsUntilAnAdministratorSaves(): void
    {
        $this->login();
        $candidate = $this->page('Welcome', 'candidate-home', true);
        $other = $this->page('About', 'about-us', true);
        $items = [['id' => str_repeat('b', 32), 'type' => 'page', 'target' => $other, 'label' => 'About', 'children' => []]];
        $saved = $this->save($this->configuration(), ['version' => 0, 'homepageId' => null, 'items' => $items]);
        self::assertResponseIsSuccessful();
        self::assertSame(1, $saved['version']);

        $proposal = $this->configuration(['homepageCandidate' => $candidate]);
        self::assertSame($candidate, $proposal['homepageCandidate']);
        self::assertNull($proposal['homepageCandidateMessage']);
        self::assertSame($saved, $proposal['site']);
        self::assertSame($saved, $this->configuration()['site']);

        $applied = $this->save($proposal, ['version' => $proposal['site']['version'], 'homepageId' => $proposal['homepageCandidate'], 'items' => $proposal['site']['items']]);
        self::assertResponseIsSuccessful();
        self::assertSame(2, $applied['version']);
        self::assertSame($candidate, $applied['homepageId']);
        self::assertSame($items, $applied['items']);

        $stale = $this->configuration(['homepageCandidate' => $other]);
        self::assertNull($stale['homepageCandidate']);
        self::assertStringContainsString('already has a homepage', $stale['homepageCandidateMessage']);
        self::assertSame($applied, $stale['site']);

        $pages = self::getContainer()->get(PageEditor::class);
        $pages->unpublish($candidate, $pages->get($candidate)->version);
        $fallback = $this->configuration(['homepageCandidate' => $other]);
        self::assertSame($other, $fallback['homepageCandidate']);
        self::assertNull($fallback['homepageCandidateMessage']);
        self::assertSame($applied, $fallback['site'], 'The saved homepage preference remains while the holding page is shown.');
    }

    public function testUnavailableHomepageProposalLeavesTheSavedSelectionAlone(): void
    {
        $this->login();
        $candidate = $this->page('Welcome', 'candidate-home', true);
        $proposal = $this->configuration(['homepageCandidate' => $candidate]);
        self::assertSame($candidate, $proposal['homepageCandidate']);

        $pages = self::getContainer()->get(PageEditor::class);
        $pages->unpublish($candidate, $pages->get($candidate)->version);
        $this->save($proposal, ['version' => $proposal['site']['version'], 'homepageId' => $candidate, 'items' => []]);
        self::assertResponseStatusCodeSame(422);

        foreach ([$candidate, str_repeat('0', 32), 'not-a-page', [$candidate]] as $invalid) {
            $config = $this->configuration(['homepageCandidate' => $invalid]);
            self::assertNull($config['homepageCandidate']);
            self::assertStringContainsString('unavailable as a homepage', $config['homepageCandidateMessage']);
            self::assertSame($proposal['site'], $config['site']);
        }
    }

    public function testHomepageProposalRequiresAdministratorAccess(): void
    {
        $candidate = $this->page('Welcome', 'candidate-home', true);
        $query = ['homepageCandidate' => $candidate];
        $this->browser->request('GET', '/admin/site/navigation', $query);
        self::assertResponseRedirects('http://localhost/login');

        self::getContainer()->get(ManageUsers::class)->create('editor@example.test', 'test-password-123', 'editor');
        $this->login('editor@example.test');
        $this->browser->request('GET', '/admin/site/navigation', $query);
        self::assertResponseStatusCodeSame(403);
    }

    public function testPublishedPageHandoffPreselectsTheDestinationAndChangesTheMenuOnlyOnSave(): void
    {
        $this->login();
        $published = $this->page('Visit the workshop', 'visit-workshop', true);
        $draft = $this->page('Private workshop plan', 'workshop-plan', false);
        $back = ['q' => 'workshop', 'status' => 'published'];
        $crawler = $this->browser->request('GET', '/admin/editor/pages/'.$published, ['back' => $back]);
        $editor = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $config = $this->configuration(['menuCandidate' => $published, 'back' => $back]);
        self::assertStringContainsString('menuCandidate='.$published, $editor['menuSetupUrl']);
        self::assertSame($editor['editUrl'], $config['menuCandidateEditUrl']);
        self::assertSame($published, $config['menuCandidate']);
        self::assertSame([], $config['site']['items']);
        $this->browser->request('GET', '/visit-workshop');
        self::assertSelectorNotExists('.site-navigation a[href="/visit-workshop"]');

        $item = ['id' => str_repeat('b', 32), 'type' => 'page', 'target' => $published, 'label' => 'Workshop', 'children' => []];
        $this->save($config, ['version' => $config['site']['version'], 'homepageId' => null, 'items' => [$item]]);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/visit-workshop');
        self::assertSelectorExists('.site-navigation a[href="/visit-workshop"]');

        $unavailable = $this->configuration(['menuCandidate' => $draft]);
        self::assertNull($unavailable['menuCandidate']);
        self::assertNull($unavailable['menuCandidateEditUrl']);
        self::assertStringContainsString('unavailable', $unavailable['menuCandidateMessage']);
        self::assertSame([$item], $unavailable['site']['items']);
    }

    public function testSavingNestedNavigationIsAtomicAndRejectsStaleVersionsAndInvalidCsrf(): void
    {
        $this->login();
        $homepage = $this->page('Homepage', 'welcome', true);
        $destination = $this->page('Documentation', 'documentation', true);
        $config = $this->configuration();
        $items = [[
            'id' => str_repeat('a', 32), 'type' => 'group', 'target' => null, 'label' => 'Resources', 'children' => [[
                'id' => str_repeat('b', 32), 'type' => 'page', 'target' => $destination, 'label' => 'Documentation', 'children' => [[
                    'id' => str_repeat('c', 32), 'type' => 'url', 'target' => 'https://example.com/docs', 'label' => 'External reference', 'children' => [],
                ]],
            ]],
        ]];
        $payload = ['version' => 0, 'homepageId' => $homepage, 'items' => $items];
        $this->save($config, $payload, 'incorrect');
        self::assertResponseStatusCodeSame(403);
        $saved = $this->save($config, $payload);
        self::assertResponseIsSuccessful();
        self::assertSame(1, $saved['version']);
        self::assertSame($homepage, $saved['homepageId']);
        self::assertSame($items, $saved['items']);

        $this->save($config, ['version' => 0, 'homepageId' => null, 'items' => []]);
        self::assertResponseStatusCodeSame(409);
        $current = $this->configuration()['site'];
        self::assertSame($saved, $current);
    }

    public function testNewUnpublishedHomepageAndUnsafeMenuLinksAreRejectedWithoutSavingAnything(): void
    {
        $this->login();
        $draft = $this->page('Private draft', 'private-draft', false);
        $config = $this->configuration();
        $this->save($config, ['version' => 0, 'homepageId' => $draft, 'items' => []]);
        self::assertResponseStatusCodeSame(422);

        foreach (['javascript:alert(1)', '//external.example/path', '/bad\\path'] as $address) {
            $this->save($config, ['version' => 0, 'homepageId' => null, 'items' => [[
                'id' => str_repeat('a', 32), 'type' => 'url', 'target' => $address, 'label' => 'Unsafe', 'children' => [],
            ]]]);
            self::assertResponseStatusCodeSame(422);
        }
        $current = $this->configuration()['site'];
        self::assertSame(0, $current['version']);
        self::assertNull($current['homepageId']);
        self::assertSame([], $current['items']);
    }
}
