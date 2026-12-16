<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PublicScript;
use Cms89\Cms\Plugins\Contracts\PublicScriptProvider;
use Cms89\Cms\Plugins\Contracts\ScriptDisclosure;
use Cms89\Cms\Plugins\UI\Twig\PublicScripts;
use Cms89\Consent\ConsentPlugin;
use Cms89\Integrations\IntegrationsPlugin;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Asset\Packages;
use Symfony\Component\Console\Tester\CommandTester;

#[Group('database')]
final class ConsentManagerTest extends WebTestCase
{
    private KernelBrowser $client;
    private PluginManager $plugins;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->client->disableReboot();
        $this->client->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $container = self::getContainer();
        TestDatabase::reset($container->get(EntityManagerInterface::class));
        $this->plugins = $container->get(PluginManager::class);
        $page = new Page('About', 'about', 'About us.');
        $page->publish();
        $container->get(PageRepository::class)->save($page);
    }

    private function login(string $role = 'admin'): void
    {
        self::getContainer()->get(ManageUsers::class)->create('owner@example.test', 'test-password-123', $role);
        $this->client->request('GET', '/login');
        $this->client->submitForm('Sign in', ['_username' => 'owner@example.test', '_password' => 'test-password-123']);
    }

    private function integration(): void
    {
        $integration = $this->plugins->enable('integrations', 0);
        $this->plugins->configure('integrations', $integration->version, ['googleEnabled' => true, 'google' => 'G-ABC12345']);
    }

    public function testUpgradeIsExplicitAndDoesNotOverwriteDeliberateDisabling(): void
    {
        $command = new CommandTester((new Application(self::$kernel))->find('cms89:consent:migrate'));
        $command->execute([]);
        self::assertFalse($this->plugins->isEnabled('consent'));
        $this->integration();
        $this->client->request('GET', '/about');
        self::assertSelectorNotExists('[data-privacy], [data-scripts]');
        self::assertStringNotContainsString('G-ABC12345', $this->client->getResponse()->getContent());
        $command->execute([]);
        $command->assertCommandIsSuccessful();
        self::assertTrue($this->plugins->isEnabled('consent'));
        $crawler = $this->client->request('GET', '/about');
        self::assertSelectorExists('script[data-policy="optin"][data-days="90"]');
        self::assertSelectorExists('[data-privacy][data-position="bottom"][data-palette="site"]');
        self::assertSelectorTextContains('[data-privacy]', 'Google Analytics');
        $old = new PublicScript('Google Analytics', 'analytics', asset: 'bundles/cms89integrations/tracker.js',
            options: ['provider' => 'google', 'value' => 'G-ABC12345']);
        self::assertSame(hash('sha256', json_encode([$old], JSON_THROW_ON_ERROR)), $crawler->filter('[data-privacy]')->attr('data-privacy'));
        $this->plugins->disable('consent', $this->plugins->get('consent')->version);
        $command->execute([]);
        $this->client->request('GET', '/about');
        self::assertSelectorNotExists('[data-privacy], [data-scripts]');
    }

    public function testOlderAdvancedPluginAndCompetingIdentifierLimits(): void
    {
        $this->plugins->enable('consent', 0);
        $this->plugins->enable('integrations', 0);
        $legacy = new PublicScript('Advanced', 'analytics', asset: 'bundles/cms89analytics/view.js', options: ['mode' => 'advanced']);
        $other = new PublicScript('Longer', 'analytics', javascript: 'window.extra = true;',
            disclosure: new ScriptDisclosure('Additional tool', 'test', identifierDays: 365));
        $container = self::getContainer();
        foreach ([[$legacy], [$legacy, $other], [$other, $legacy]] as $scripts) {
            $provider = $this->createStub(PublicScriptProvider::class);
            $provider->method('definition')->willReturn($container->get(IntegrationsPlugin::class)->definition());
            $provider->method('scripts')->willReturn($scripts);
            $registry = new PublicScripts($this->plugins, [$provider, $container->get(ConsentPlugin::class)], $container->get(Packages::class));
            self::assertSame(['analytics' => 90], $registry->scripts('/about')['identifiers']);
        }
    }

    public function testOnlyAdminsCanChangePolicy(): void
    {
        $this->login('editor');
        $this->client->request('GET', '/admin/plugins/consent');
        self::assertResponseStatusCodeSame(403);
    }

    public function testSettingsAndServerSideRegionalRules(): void
    {
        $this->integration();
        $this->plugins->enable('consent', 0);
        $this->login();
        $this->client->request('GET', '/admin/plugins/consent');
        self::assertResponseIsSuccessful();
        $this->client->submitForm('Save consent settings', [
            'form[days]' => '30', 'form[policy]' => 'optout', 'form[silentCountries]' => 'us, CA',
            'form[optinCountries]' => 'fr', 'form[privacyUrl]' => '/privacy', 'form[message]' => 'Your <choices>',
            'form[position]' => 'top', 'form[theme]' => 'dark',
        ]);
        self::assertResponseRedirects('/admin/plugins/consent', 303);
        $this->client->restart();
        foreach (['US' => 'silent', 'CA' => 'silent', 'FR' => 'optin', 'GB' => 'optout', '' => 'optin', '??' => 'optin'] as $country => $expected) {
            $this->client->request('GET', '/about', server: ['GEOIP_COUNTRY_CODE' => $country, 'HTTP_GEOIP_COUNTRY_CODE' => 'US']);
            self::assertResponseIsSuccessful();
            self::assertTrue($this->client->getResponse()->headers->hasCacheControlDirective('no-store'));
            self::assertSelectorExists('script[data-policy="'.$expected.'"][data-days="30"]');
            self::assertSelectorExists('[data-privacy][data-position="top"][data-palette="dark"]');
            self::assertSelectorTextContains('[data-privacy]', 'Your <choices>');
            self::assertSelectorExists('dialog a[href="/privacy"]');
        }
    }

    public function testInvalidCountryRulesAndUnsafeLinksAreRejected(): void
    {
        $this->login();
        foreach ([
            ['form[optinCountries]' => 'fr', 'form[silentCountries]' => 'FR'],
            ['form[optoutCountries]' => 'not-a-country'],
            ['form[privacyUrl]' => '//other.example'],
            ['form[privacyUrl]' => 'javascript:alert(1)'],
        ] as $invalid) {
            $this->client->request('GET', '/admin/plugins/consent');
            $this->client->submitForm('Save consent settings', $invalid);
            self::assertResponseStatusCodeSame(422);
            self::assertSame(0, $this->plugins->get('consent')->version);
        }
    }

    public function testBlockingCategoriesLeavesEssentialAndBasicScriptsAlone(): void
    {
        $this->plugins->enable('analytics', 0);
        $integration = $this->plugins->enable('integrations', 0);
        $this->plugins->configure('integrations', $integration->version, [
            'googleEnabled' => true, 'google' => 'G-ABC12345',
            'plausibleEnabled' => true, 'plausibleConsent' => false, 'plausible' => 'https://plausible.io/js/pa-XYZ.js',
        ]);
        $consent = $this->plugins->enable('consent', 0);
        $this->plugins->configure('consent', $consent->version, ['analytics' => false]);
        $this->client->request('GET', '/about');
        self::assertSelectorNotExists('[data-privacy]');
        self::assertSelectorExists('script[data-view]');
        self::assertStringNotContainsString('G-ABC12345', $this->client->getResponse()->getContent());
        self::assertStringContainsString('pa-XYZ.js', $this->client->getResponse()->getContent());
    }
}
