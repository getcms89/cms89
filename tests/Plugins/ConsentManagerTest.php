<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Analytics\ViewCounts;
use Cms89\Analytics\VisitReports;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PublicScript;
use Cms89\Cms\Plugins\Contracts\PublicScriptProvider;
use Cms89\Cms\Plugins\Contracts\ScriptDisclosure;
use Cms89\Cms\Plugins\Contracts\ScriptPermissions;
use Cms89\Cms\Plugins\UI\Http\LegacyAnalyticsConsent;
use Cms89\Cms\Plugins\UI\Twig\PublicScripts;
use Cms89\Integrations\IntegrationsPlugin;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Asset\Packages;
use Symfony\Component\Console\Tester\CommandTester;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\HttpKernelInterface;
use Symfony\Component\HttpKernel\KernelEvents;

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
            $registry = new PublicScripts($this->plugins, [$provider], $container->get(Packages::class), $container->get(ScriptPermissions::class));
            self::assertSame(['analytics' => 90], $registry->scripts('/about')['identifiers']);
        }
    }

    public function testOlderAnalyticsDisclosuresAreTranslatedWithoutChangingTheManifest(): void
    {
        $this->plugins->enable('consent', 0);
        $this->plugins->enable('integrations', 0);
        $container = self::getContainer();
        foreach ([
            'consent' => 'CMS89 compte les vues pour connaître les pages consultées.',
            'enhanced' => 'CMS89 mesure les pages vues, les sources de trafic et l’activité de lecture.',
            'advanced' => 'CMS89 mesure les pages vues et l’activité de lecture. Avec votre accord, un identifiant aléatoire du navigateur relie vos visites pendant 90 jours maximum.',
        ] as $mode => $translation) {
            $legacy = new PublicScript('Old English name', 'analytics', asset: 'bundles/cms89analytics/view.js', options: ['mode' => $mode]);
            $provider = $this->createStub(PublicScriptProvider::class);
            $provider->method('definition')->willReturn($container->get(IntegrationsPlugin::class)->definition());
            $provider->method('scripts')->willReturn([$legacy]);
            $registry = new PublicScripts($this->plugins, [$provider], $container->get(Packages::class), $container->get(ScriptPermissions::class));
            $scripts = $registry->scripts('/about');
            self::assertSame(hash('sha256', json_encode([$legacy], JSON_THROW_ON_ERROR)), $scripts['revision']);
            $html = $container->get('twig')->render($scripts['consent']['banner'], ['scripts' => $scripts, 'public_locale' => 'fr', 'notices' => []]);
            self::assertStringContainsString($translation, $html);
            self::assertStringNotContainsString('Old English name', $html);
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
            self::assertSelectorTextContains('[data-privacy] [role=alert]', 'optin' === $expected
                ? 'Previous permissions may still apply.'
                : 'Clearing site data can restart optional tools.');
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

    public function testOriginalBasicAnalyticsWithoutAModeStillCountsWithoutConsentManager(): void
    {
        $plugins = $this->createStub(PluginManager::class);
        $plugins->method('isEnabled')->willReturn(true);
        $plugins->method('settings')->willReturn([]);
        $listener = new LegacyAnalyticsConsent($plugins, self::getContainer()->get(ScriptPermissions::class));
        $request = Request::create('/_analytics/page/'.str_repeat('a', 32), 'POST');
        $request->attributes->set('_route', 'analytics_view');
        $event = new RequestEvent($this->client->getKernel(), $request, HttpKernelInterface::MAIN_REQUEST);
        $listener($event);
        self::assertFalse($event->hasResponse(), 'The original Basic controller must receive the request.');
    }

    public function testDisabledManagerLinkLeadsToItsPluginRow(): void
    {
        $this->login();
        $page = $this->client->request('GET', '/admin/plugins/integrations');
        $this->client->click($page->selectLink('Consent Manager is disabled.')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('#plugin-consent');
    }

    public function testAnOlderAnalyticsEndpointCannotBypassTheCurrentPolicy(): void
    {
        $consent = $this->plugins->enable('consent', 0);
        $analytics = $this->plugins->enable('analytics', 0);
        $analytics = $this->plugins->configure('analytics', $analytics->version, ['mode' => 'advanced']);
        $endpoint = $this->client->request('GET', '/about')->filter('meta[name=cms89-view]')->attr('content');
        $consent = $this->plugins->configure('consent', $consent->version, ['policy' => 'silent']);
        $automatic = $this->client->request('GET', '/about')->filter('meta[name=cms89-view]')->attr('content');
        // Simulate the API 4.3 route and a controller that knows nothing about consent.
        self::getContainer()->get('event_dispatcher')->addListener(KernelEvents::REQUEST, static function (RequestEvent $event): void {
            $attributes = $event->getRequest()->attributes;
            if ('analytics_view' === $attributes->get('_route')) {
                $attributes->remove('_cms89_checks_consent');
                $attributes->set('_controller', static fn () => new Response(null, 204, ['X-Legacy-Counted' => '1']));
            }
        }, 5);
        $request = function (bool $expected, ?string $url = null) use ($endpoint): void {
            $this->client->request('POST', $url ?? $endpoint, ['_cms89_checks_consent' => true], server: ['HTTP_X_CMS89_VIEW' => '1']);
            self::assertResponseStatusCodeSame(204);
            self::assertSame($expected, $this->client->getResponse()->headers->has('X-Legacy-Counted'));
        };
        $request(true, $automatic);
        $consent = $this->plugins->configure('consent', $consent->version, ['policy' => 'optin']);
        $request(false, $automatic);
        $request(true);
        $consent = $this->plugins->configure('consent', $consent->version, ['analytics' => false]);
        $request(false);
        $consent = $this->plugins->configure('consent', $consent->version, ['analytics' => true]);
        $request(true);
        $this->plugins->disable('consent', $consent->version);
        $request(false);
        $this->plugins->configure('analytics', $analytics->version, ['mode' => 'basic']);
        $request(true);
    }

    public function testSwitchingToOptInStopsAutomaticViewsAndEngagementFromOpenTabs(): void
    {
        $consent = $this->plugins->enable('consent', 0);
        $analytics = $this->plugins->enable('analytics', 0);
        $counts = self::getContainer()->get(ViewCounts::class);
        $country = ['GEOIP_COUNTRY_CODE' => 'FR'];
        $headers = $country + ['HTTP_X_CMS89_VIEW' => '1', 'HTTP_USER_AGENT' => 'Mozilla/5.0'];
        $total = 0;
        foreach (['silent' => ['policy' => 'optin'], 'optout' => ['policy' => 'optout', 'optinCountries' => 'FR']] as $initial => $policy) {
            foreach (['consent', 'enhanced', 'advanced'] as $mode) {
                $analytics = $this->plugins->configure('analytics', $analytics->version, ['mode' => $mode]);
                $consent = $this->plugins->configure('consent', $consent->version, ['policy' => $initial]);
                $page = $this->client->request('GET', '/about', server: $country);
                $endpoint = $page->filter('meta[name=cms89-view]')->attr('content');
                $view = $headers + match ($mode) {
                    'consent' => ['HTTP_X_CMS89_CONSENT' => '1'],
                    'enhanced' => ['HTTP_X_CMS89_SOURCE' => 'Direct or unknown'],
                    'advanced' => ['HTTP_X_CMS89_SOURCE' => 'Direct or unknown', 'HTTP_X_CMS89_ADVANCED' => '1'],
                };
                $this->client->request('POST', $endpoint, server: $view);
                $day = $this->client->getResponse()->headers->get('X-CMS89-Day');
                self::assertSame(++$total, $counts->report(7)['current']['all']);

                $consent = $this->plugins->configure('consent', $consent->version, $policy);
                $this->client->request('POST', $endpoint, server: $view);
                self::assertResponseStatusCodeSame(204);
                self::assertFalse($this->client->getResponse()->headers->has('X-CMS89-Day'));
                if ('consent' !== $mode) {
                    self::assertNotNull($day);
                    $this->client->request('POST', $endpoint, server: $view + ['HTTP_X_CMS89_ENGAGEMENT' => '4,64,1,1', 'HTTP_X_CMS89_DAY' => $day]);
                    self::assertResponseStatusCodeSame(204);
                    self::assertEmpty($counts->report(7)['metrics']['depth'] ?? []);
                }
                self::assertSame($total, $counts->report(7)['current']['all']);

                // A fresh opt-in page can still count a granted view without a browser ID.
                $fresh = $this->client->request('GET', '/about', server: $country);
                self::assertSelectorExists('script[data-policy="optin"]');
                $this->client->request('POST', $fresh->filter('meta[name=cms89-view]')->attr('content'), server: $view);
                self::assertSame(++$total, $counts->report(7)['current']['all']);
            }
        }
    }

    public function testPolicyChangesStopExistingTabsAndLiveReportsButKeepHistory(): void
    {
        $consent = $this->plugins->enable('consent', 0);
        $analytics = $this->plugins->enable('analytics', 0);
        $analytics = $this->plugins->configure('analytics', $analytics->version, ['mode' => 'advanced']);
        $counts = self::getContainer()->get(ViewCounts::class);
        $endpoint = $this->client->request('GET', '/about')->filter('meta[name=cms89-view]')->attr('content');
        $headers = [
            'HTTP_X_CMS89_VIEW' => '1', 'HTTP_X_CMS89_ADVANCED' => '1', 'HTTP_X_CMS89_CONSENT' => '1',
            'HTTP_X_CMS89_VISITOR' => str_repeat('a', 32), 'HTTP_X_CMS89_SOURCE' => 'Direct or unknown',
            'HTTP_USER_AGENT' => 'Mozilla/5.0',
        ];
        $this->client->request('POST', $endpoint, server: $headers);
        $day = $this->client->getResponse()->headers->get('X-CMS89-Day');
        self::assertNotNull($day);
        self::assertSame(1, $counts->report(7)['visits']['recent']);
        $visits = self::getContainer()->get(VisitReports::class);
        $quietWeek = $counts->today()->modify('+8 days');
        self::assertSame(0, $visits->overview($quietWeek)['visitors']);

        foreach (['blocked', 'disabled'] as $state) {
            $consent = $this->plugins->configure('consent', $consent->version, ['analytics' => 'blocked' !== $state]);
            if ('disabled' === $state) {
                $this->plugins->disable('consent', $consent->version);
            }
            foreach (['consent', 'enhanced', 'advanced'] as $mode) {
                $analytics = $this->plugins->configure('analytics', $analytics->version, ['mode' => $mode]);
                $this->client->request('POST', $endpoint, server: $headers);
                self::assertResponseStatusCodeSame(204);
                self::assertFalse($this->client->getResponse()->headers->has('X-CMS89-Day'));
                $this->client->request('POST', $endpoint, server: ['HTTP_X_CMS89_ENGAGEMENT' => '4,64,1,1', 'HTTP_X_CMS89_DAY' => $day] + $headers);
                self::assertResponseStatusCodeSame(204);
                $report = $counts->report(7);
                self::assertSame(1, $report['current']['all']);
                self::assertEmpty($report['metrics']['depth'] ?? []);
                self::assertNull($report['visits']['recent']);
            }
            self::assertNull($visits->overview($quietWeek)['visitors']);
            self::assertSame(1, $visits->overview($counts->today())['visitors']);
        }

        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.analytics', 'Counting is paused.');
        self::assertSelectorNotExists('[data-recent]');
        $this->client->request('GET', '/admin/plugins/analytics/recent');
        self::assertResponseStatusCodeSame(404);
        $this->client->request('GET', '/admin');
        self::assertSelectorExists('.desk-analytics');
        self::assertSelectorTextNotContains('.desk-analytics', 'Identified in last 5 min');
    }

    public function testHybridTotalsAndOptionalDetailsAreSeparateRequests(): void
    {
        $plugin = $this->plugins->enable('analytics', 0);
        self::assertSame('hybrid', $plugin->settings['mode']);
        self::assertSame(365, $plugin->settings['retention']);
        $counts = self::getContainer()->get(ViewCounts::class);
        $page = $this->client->request('GET', '/about');
        self::assertSelectorExists('#cms89-page-counts [data-count-toggle]');
        self::assertSelectorNotExists('[data-privacy], [data-scripts]');
        $view = $page->filter('script[data-count-scope]')->attr('data-view');
        $details = $page->filter('meta[name=cms89-view]')->attr('content');
        self::assertSame($view.'/details', $details);
        $base = ['HTTP_X_CMS89_VIEW' => '1', 'HTTP_USER_AGENT' => 'Mozilla/5.0'];
        $post = function (string $url, array $headers = []) use ($base): ?string {
            $this->client->request('POST', $url, server: $headers + $base);
            self::assertResponseStatusCodeSame(204);

            return $this->client->getResponse()->headers->get('X-CMS89-Day');
        };
        $day = $counts->today()->format('Y-m-d');
        $grant = [
            'HTTP_X_CMS89_ADVANCED' => '1', 'HTTP_X_CMS89_SOURCE' => 'Direct or unknown',
            'HTTP_X_CMS89_VISITOR' => str_repeat('a', 32), 'HTTP_X_CMS89_DAY' => $day,
            'HTTP_X_CMS89_EVENT' => str_repeat('b', 32),
        ];
        self::assertNull($post($view, ['HTTP_SEC_FETCH_SITE' => 'cross-site']));
        self::assertSame($day, $post($view));
        self::assertNull($post($details, $grant));
        self::assertSame(1, $counts->report(7)['current']['all']);
        self::assertEmpty($counts->report(7)['metrics']);
        self::assertEmpty($counts->report(7)['visits']);

        $manager = $this->plugins->enable('consent', 0);
        $page = $this->client->request('GET', '/about');
        self::assertSelectorExists('script[data-policy="optin"]');
        self::assertSelectorTextContains('[data-privacy]', 'counts page views even if you decline');
        self::assertSelectorTextContains('[data-privacy]', 'random browser ID');
        self::assertSame($view, $page->filter('script[data-view]')->attr('data-view'));
        self::assertNull($post($view, $grant));
        self::assertNull($post($details, ['HTTP_X_CMS89_DAY' => ''] + $grant));
        self::assertNull($post($details, ['HTTP_X_CMS89_DAY' => '2000-01-01'] + $grant));
        self::assertNull($post($details, ['HTTP_X_CMS89_VISITOR' => ''] + $grant));
        self::assertNull($post($details, ['HTTP_X_CMS89_EVENT' => ''] + $grant));
        self::assertNull($post($details, ['HTTP_X_CMS89_EVENT' => 'bogus'] + $grant));
        $engagement = ['HTTP_X_CMS89_ENGAGEMENT' => '4,64,1,1', 'HTTP_X_CMS89_DAY' => $day, 'HTTP_X_CMS89_EVENT' => $grant['HTTP_X_CMS89_EVENT']];
        $post($details, $engagement);
        self::assertEmpty($counts->report(7)['metrics']);
        self::assertSame($day, $post($details, $grant));
        self::assertNull($post($details, $grant));
        // A newly generated key must not turn a single page view into two visits either.
        self::assertNull($post($details, ['HTTP_X_CMS89_EVENT' => str_repeat('c', 32)] + $grant));
        $post($details, $engagement);
        $post($details, $engagement);
        $report = $counts->report(7);
        self::assertSame(1, $report['current']['all']);
        self::assertSame(1, $report['visits']['current']['visitors']);
        self::assertSame(1, $report['visits']['current']['sessions']);
        self::assertSame(1, $report['visits']['current']['views']);
        self::assertSame(1, array_sum($report['metrics']['source']));
        self::assertSame(1, array_sum($report['metrics']['depth']));

        $this->plugins->configure('consent', $manager->version, ['analytics' => false]);
        self::assertSame($day, $post($view));
        self::assertNull($post($details, $grant));
        $post($details, $engagement);
        $paused = $counts->report(7);
        self::assertSame(2, $paused['current']['all']);
        self::assertSame($report['metrics'], $paused['metrics']);
        $this->plugins->configure('analytics', $plugin->version, ['mode' => 'consent']);
        self::assertNull($post($view));
        self::assertNull($post($details, $grant));
        self::assertSame(2, $counts->report(7)['current']['all']);
    }

    public function testHybridDistinguishesReloadsFromRepeatedDeliveryWithSeveralViewsAvailable(): void
    {
        $this->plugins->enable('analytics', 0);
        $this->plugins->enable('consent', 0);
        $page = $this->client->request('GET', '/about');
        $view = $page->filter('script[data-count-scope]')->attr('data-view');
        $headers = ['HTTP_X_CMS89_VIEW' => '1', 'HTTP_USER_AGENT' => 'Mozilla/5.0'];
        $this->client->request('POST', $view, server: $headers);
        $this->client->request('POST', $view, server: $headers);
        $day = $this->client->getResponse()->headers->get('X-CMS89-Day');
        self::assertNotNull($day);
        $headers += [
            'HTTP_X_CMS89_SOURCE' => 'Reddit', 'HTTP_X_CMS89_DAY' => $day,
            'HTTP_X_CMS89_VISITOR' => str_repeat('a', 32),
        ];
        foreach (['b', 'c'] as $key) {
            $detail = $headers + ['HTTP_X_CMS89_EVENT' => str_repeat($key, 32)];
            $this->client->request('POST', $view.'/details', server: $detail);
            self::assertResponseHeaderSame('X-CMS89-Day', $day);
            $this->client->request('POST', $view.'/details', server: $detail);
            self::assertFalse($this->client->getResponse()->headers->has('X-CMS89-Day'));
        }
        $report = self::getContainer()->get(ViewCounts::class)->report(7);
        self::assertSame(2, $report['current']['all']);
        self::assertSame(2, $report['visits']['current']['views']);
        self::assertSame(1, $report['visits']['current']['visitors']);
        self::assertSame(1, $report['visits']['current']['sessions']);
        self::assertSame(2, $report['metrics']['source']['Reddit']);
    }

    public function testHybridDescribesCurrentSettingsSeparatelyFromOlderAnalytics(): void
    {
        $this->plugins->enable('consent', 0);
        $plugin = $this->plugins->enable('analytics', 0);
        $previous = $this->plugins->configure('analytics', $plugin->version, ['mode' => 'enhanced']);
        $this->plugins->configure('analytics', $previous->version, ['mode' => 'hybrid']);
        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.analytics', 'Hybrid currently counts views');
        self::assertSelectorTextContains('.analytics', 'Earlier data may reflect different settings.');
        $this->client->request('GET', '/admin/plugins/analytics/settings');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.plugin-workspace', 'If browser storage is unreadable, CMS89 Analytics pauses in every mode');
        self::assertSelectorTextNotContains('.plugin-workspace', 'Without browser storage only audience');
    }

    public function testLegacyBasicAndSavedAdvancedSettingsSurviveUpgrades(): void
    {
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $state = new \Cms89\Cms\Plugins\Domain\PluginState('analytics');
        $state->setEnabled(true);
        $em->persist($state);
        $em->flush();
        $this->plugins->enable('consent', 0);
        $plugin = $this->plugins->get('analytics');
        self::assertSame('basic', $plugin->settings['mode']);
        self::assertSame(0, $plugin->settings['retention']);
        $this->client->request('GET', '/about');
        self::assertSelectorExists('script[data-count-scope][data-view]');
        self::assertSelectorNotExists('meta[name=cms89-view], [data-privacy]');
        $plugin = $this->plugins->configure('analytics', $plugin->version, ['mode' => 'advanced']);
        $disabled = $this->plugins->disable('analytics', $plugin->version);
        $this->plugins->enable('analytics', $disabled->version);
        self::assertSame('advanced', $this->plugins->settings('analytics')['mode']);
        $this->client->request('GET', '/about');
        self::assertSelectorNotExists('script[data-count-scope][data-view]');
        self::assertSelectorExists('#cms89-page-counts[data-optional-only]');
        self::assertSelectorTextContains('#cms89-page-counts', 'CMS89 Analytics preferences');
        self::assertSelectorTextNotContains('#cms89-page-counts', 'You stopped');
        self::assertSelectorExists('[data-privacy]');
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
        $crawler = $this->client->request('GET', '/about');
        self::assertSelectorNotExists('[data-privacy]');
        self::assertSelectorExists('script[data-view]');
        self::assertStringNotContainsString('G-ABC12345', $this->client->getResponse()->getContent());
        self::assertStringContainsString('pa-XYZ.js', $this->client->getResponse()->getContent());
        $this->client->request('POST', $crawler->filter('script[data-view]')->attr('data-view'), server: ['HTTP_X_CMS89_VIEW' => '1']);
        self::assertSame(1, self::getContainer()->get(ViewCounts::class)->report(7)['current']['all']);
    }
}
