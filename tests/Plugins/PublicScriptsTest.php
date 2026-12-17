<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class PublicScriptsTest extends WebTestCase
{
    protected function tearDown(): void
    {
        unset($_ENV['CMS89_SCRIPT_ADMINS'],$_ENV['CMS89_MATOMO_URL']);
        parent::tearDown();
    }

    private function admin(bool $allow = false): KernelBrowser
    {
        $client = self::createClient();
        $client->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $container = self::getContainer();
        TestDatabase::reset($container->get(EntityManagerInterface::class));
        $container->get(PluginManager::class)->enable('consent', 0);
        $owner = $container->get(ManageUsers::class)->create('owner@example.test', 'test-password-123', 'admin');
        if ($allow) {
            $_ENV['CMS89_SCRIPT_ADMINS'] = $owner->id;
        }
        foreach (['about', 'hello'] as $slug) {
            $page = new Page('About', $slug, 'About us.');
            $page->publish();
            $container->get(PageRepository::class)->save($page);
        }
        $client->request('GET', '/login');
        $client->submitForm('Sign in', ['_username' => 'owner@example.test', '_password' => 'test-password-123']);

        return $client;
    }

    public function testIntegrationsAreIndependentAndOnlyRenderOnPublicPages(): void
    {
        $_ENV['CMS89_MATOMO_URL'] = 'https://example.test/stats/';
        $client = $this->admin();
        self::getContainer()->get(PluginManager::class)->enable('integrations', 0);
        $client->request('GET', '/admin/plugins/integrations');
        self::assertResponseIsSuccessful();
        $client->submitForm('Save integrations', ['form[matomoEnabled]' => '1', 'form[matomo]' => 'javascript:bad', 'form[site]' => '3']);
        self::assertResponseStatusCodeSame(422);
        $client->submitForm('Save integrations', ['form[matomo]' => 'https://other.example.test/stats/']);
        self::assertResponseStatusCodeSame(422);
        $client->submitForm('Save integrations', [
            'form[googleEnabled]' => '1', 'form[google]' => 'G-ABC12345', 'form[matomo]' => 'https://example.test/stats',
            'form[plausibleEnabled]' => '1', 'form[plausible]' => 'https://plausible.io/js/pa-XYZ.js',
        ]);
        self::assertResponseRedirects();
        $client->request('GET', '/about');
        self::assertSelectorNotExists('[data-scripts]');
        $client->restart();
        $crawler = $client->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, 'head script[data-scripts]');
        self::assertSelectorExists('head script[data-scope] ~ script[data-scripts]');
        self::assertSelectorTextContains('[data-privacy]', 'Google Analytics, Matomo, Plausible');
        self::assertSelectorNotExists('script[data-view]');
        self::assertStringContainsString('G-ABC12345', $crawler->filter('[data-scripts]')->attr('data-scripts'));
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->disable('integrations', $plugins->get('integrations')->version);
        $client->request('GET', '/about');
        self::assertSelectorNotExists('[data-scripts]');
        self::assertSelectorNotExists('[data-privacy]');
    }

    public function testScriptAndIntegrationSettingsKeepTheFilteredPluginList(): void
    {
        $client = $this->admin(true);
        $query = http_build_query(['plugins' => ['q' => 'integrations', 'status' => 'disabled']]);
        $client->request('GET', '/admin/plugins/integrations?'.$query);
        self::assertSelectorTextContains('label[for="form_googleConsent"]', 'Follow site consent policy');
        self::assertSelectorExists('.plugin-workspace a[href="/admin/plugins/consent?'.$query.'"]');
        $client->submitForm('Save integrations');
        self::assertResponseRedirects('/admin/plugins/integrations?'.$query, 303);
        $client->followRedirect();
        self::assertSelectorExists('a[href="/admin/plugins?q=integrations&status=disabled#plugin-integrations"]');

        $query = http_build_query(['plugins' => ['q' => 'script', 'status' => 'disabled']]);
        $client->request('GET', '/admin/plugins/custom-scripts?'.$query);
        self::assertSelectorTextContains('.plugin-workspace', 'Optional scripts follow the site’s consent policy.');
        self::assertSelectorExists('.plugin-workspace a[href="/admin/plugins/consent?'.$query.'"]');
        $client->submitForm('Save script', ['form[name]' => 'Example', 'form[code]' => 'window.first = true;']);
        $crawler = $client->followRedirect();
        self::assertStringEndsWith('?'.$query, $client->getRequest()->getUri());
        self::assertSelectorExists('a[href="/admin/plugins/custom-scripts?'.$query.'"]');
        $client->click($crawler->selectLink('Example')->link());
        self::assertStringEndsWith('?'.$query, $client->getRequest()->getUri());
        $client->submitForm('Save script', ['form[code]' => 'window.second = true;']);
        $crawler = $client->followRedirect();
        $client->click($crawler->filter('a[href*="revision="]')->link());
        self::assertStringContainsString($query, $client->getRequest()->getUri());
        self::assertSelectorExists('a[href="/admin/plugins?q=script&status=disabled#plugin-custom-scripts"]');
    }

    public function testPrivacyControlsFollowThePublicSiteLanguage(): void
    {
        $client = $this->admin();
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugin = $plugins->enable('analytics', 0);
        $plugins->configure('analytics', $plugin->version, ['mode' => 'enhanced']);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->saveIdentity($site->get()->version, ['language' => 'fr'] + $site->get()->identity);
        $client->restart();
        $client->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('[data-open]', 'Paramètres de confidentialité');
        self::assertSelectorTextContains('[data-privacy]', 'CMS89 mesure les pages vues');
        self::assertSelectorTextSame('[data-reject]', 'Refuser');
        self::assertSelectorTextSame('[data-accept]', 'Autoriser la mesure');
        self::assertSelectorNotExists('[data-save]');
    }

    public function testSavingIndividualChoicesIsOnlyOfferedForMultipleCategories(): void
    {
        $client = $this->admin(true);
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugin = $plugins->enable('analytics', 0);
        $plugins->configure('analytics', $plugin->version, ['mode' => 'advanced']);
        $plugins->enable('custom-scripts', 0);
        $client->request('GET', '/admin/plugins/custom-scripts');
        $client->submitForm('Save script', ['form[name]' => 'Widget', 'form[code]' => 'window.widget = true;', 'form[enabled]' => '1']);
        self::assertResponseRedirects();
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->saveIdentity($site->get()->version, ['language' => 'fr'] + $site->get()->identity);
        $client->restart();
        $client->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('#privacy-banner:not([data-category])');
        self::assertSelectorTextSame('[data-customize]', 'Personnaliser');
        self::assertSelectorCount(2, '[data-options][hidden] input[type="checkbox"]:not([checked])');
        self::assertSelectorTextContains('[data-options]', 'Widget');
        self::assertSelectorTextContains('[data-options]', '90 jours');
        self::assertSelectorTextSame('#privacy-title', 'Outils facultatifs');
        self::assertSelectorTextSame('[data-reject]', 'Refuser');
        self::assertSelectorExists('#privacy-banner [role="alert"][hidden]');
        self::assertSelectorTextNotContains('#privacy-banner', 'même si vous refusez');
        self::assertSelectorTextSame('[data-save][hidden]', 'Enregistrer mes choix');
        self::assertSelectorTextSame('[data-accept]', 'Tout accepter');
    }

    public function testDecliningOptionalToolsDoesNotPromiseToDisableBasicPageCounts(): void
    {
        $client = $this->admin(true);
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('analytics', 0);
        $integration = $plugins->enable('integrations', 0);
        $plugins->configure('integrations', $integration->version, ['googleEnabled' => true, 'google' => 'G-ABC12345']);
        $plugins->enable('custom-scripts', 0);
        $client->request('GET', '/admin/plugins/custom-scripts');
        $client->submitForm('Save script', ['form[name]' => 'Widget', 'form[code]' => 'window.widget = true;', 'form[enabled]' => '1']);
        self::assertResponseRedirects();
        $client->restart();
        $client->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('script[data-view]');
        self::assertSelectorTextSame('#privacy-title', 'Optional tools');
        self::assertSelectorTextSame('[data-reject]', 'Decline');
        self::assertSelectorTextContains('#privacy-banner .privacy-description', 'counts page views even if you decline');
        self::assertSelectorTextContains('[data-options]', 'Google Analytics');
        self::assertSelectorTextContains('[data-options]', 'Widget');

        $blog = new Page('Blog', 'blog', 'Posts.', routeKey: 'blog.index');
        $blog->publish();
        self::getContainer()->get(PageRepository::class)->save($blog);
        $tag = self::getContainer()->get(ManageTaxonomy::class)->save(null, 'tag', 'Notes', 'notes');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Story', 'story', [
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A story.']]]],
        ], taxonomyIds: [$tag->id]);
        $posts->publish($post->id, $post->version);
        $archive = $client->request('GET', '/blog/tag/notes');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('script[data-view]');
        self::assertSelectorTextContains('#privacy-banner', 'counts page views even if you decline');
        $article = $client->request('GET', '/blog/story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('script[data-view]');
        self::assertSame($archive->filter('[data-privacy]')->attr('data-privacy'), $article->filter('[data-privacy]')->attr('data-privacy'));
    }

    public function testAdvertisingWorksWithoutAnalytics(): void
    {
        $client = $this->admin(true);
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('custom-scripts', 0);
        $client->request('GET', '/admin/plugins/custom-scripts');
        $client->submitForm('Save script', [
            'form[name]' => 'Ad network', 'form[category]' => 'marketing',
            'form[code]' => 'window.optionalAd = true;', 'form[enabled]' => '1',
        ]);
        self::assertResponseRedirects();
        $client->restart();
        $client->request('GET', '/about');
        self::assertSelectorTextSame('#privacy-title', 'Advertising');
        self::assertSelectorTextContains('[data-privacy]', 'Ad network');
        self::assertSelectorExists('dialog[data-category="marketing"]');
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->configure('consent', $plugins->get('consent')->version, ['marketing' => false]);
        $client->request('GET', '/about');
        self::assertSelectorNotExists('[data-privacy], [data-scripts]');
    }

    public function testAdminWithoutExplicitAccessCannotManageJavaScript(): void
    {
        $_ENV['CMS89_SCRIPT_ADMINS'] = 'someone@example.test';
        $this->admin()->request('GET', '/admin/plugins/custom-scripts');
        self::assertResponseStatusCodeSame(403);
    }

    public function testCustomScriptPathEscapingAndRollback(): void
    {
        $client = $this->admin(true);
        self::getContainer()->get(PluginManager::class)->enable('custom-scripts', 0);
        $client->request('GET', '/admin/plugins/custom-scripts');
        self::assertResponseIsSuccessful();
        $client->submitForm('Save script', ['form[name]' => 'Widget', 'form[code]' => 'window.original = "<img src=x>";', 'form[path]' => '/about', 'form[enabled]' => '1', 'form[position]' => 'body']);
        self::assertResponseRedirects();
        $client->followRedirect();
        $client->submitForm('Save script', ['form[code]' => 'window.changed = true;']);
        $crawler = $client->followRedirect();
        $original = $crawler->filter('a[href*="revision="]')->link()->getUri();
        $client->submitForm('Save script', ['form[code]' => 'window.latest = true;', 'form[enabled]' => false]);
        $client->followRedirect();
        $settings = self::getContainer()->get(PluginManager::class)->settings('custom-scripts');
        self::assertStringNotContainsString('window.', json_encode($settings, JSON_THROW_ON_ERROR));
        $client->request('GET', $original);
        self::assertSelectorTextContains('textarea', 'window.original');
        $client->submitForm('Save script');
        self::assertResponseRedirects();
        $client->restart();
        $client->request('GET', '/hello');
        self::assertSelectorNotExists('[data-scripts]');
        $crawler = $client->request('GET', '/about');
        self::assertSelectorExists('body > script[data-scripts]');
        self::assertSelectorNotExists('img[src=x]');
        self::assertStringContainsString('original', $crawler->filter('[data-scripts]')->attr('data-scripts'));
    }

    public function testExpiredVersionsFailClosedAndDeletionRemovesAllSnapshots(): void
    {
        $client = $this->admin(true);
        $client->request('GET', '/admin/plugins/custom-scripts');
        $client->submitForm('Save script', ['form[name]' => 'Widget', 'form[code]' => 'window.original = true;']);
        $client->followRedirect();
        $original = '';
        for ($i = 1; $i <= 6; ++$i) {
            $client->submitForm('Save script', ['form[code]' => 'window.version = '.$i.';']);
            $crawler = $client->followRedirect();
            if (1 === $i) {
                $original = $crawler->filter('a[href*="revision="]')->link()->getUri();
            }
        }
        self::assertSelectorCount(5, 'a[href*="revision="]');
        $count = static fn () => (int) self::getContainer()->get(EntityManagerInterface::class)->getConnection()->fetchOne('SELECT COUNT(*) FROM plugin_custom_script_revisions');
        self::assertSame(6, $count());
        $current = $client->getRequest()->getUri();
        $client->submitForm('Save script', ['form[version]' => '1', 'form[code]' => 'window.stale = true;']);
        self::assertResponseStatusCodeSame(422);
        self::getContainer()->get(EntityManagerInterface::class)->flush();
        self::assertSame(6, $count());
        $client->request('GET', $current);
        self::assertSelectorTextContains('textarea', 'window.version = 6;');
        self::assertSelectorCount(5, 'a[href*="revision="]');
        $client->request('GET', $original);
        self::assertResponseStatusCodeSame(404);
        $client->request('GET', $current);
        $client->submitForm('Delete script and history');
        self::assertResponseRedirects();
        self::assertSame(0, $count());
    }
}
