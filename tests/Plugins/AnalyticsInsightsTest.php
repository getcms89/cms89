<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\ConfiguresAi;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Analytics\AnalyticsCollection;
use Cms89\Analytics\Domain\DetailReceipt;
use Cms89\Analytics\Domain\Insight;
use Cms89\Analytics\Domain\InsightResult;
use Cms89\Analytics\InsightProvider;
use Cms89\Analytics\Insights;
use Cms89\Analytics\ViewCounts;
use Cms89\Analytics\VisitRecorder;
use Cms89\Analytics\VisitReports;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\Contracts\PostReferences;
use Cms89\Cms\Content\Contracts\PublishedPageTitles;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PublicScript;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\LockWaitTimeoutException;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Clock\ClockInterface;
use Symfony\Component\Clock\MockClock;
use Symfony\Component\Console\Tester\CommandTester;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\PersistingStoreInterface;

#[Group('database')]
final class AnalyticsInsightsTest extends WebTestCase
{
    use ConfiguresAi;

    private KernelBrowser $client;
    private Page $page;

    protected function setUp(): void
    {
        $this->client = self::createClient();
        $this->client->disableReboot();
        $this->client->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $container = self::getContainer();
        TestDatabase::reset($container->get(EntityManagerInterface::class));
        $this->useAiFixtures();
        $container->get(ManageUsers::class)->create('owner@example.test', 'test-password-123', 'admin');
        $this->page = new Page('Visible topic', 'about', 'Do not share this page body.');
        $this->page->publish();
        $container->get(PageRepository::class)->save($this->page);
        $container->get(PluginManager::class)->enable('analytics', 0);
        $container->get(PluginManager::class)->enable('consent', 0);
    }

    private function login(): void
    {
        $this->client->request('GET', '/login');
        $this->client->submitForm('Sign in', ['_username' => 'owner@example.test', '_password' => 'test-password-123']);
    }

    public function testUnchangedCollectionPreservesTheExistingConsentRevision(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $revision = function (string $mode, string $referrers = '') use ($plugins): string {
            $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => $mode, 'referrers' => $referrers]);

            return $this->client->request('GET', '/about')->filter('[data-privacy]')->attr('data-privacy');
        };
        foreach (['consent' => 'CMS89 page views', 'enhanced' => 'CMS89 audience and engagement'] as $mode => $name) {
            $old = new PublicScript($name, 'analytics', position: 'footer', asset: 'bundles/cms89analytics/view.js',
                options: ['mode' => $mode, 'campaigns' => '']);
            $expected = hash('sha256', json_encode([$old], JSON_THROW_ON_ERROR));
            self::assertSame($expected, $revision($mode));
            if ('consent' === $mode) {
                self::assertSame($expected, $revision($mode, 'news.example'));
            } else {
                self::assertNotSame($expected, $revision($mode, 'news.example'));
            }
            self::assertNotSame($expected, $revision('advanced'));
        }
    }

    public function testLockStoreFailureStillCountsTheViewAndAcceptsEngagement(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $counts = $container->get(ViewCounts::class);
        $store = $this->createStub(PersistingStoreInterface::class);
        $store->method('save')->willThrowException(new \RuntimeException('Lock store offline.'));
        $recorder = new VisitRecorder($counts, $db, new LockFactory($store), 'test');
        $id = $this->page->getId();
        $day = $recorder->record('page', $id, ['source' => ['Reddit', 1]], bin2hex(random_bytes(16)));
        self::assertSame($counts->today()->format('Y-m-d'), $day);
        $counts->record('page', $id, ['depth' => ['50%', 1]], $day);
        $report = $counts->report(1);
        self::assertSame(1, $report['current']['all']);
        self::assertSame(1, $report['metrics']['source']['Reddit']);
        self::assertSame(1, $report['metrics']['depth']['50%']);
        self::assertSame([], $report['visits']);
    }

    public function testLockStoreFailureDuringRefreshOrReleaseDoesNotLoseOrDuplicateViews(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $counts = $container->get(ViewCounts::class);
        $id = $this->page->getId();
        foreach (['putOffExpiration', 'delete'] as $method) {
            $store = $this->createStub(PersistingStoreInterface::class);
            $store->method($method)->willThrowException(new \RuntimeException('Lock store offline.'));
            $store->method('exists')->willThrowException(new \RuntimeException('Lock store still offline.'));
            $recorder = new VisitRecorder($counts, $db, new LockFactory($store), 'test');
            $day = $recorder->record('page', $id, [], bin2hex(random_bytes(16)));
            self::assertSame($counts->today()->format('Y-m-d'), $day);
        }
        $report = $counts->report(1);
        self::assertSame(2, $report['current']['all']);
        self::assertSame(1, $report['visits']['current']['views']);
    }

    public function testSlowWritesDoNotMoveTheSessionTimestampPastTimeoutOrMidnight(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $time = new MockClock('2026-10-12 23:30:00 UTC');
        $clock = $this->createStub(ClockInterface::class);
        $clock->method('now')->willReturnCallback(static function () use ($time) {
            $instant = $time->now();
            if ('23:59:59' === $instant->format('H:i:s')) {
                $time->sleep(2);
            }

            return $instant;
        });
        $counts = new ViewCounts($db, $container->get(SiteConfiguration::class), $container->get(PostReferences::class),
            $container->get(PublishedPageTitles::class), $clock);
        $recorder = new VisitRecorder($counts, $db, $container->get(LockFactory::class), 'test');
        $browser = bin2hex(random_bytes(16));
        $recorder->record('page', $this->page->getId(), [], $browser);
        $time->sleep(VisitRecorder::TIMEOUT - 1);
        $expected = $time->now()->getTimestamp();
        $recorder->record('page', $this->page->getId(), [], $browser);
        self::assertSame(1, (int) $db->fetchOne('SELECT COUNT(DISTINCT session_id) FROM plugin_analytics_visits'));
        self::assertSame($expected, (int) $db->fetchOne('SELECT MAX(last_seen) FROM plugin_analytics_visits'));
    }

    public function testEnhancedCountsRequireNewScriptAndKeepOnlyAllowedBuckets(): void
    {
        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics/settings');
        self::assertSelectorTextContains('.plugin-workspace', 'including “Basic · follow Consent Manager”, require a consent provider');
        self::assertResponseIsSuccessful();
        $this->client->submitForm('Save analytics settings', ['form[mode]' => 'enhanced', 'form[campaigns]' => 'Newsletter, NEWSLETTER', 'form[retention]' => '90']);
        self::assertResponseRedirects();
        $crawler = $this->client->request('GET', '/admin/plugins/analytics/settings');
        $data = $crawler->selectButton('Save analytics settings')->form()->getPhpValues();
        unset($data['form']['mode']);
        $this->client->request('POST', '/admin/plugins/analytics/settings', $data);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('enhanced', self::getContainer()->get(PluginManager::class)->settings('analytics')['mode']);
        self::assertSame('newsletter', self::getContainer()->get(PluginManager::class)->settings('analytics')['campaigns']);
        $this->client->restart();
        $this->client->request('GET', '/about');
        self::assertSelectorNotExists('script[data-view]');
        self::assertSelectorExists('meta[name=cms89-view]');
        self::assertSelectorTextContains('[data-privacy]', 'CMS89 measures page views, traffic sources and reading activity');
        $endpoint = '/_analytics/page/'.$this->page->getId();
        $headers = ['HTTP_X_CMS89_VIEW' => '1', 'HTTP_USER_AGENT' => 'Mozilla Android Mobile Firefox/126.0', 'GEOIP_COUNTRY_CODE' => 'FR'];
        $this->client->request('POST', $endpoint, server: $headers + ['HTTP_X_CMS89_SOURCE' => 'Reddit', 'HTTP_X_CMS89_CAMPAIGN' => 'NewsLetter']);
        $day = $this->client->getResponse()->headers->get('X-CMS89-Day');
        self::assertSame(self::getContainer()->get(ViewCounts::class)->today()->format('Y-m-d'), $day);
        foreach ([
            [],
            ['HTTP_X_CMS89_SOURCE' => 'private.example', 'HTTP_X_CMS89_CAMPAIGN' => 'private'],
            ['HTTP_X_CMS89_ENGAGEMENT' => '4,19,1,2', 'HTTP_X_CMS89_DAY' => $day],
            ['HTTP_X_CMS89_ENGAGEMENT' => '99,20,1,1', 'HTTP_X_CMS89_DAY' => $day],
            ['HTTP_X_CMS89_ENGAGEMENT' => '4,99,1,2'],
            ['HTTP_X_CMS89_ENGAGEMENT' => '4,99,1,2', 'HTTP_X_CMS89_DAY' => 'invalid'],
        ] as $extra) {
            $this->client->request('POST', $endpoint, server: $headers + $extra);
            self::assertResponseStatusCodeSame(204);
        }
        $this->login();
        $today = self::getContainer()->get(ViewCounts::class)->today()->format('Y-m-d');
        $url = '/admin/plugins/analytics/page/'.$this->page->getId();
        $this->client->request('GET', $url.'?from='.$today.'&to='.$today);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('.analytics-totals dd', '2');
        self::assertSelectorTextContains('#engagement', '19 seconds');
        self::assertSelectorTextContains('#engagement', '2 outbound clicks');
        foreach (['FR', 'Mobile', 'Android', 'Firefox', 'newsletter', 'Reddit', 'Direct or unknown'] as $label) {
            self::assertSelectorTextContains('#audience', $label);
        }
        self::assertSame(0, (int) self::getContainer()->get(EntityManagerInterface::class)->getConnection()->fetchOne("SELECT COUNT(*) FROM plugin_analytics_metrics WHERE bucket LIKE '%private%'"));
        $this->client->request('GET', $url.'?from=2020-01-01&to='.$today);
        self::assertResponseStatusCodeSame(404);
        $this->client->request('GET', $url.'?from=2026-02-31&to='.$today);
        self::assertResponseStatusCodeSame(404);
    }

    public function testAdvancedViewsNeedConsentAndOnlyAdminsCanSeeBrowserTotals(): void
    {
        $container = self::getContainer();
        $plugins = $container->get(PluginManager::class);
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $endpoint = '/_analytics/page/'.$this->page->getId();
        $visitor = bin2hex(random_bytes(16));
        $headers = ['HTTP_X_CMS89_VIEW' => '1', 'HTTP_X_CMS89_SOURCE' => 'Google', 'HTTP_X_CMS89_VISITOR' => $visitor,
            'HTTP_X_CMS89_ADVANCED' => '1', 'HTTP_X_CMS89_REFERRAL' => 'news.example', 'HTTP_ACCEPT_LANGUAGE' => 'fr-FR, en;q=0.8'];
        foreach (['basic', 'enhanced'] as $mode) {
            $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => $mode]);
            $this->client->request('POST', $endpoint, server: $headers);
            self::assertResponseStatusCodeSame(204);
            self::assertSame(0, (int) $db->fetchOne('SELECT COUNT(*) FROM plugin_analytics_visits'));
        }
        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics/settings');
        $this->client->submitForm('Save analytics settings', ['form[mode]' => 'advanced', 'form[referrers]' => 'https://news.example/private']);
        self::assertResponseStatusCodeSame(422);
        $this->client->submitForm('Save analytics settings', ['form[mode]' => 'advanced', 'form[referrers]' => 'News.example, blog.test']);
        self::assertResponseRedirects();
        $this->client->request('POST', $endpoint, server: $headers);
        self::assertSame(0, (int) $db->fetchOne('SELECT COUNT(*) FROM plugin_analytics_visits'));
        $this->client->restart();
        $this->client->request('GET', '/admin/plugins/analytics/recent');
        self::assertResponseRedirects();
        $this->client->request('GET', '/about');
        self::assertSelectorExists('script[data-identifiers*="analytics"]');
        self::assertSelectorTextContains('[data-privacy]', 'random browser ID');
        self::assertSelectorTextContains('#privacy-banner', 'up to 90 days');
        self::assertSelectorExists('#privacy-banner[data-category="analytics"]:not([open])');
        self::assertSelectorTextSame('[data-reject]', 'Decline');
        self::assertSelectorTextSame('[data-accept]', 'Allow analytics');
        self::assertSelectorNotExists('#privacy-banner input, [data-save], [data-customize]');
        self::assertSelectorNotExists('script[data-view]');
        $before = $container->get(ViewCounts::class)->report(7)['current']['all'];
        foreach ([['HTTP_X_CMS89_ADVANCED' => '0'], ['HTTP_SEC_FETCH_SITE' => 'cross-site'], ['HTTP_USER_AGENT' => 'crawler']] as $invalid) {
            $this->client->request('POST', $endpoint, server: $invalid + $headers);
        }
        self::assertSame($before, $container->get(ViewCounts::class)->report(7)['current']['all']);
        $this->client->request('POST', $endpoint, server: ['HTTP_X_CMS89_VISITOR' => 'bad', 'HTTP_X_CMS89_REFERRAL' => 'private.example'] + $headers);
        self::assertSame(0, (int) $db->fetchOne('SELECT COUNT(*) FROM plugin_analytics_visits'));
        $this->client->request('POST', $endpoint, server: $headers);
        $day = $this->client->getResponse()->headers->get('X-CMS89-Day');
        $this->client->request('POST', $endpoint, server: ['HTTP_X_CMS89_ENGAGEMENT' => '4,64,1,1', 'HTTP_X_CMS89_DAY' => $day, 'HTTP_X_CMS89_MINUTES' => '3'] + $headers);
        self::assertResponseStatusCodeSame(204);
        $hash = $db->fetchOne('SELECT browser_id FROM plugin_analytics_visits');
        self::assertNotSame($visitor, $hash);
        self::assertSame(64, strlen($hash));
        $report = $container->get(ViewCounts::class)->report(7);
        self::assertSame($before + 2, $report['current']['all']);
        self::assertSame(1, $report['visits']['current']['views']);
        self::assertSame(['news.example' => 1], $report['metrics']['referral']);
        self::assertGreaterThanOrEqual(1, $report['metrics']['language']['fr']);
        self::assertSame(64, $report['engagement']['current']);
        self::assertStringNotContainsString($hash, json_encode($report, JSON_THROW_ON_ERROR));
        $this->login();
        $this->client->request('GET', '/admin');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.desk-analytics', 'Unique visitors');
        self::assertSelectorNotExists('#analytics-navigation');
        self::assertSelectorExists('.desk-analytics a[href="/admin/plugins/analytics/7"]');
        $this->client->request('GET', '/admin/plugins/analytics');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('#totals', 'Unique visitors');
        self::assertSelectorTextSame('.analytics-totals div:nth-child(2) dd', '1');
        self::assertSelectorTextSame('.analytics-totals div:nth-child(3) dd', '1');
        self::assertSelectorTextContains('#paths', 'Visible topic');
        self::assertSelectorTextContains('#engagement', '3 min');
        self::assertSelectorTextSame('[data-recent]', '1');
        self::assertSelectorTextContains('.analytics-live', 'last 5 min');
        self::assertSelectorCount(3, '#traffic [role="tab"]');
        self::assertSelectorExists('[data-series="views"][aria-selected="true"]');
        self::assertSelectorExists('#daily-views[aria-labelledby="tab-views"]:not([hidden])');
        self::assertSelectorExists('#daily-visitors[aria-labelledby="tab-visitors"][hidden]');
        self::assertSelectorExists('#daily-sessions[aria-labelledby="tab-sessions"][hidden]');
        self::assertSelectorNotExists('#traffic select');
        self::assertSelectorNotExists('.analytics-chart');
        self::assertSelectorNotExists('#traffic details');
        self::assertSelectorTextSame('#traffic .analytics-single tbody tr:last-child td:last-child', '—');
        self::assertSelectorExists('#extension-navigation .sidebar-subitems [aria-current="page"][href="/admin/plugins/analytics"]');
        foreach (['', '/page/'.$this->page->getId()] as $suffix) {
            $this->client->request('GET', '/admin/plugins/analytics'.$suffix.'/recent');
            self::assertResponseIsSuccessful();
            self::assertTrue($this->client->getResponse()->headers->hasCacheControlDirective('no-store'));
            self::assertSame('{"visitors":1}', $this->client->getResponse()->getContent());
        }
        $plugins->disable('analytics', $plugins->get('analytics')->version);
        $this->client->request('GET', '/admin/plugins/analytics/recent');
        self::assertResponseStatusCodeSame(404);
        $this->client->request('GET', '/admin');
        self::assertSelectorNotExists('#analytics-navigation');
        self::assertSelectorNotExists('.desk-analytics');
        $this->client->request('GET', '/admin/plugins');
        self::assertSelectorTextSame('.sidebar-subitems a[href="/admin/plugins/analytics"] .sidebar-off', 'Off');
    }

    public function testSessionsAggregateRepeatedPathsAndExpireAtInactivityOrMidnight(): void
    {
        $container = self::getContainer();
        $plugins = $container->get(PluginManager::class);
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'advanced']);
        $clock = new MockClock('2026-10-12 22:00:00 UTC');
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $pages = $container->get(PublishedPageTitles::class);
        $posts = $container->get(PostReferences::class);
        $reports = new VisitReports($db, $clock, $pages, $posts, $container->get(AnalyticsCollection::class));
        $counts = new ViewCounts($db, $container->get(SiteConfiguration::class), $posts, $pages, $clock, visits: $reports);
        $recorder = new VisitRecorder($counts, $db, $container->get(LockFactory::class), 'test');
        $other = new Page('Next story', 'next', 'Text.');
        $other->publish();
        $container->get(PageRepository::class)->save($other);
        $a = $this->page->getId();
        $b = $other->getId();
        $first = bin2hex(random_bytes(16));
        $second = bin2hex(random_bytes(16));
        $visit = static fn (string $id, string $browser) => $recorder->record('page', $id, ['source' => ['Direct or unknown', 1]], $browser);
        foreach ([$a, $b, $a, $b] as $id) {
            $visit($id, $first);
        }
        $visit($a, $second);
        $report = $counts->report(7);
        $visits = $report['visits'];
        self::assertSame(2, $visits['recent']);
        self::assertSame(2, $visits['current']['visitors']);
        self::assertSame(2, $visits['current']['sessions']);
        self::assertSame(2.5, $visits['current']['pages']);
        self::assertNull($visits['current']['bounce']);
        self::assertSame(2, (int) $visits['paths']['entries'][0]['hits']);
        self::assertSame([], $visits['paths']['exits']);
        self::assertSame('Next story', $visits['paths']['next'][0]['title']);
        self::assertSame(2, (int) $visits['paths']['next'][0]['hits']);
        $clock->sleep(300);
        self::assertSame(0, $reports->recent());
        $clock->sleep(1500);
        self::assertSame(50.0, $counts->report(7)['visits']['current']['bounce']);
        $visit($b, $second);
        $clock->sleep(89 * 60);
        $visit($a, $first);
        $clock->sleep(61);
        $visit($a, $first);
        $visits = $counts->report(2)['visits'];
        self::assertSame(2, $visits['current']['visitors']);
        self::assertSame(2, $visits['current']['returning']);
        self::assertSame(5, $visits['current']['sessions']);
        self::assertSame(4, $visits['current']['exits']);
        self::assertSame(75.0, $visits['current']['bounce']);
        self::assertSame(1, $visits['daily']['2026-10-13']['visitors']);
        self::assertSame(2, $visits['daily']['2026-10-12']['visitors']);
        self::assertSame(4, $counts->report(1)['visits']['previous']['sessions']);
        $detail = $counts->report(2, null, 'page', $b)['visits'];
        self::assertSame(0, $detail['recent']);
        self::assertSame(2, $detail['current']['sessions']);
        self::assertSame('Visible topic', $detail['paths']['next'][0]['title']);
        $clock->sleep(86400);
        $quiet = $counts->report(1)['visits'];
        self::assertSame(0, $quiet['current']['visitors']);
        self::assertNull($quiet['current']['pages']);
        self::assertSame(1, $quiet['previous']['visitors']);
        $clock->sleep(88 * 86400);
        self::assertGreaterThan(0, $counts->prune(0));
        self::assertSame(1, (int) $db->fetchOne('SELECT COUNT(*) FROM plugin_analytics_visits'));
        self::assertSame(8, (int) $db->fetchOne('SELECT SUM(views) FROM plugin_analytics_daily'));
    }

    public function testConcurrentViewsDuringPublicationChecksCountBothAndKeepIdentifiersOutOfAi(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $other = DriverManager::getConnection($db->getParams());
        $site = $container->get(SiteConfiguration::class);
        $posts = $container->get(PostReferences::class);
        $pages = $container->get(PublishedPageTitles::class);
        $clock = new MockClock('2026-10-12 12:00 UTC');
        $id = $this->page->getId();
        $locks = $container->get(LockFactory::class);
        $writer = new ViewCounts($other, $site, $posts, $pages, $clock);
        $titles = $this->createStub(PublishedPageTitles::class);
        $titles->method('publishedTitles')->willReturnCallback(static function (array $ids) use ($writer, $pages, $id): array {
            $result = $pages->publishedTitles($ids);
            $writer->record('page', $id);

            return $result;
        });
        $reader = new ViewCounts($db, $site, $posts, $titles, $clock);
        $recorder = new VisitRecorder($reader, $db, $locks, 'test');
        $sqlite = $db->getDatabasePlatform() instanceof SQLitePlatform;
        if ($sqlite) {
            $db->executeStatement('PRAGMA journal_mode = WAL');
        }
        try {
            for ($i = 0; $i < 5; ++$i) {
                $recorder->record('page', $id, [], bin2hex(random_bytes(16)));
            }
            $reports = new VisitReports($db, $clock, $pages, $posts, $container->get(AnalyticsCollection::class));
            $counts = new ViewCounts($db, $site, $posts, $pages, $clock, visits: $reports);
            $report = $counts->report(7);
            self::assertSame(10, $report['current']['all']);
            self::assertSame(5, $report['visits']['current']['visitors']);
            self::assertSame(5, $report['visits']['current']['new']);
            $facts = $container->get(Insights::class)->facts($report);
            self::assertStringContainsString('5 distinct browsers', array_column($facts, 'value', 'type')['visitors']);
            self::assertSame('totals', array_column($facts, 'target', 'type')['visitors']);
            foreach ($db->fetchAllAssociative('SELECT browser_id, session_id FROM plugin_analytics_visits') as $row) {
                foreach ($row as $identifier) {
                    self::assertStringNotContainsString($identifier, json_encode($facts, JSON_THROW_ON_ERROR));
                }
            }
        } finally {
            $other->close();
            if ($sqlite) {
                $db->executeStatement('PRAGMA journal_mode = MEMORY');
            }
        }
    }

    public function testHybridLocksTheTotalBeforeReadingSessionsWithoutAddingAnotherView(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $counts = $container->get(ViewCounts::class);
        $id = $this->page->getId();
        $today = $counts->today()->format('Y-m-d');
        $receipt = DetailReceipt::forView('page', $id, $today, str_repeat('a', 32));
        self::assertNotNull($receipt);
        self::assertNull($counts->record('page', $id, receipt: $receipt));
        self::assertSame($today, $counts->record('page', $id));
        $other = DriverManager::getConnection($db->getParams());
        $checked = false;
        try {
            $onView = static function () use ($db, $other, &$checked): void {
                if ($db->getDatabasePlatform() instanceof SQLitePlatform) {
                    $other->executeStatement('PRAGMA busy_timeout = 0');
                    try {
                        $other->executeStatement('BEGIN IMMEDIATE');
                        $other->executeStatement('ROLLBACK');
                        self::fail('A second SQLite writer could invalidate the session snapshot.');
                    } catch (LockWaitTimeoutException) {
                        // The second connection must wait until the first writer commits.
                    }
                }
                $checked = true;
            };
            self::assertSame($today, $counts->record('page', $id, onView: $onView, receipt: $receipt));
            self::assertTrue($checked);
            self::assertSame(1, (int) $db->fetchOne('SELECT SUM(views) FROM plugin_analytics_daily'));
        } finally {
            $other->close();
        }
    }

    public function testHybridReceiptsRollBackWithWritesAndExpireAfterTheSampleWindow(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $clock = new MockClock('2026-10-12 12:00 UTC');
        $counts = new ViewCounts($db, $container->get(SiteConfiguration::class), $container->get(PostReferences::class),
            $container->get(PublishedPageTitles::class), $clock);
        $id = $this->page->getId();
        $day = $counts->record('page', $id);
        self::assertNotNull($day);
        $event = bin2hex(random_bytes(16));
        $receipt = DetailReceipt::forView('page', $id, $day, $event);
        self::assertNotNull($receipt);
        $metrics = ['source' => ['Reddit', 1]];
        try {
            $counts->record('page', $id, $metrics, onView: static fn () => throw new \RuntimeException('visit failed'), receipt: $receipt);
            self::fail('Expected the visit transaction to roll back.');
        } catch (\RuntimeException $error) {
            self::assertSame('visit failed', $error->getMessage());
        }
        self::assertSame($day, $counts->record('page', $id, $metrics, receipt: $receipt));
        self::assertSame($receipt->digest, $db->fetchOne('SELECT digest FROM plugin_analytics_receipts'));
        self::assertStringNotContainsString($event, $receipt->digest);
        $clock->sleep(86400);
        self::assertSame(0, $counts->prune(90));
        self::assertNull($counts->record('page', $id, $metrics, receipt: $receipt));
        $sample = ['depth' => ['100%', 1]];
        self::assertSame($day, $counts->record('page', $id, $sample, $day, receipt: $receipt));
        self::assertNull($counts->record('page', $id, $sample, $day, receipt: $receipt));
        $clock->sleep(86400);
        self::assertSame(1, $counts->prune(0));
        self::assertSame(0, (int) $db->fetchOne('SELECT COUNT(*) FROM plugin_analytics_receipts'));
        self::assertSame(1, (int) $db->fetchOne('SELECT SUM(views) FROM plugin_analytics_daily'));
    }

    public function testDeclinesIncludeContentOutsideTheTopTwenty(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $counts = $container->get(ViewCounts::class);
        $today = $counts->today();
        $db->insert('plugin_analytics_daily', ['day' => $today->modify('-1 day')->format('Y-m-d'), 'content_id' => $this->page->getId(), 'kind' => 'page', 'views' => 80]);
        for ($i = 0; $i < 21; ++$i) {
            $db->insert('plugin_analytics_daily', ['day' => $today->format('Y-m-d'), 'content_id' => bin2hex(random_bytes(16)), 'kind' => 'page', 'views' => $i + 1]);
        }
        $report = $counts->report(1);
        self::assertCount(20, $report['top']);
        self::assertSame(-80, (int) $report['movement']['losses'][0]['delta']);
        self::assertSame('Visible topic', $report['movement']['losses'][0]['title']);
        self::assertSame(21, (int) $report['movement']['gains'][0]['delta']);
    }

    public function testAiRequiresFiveContributingBrowsersForEachPathAndCompletedSessionSample(): void
    {
        $container = self::getContainer();
        $this->configureAi();
        $calls = [];
        $provider = $this->createStub(InsightProvider::class);
        $provider->method('suggest')->willReturnCallback(static function ($provider, $model, $key, $payload) use (&$calls) {
            $calls[] = json_decode($payload, true, flags: JSON_THROW_ON_ERROR)['facts'];

            return new InsightResult([new Insight(0, 'Try another story.')]);
        });
        $container->set(InsightProvider::class, $provider);
        $plugins = $container->get(PluginManager::class);
        $version = $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'advanced'])->version;
        $clock = new MockClock('2026-10-12 08:00:00 UTC');
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $pages = $container->get(PublishedPageTitles::class);
        $posts = $container->get(PostReferences::class);
        $reports = new VisitReports($db, $clock, $pages, $posts, $container->get(AnalyticsCollection::class));
        $counts = new ViewCounts($db, $container->get(SiteConfiguration::class), $posts, $pages, $clock, visits: $reports);
        $recorder = new VisitRecorder($counts, $db, $container->get(LockFactory::class), 'test');
        $other = new Page('Next story', 'next', 'Text.');
        $other->publish();
        $container->get(PageRepository::class)->save($other);
        $a = $this->page->getId();
        $b = $other->getId();
        $first = bin2hex(random_bytes(16));
        for ($i = 0; $i < 5; ++$i) {
            $recorder->record('page', $a, [], $first);
            $clock->sleep(VisitRecorder::TIMEOUT);
        }
        for ($i = 0; $i < 5; ++$i) {
            $recorder->record('page', $a, [], $first);
            $recorder->record('page', $b, [], $first);
        }
        $others = [];
        for ($i = 0; $i < 4; ++$i) {
            $others[] = $browser = bin2hex(random_bytes(16));
            $recorder->record('page', $a, [], $browser);
        }
        $insights = $container->get(Insights::class);
        $configuration = $container->get(AiSettings::class)->configuration();
        $question = 'Explore paths '.bin2hex(random_bytes(6));
        $report = $counts->report(1);
        self::assertSame(5, $report['visits']['current']['exits']);
        self::assertSame(5, (int) $report['visits']['paths']['next'][0]['hits']);
        $insights->generate($report, $configuration, $version, $question);
        $types = array_column($calls[0], 'type');
        self::assertContains('visitors', $types);
        self::assertStringNotContainsString('returning', array_column($calls[0], 'value', 'type')['visitors']);
        self::assertNotContains('next', $types);
        self::assertNotContains('bounce', $types);
        self::assertNotContains('next', array_column($insights->facts($counts->report(1, null, 'page', $a)), 'type'));

        foreach ($others as $browser) {
            $recorder->record('page', $b, [], $browser);
        }
        $clock->sleep(VisitRecorder::TIMEOUT);
        $insights->generate($counts->report(1), $configuration, $version, $question);
        $paths = array_values(array_filter($calls[1], static fn ($fact) => 'next' === $fact['type']));
        self::assertCount(1, $paths);
        self::assertSame('Visible topic → Next story', $paths[0]['label']);
        self::assertSame('9 transitions', $paths[0]['value']);
        self::assertContains('bounce', array_column($calls[1], 'type'));
        self::assertContains('next', array_column($insights->facts($counts->report(1, null, 'page', $a)), 'type'));
    }

    public function testAiSeparatesVisitorCoverageFromAggregateHistory(): void
    {
        $container = self::getContainer();
        $this->configureAi();
        $requests = [];
        $provider = $this->createStub(InsightProvider::class);
        $provider->method('suggest')->willReturnCallback(static function ($provider, $model, $key, $payload) use (&$requests) {
            $requests[] = json_decode($payload, true, flags: JSON_THROW_ON_ERROR);

            return new InsightResult([new Insight(0, 'Try another story.')]);
        });
        $container->set(InsightProvider::class, $provider);
        $plugins = $container->get(PluginManager::class);
        $version = $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'advanced'])->version;
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $counts = $container->get(ViewCounts::class);
        $id = $this->page->getId();
        $yesterday = $counts->today()->modify('-1 day')->format('Y-m-d');
        $db->insert('plugin_analytics_daily', ['day' => $yesterday, 'content_id' => $id, 'kind' => 'page', 'views' => 10]);
        $recorder = $container->get(VisitRecorder::class);
        $configuration = $container->get(AiSettings::class)->configuration();
        $insights = $container->get(Insights::class);
        $question = 'Compare readership '.bin2hex(random_bytes(6));
        for ($i = 0; $i < 5; ++$i) {
            $recorder->record('page', $id, [], bin2hex(random_bytes(16)));
        }
        $insights->generate($counts->report(1), $configuration, $version, $question);
        self::assertFalse($requests[0]['visitorCoverage']['partial']);
        $counts->record('page', $id);
        $insights->generate($counts->report(1), $configuration, $version, $question);
        self::assertFalse($requests[1]['partialHistory']);
        self::assertTrue($requests[1]['visitorCoverage']['partial']);
        self::assertSame(5, $requests[1]['visitorCoverage']['identifiedViews']);
        self::assertSame(6, $requests[1]['visitorCoverage']['totalViews']);
        self::assertTrue($requests[1]['visitorCoverage']['comparisonIncomplete']);
    }

    public function testOverviewDistinguishesUnmeasuredAndQuietDaysAndLinksZeroTitles(): void
    {
        $container = self::getContainer();
        $plugins = $container->get(PluginManager::class);
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'advanced']);
        $this->login();
        $this->client->request('GET', '/admin');
        self::assertSelectorTextSame('.desk-analytics dl div:nth-child(2) dd', '—');

        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $counts = $container->get(ViewCounts::class);
        $id = $this->page->getId();
        $day = $counts->today()->modify('-8 days')->format('Y-m-d');
        $db->insert('plugin_analytics_daily', ['day' => $day, 'content_id' => $id, 'kind' => 'page', 'views' => 1]);
        $db->insert('plugin_analytics_visits', ['session_id' => bin2hex(random_bytes(16)), 'kind' => 'page', 'content_id' => $id,
            'origin' => 'entry', 'browser_id' => bin2hex(random_bytes(32)), 'day' => $day, 'repeat_visit' => 0,
            'last_seen' => $counts->today()->modify('-8 days')->getTimestamp(), 'is_last' => 1, 'hits' => 1]);
        $this->client->request('GET', '/admin');
        self::assertSelectorTextSame('.desk-analytics dl div:nth-child(2) dd', '0');
        $zero = new Page('0', 'zero', 'Text.');
        $zero->publish();
        $container->get(PageRepository::class)->save($zero);
        $counts->record('page', $id);
        $container->get(VisitRecorder::class)->record('page', $zero->getId(), [], bin2hex(random_bytes(16)));
        $this->client->request('GET', '/admin');
        self::assertSelectorTextSame('.desk-analytics dl div:nth-child(2) dd', '1');
        self::assertSelectorTextContains('.desk-analytics', '1 of 2 views');
        $this->client->request('GET', '/admin/plugins/analytics/7');
        self::assertSelectorTextSame('#paths a[href*="'.$zero->getId().'"]', '0');
    }

    public function testPeriodBeforeViewHistoryShowsUnavailableTotalsAndTheFirstTrackedDate(): void
    {
        $container = self::getContainer();
        $counts = $container->get(ViewCounts::class);
        $counts->record('page', $this->page->getId());
        $today = $counts->today();
        $yesterday = $today->modify('-1 day')->format('Y-m-d');
        $url = '/admin/plugins/analytics?from='.$yesterday.'&to='.$yesterday;
        $this->login();
        $this->client->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('#traffic');
        self::assertSelectorTextContains('.analytics .notice', 'Available history starts on '.$today->format('M j, Y'));
        self::assertSelectorTextNotContains('.analytics', 'No views recorded');
        self::assertSelectorTextSame('#totals dd', '—');
        self::assertSelectorTextSame('#totals div:nth-child(2) dd', '—');
        self::assertSelectorTextSame('#totals div:nth-child(3) dd', '—');

        $plugins = $container->get(PluginManager::class);
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'advanced']);
        $this->client->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('#totals dd', '—');
        self::assertSelectorTextNotContains('#totals', '0 post views');
        self::assertSelectorTextContains('.analytics .notice', 'Available history starts on '.$today->format('M j, Y'));
    }

    public function testAdvancedReportSeparatesViewAndVisitorHistoryAndKeepsCategoryComparisons(): void
    {
        $container = self::getContainer();
        $plugins = $container->get(PluginManager::class);
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'advanced']);
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $today = $container->get(ViewCounts::class)->today();
        $page = $this->page->getId();
        $post = bin2hex(random_bytes(16));
        foreach ([-13 => [80, 20], -3 => [20, 79]] as $offset => [$posts, $pages]) {
            $day = $today->modify($offset.' days')->format('Y-m-d');
            $db->insert('plugin_analytics_daily', ['day' => $day, 'content_id' => $post, 'kind' => 'post', 'views' => $posts]);
            $db->insert('plugin_analytics_daily', ['day' => $day, 'content_id' => $page, 'kind' => 'page', 'views' => $pages]);
        }
        $container->get(VisitRecorder::class)->record('page', $page, [], bin2hex(random_bytes(16)));
        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics/7');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('#traffic h2', 'Daily views');
        self::assertSelectorTextContains('.analytics-today', 'Today is still in progress');
        self::assertSelectorTextSame('#totals dd', '100');
        self::assertSelectorTextSame('.analytics-categories > div:first-child .loss', '-75%');
        self::assertSelectorTextContains('.analytics-categories > div:first-child', '80 previously');
        self::assertSelectorTextSame('.analytics-categories > div:last-child .gain', '+300%');
        self::assertSelectorTextContains('.analytics-categories > div:last-child', '20 previously');
        self::assertSelectorCount(7, '#daily-views .analytics-chart > div');
        self::assertSelectorExists('#daily-views .analytics-prior-key');
        foreach (['visitors', 'sessions'] as $metric) {
            $panel = '#daily-'.$metric;
            self::assertSelectorNotExists($panel.' .analytics-chart');
            self::assertSelectorNotExists($panel.' .analytics-prior-key');
            self::assertSelectorTextContains($panel.' .analytics-coverage', 'Available history starts on '.$today->format('M j, Y'));
            self::assertSelectorTextSame($panel.' .analytics-single [data-date="'.$today->format('Y-m-d').'"]', '1');
            self::assertSelectorTextSame($panel.' .analytics-single tbody tr:last-child td:last-child', '—');
        }
        $day = $today->modify('-2 days');
        $db->insert('plugin_analytics_daily', ['day' => $day->format('Y-m-d'), 'content_id' => $page, 'kind' => 'page', 'views' => 1]);
        $db->insert('plugin_analytics_visits', ['session_id' => bin2hex(random_bytes(16)), 'kind' => 'page', 'content_id' => $page,
            'origin' => 'entry', 'browser_id' => bin2hex(random_bytes(32)), 'day' => $day->format('Y-m-d'), 'repeat_visit' => 0,
            'last_seen' => $day->getTimestamp(), 'is_last' => 1, 'hits' => 1]);
        $this->client->request('GET', '/admin/plugins/analytics/7');
        self::assertSelectorCount(3, '#daily-visitors .analytics-chart > div');
        self::assertSelectorNotExists('#daily-visitors .analytics-prior-key');
        self::assertSelectorTextSame('#daily-visitors [data-date="'.$today->modify('-1 day')->format('Y-m-d').'"]', '0');
        self::assertSelectorTextSame('#daily-visitors [data-date="'.$today->modify('-7 days')->format('Y-m-d').'"]', '—');
    }

    public function testPreviousOnlyVisitorSeriesLabelsItsOwnDatesAndPeak(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $today = $container->get(ViewCounts::class)->today();
        $id = $this->page->getId();
        $first = $today->modify('-13 days');
        for ($offset = 0; $offset < 14; ++$offset) {
            $day = $first->modify('+'.$offset.' days');
            $db->insert('plugin_analytics_daily', ['day' => $day->format('Y-m-d'), 'content_id' => $id, 'kind' => 'page', 'views' => 1]);
            if (0 === $offset) {
                $db->insert('plugin_analytics_visits', ['session_id' => bin2hex(random_bytes(16)), 'kind' => 'page', 'content_id' => $id,
                    'origin' => 'entry', 'browser_id' => bin2hex(random_bytes(32)), 'day' => $day->format('Y-m-d'), 'repeat_visit' => 0,
                    'last_seen' => $day->getTimestamp(), 'is_last' => 1, 'hits' => 1]);
            }
        }
        // One earlier day alone uses a comparison table and preserves the date pairing.
        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics/7');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('#daily-visitors .analytics-single [data-date="'.$first->format('Y-m-d').'"]', '1');
        self::assertSelectorTextSame('#daily-visitors .analytics-single [data-date="'.$first->modify('+7 days')->format('Y-m-d').'"]', '—');

        // Missing dates between two prior measurements should keep their slots.
        $last = $today->modify('-7 days');
        $db->insert('plugin_analytics_visits', ['session_id' => bin2hex(random_bytes(16)), 'kind' => 'page', 'content_id' => $id,
            'origin' => 'entry', 'browser_id' => bin2hex(random_bytes(32)), 'day' => $last->format('Y-m-d'), 'repeat_visit' => 0,
            'last_seen' => $last->getTimestamp(), 'is_last' => 1, 'hits' => 1]);
        $this->client->request('GET', '/admin/plugins/analytics/7');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('#daily-visitors .analytics-coverage', 'Only the previous period has data');
        self::assertSelectorCount(7, '#daily-visitors .analytics-chart > div');
        self::assertSelectorTextSame('#daily-visitors [data-peak]', 'Previous peak · 1');
        self::assertSelectorTextSame('#daily-visitors .analytics-axis span:first-child', $first->format('M j'));
        self::assertSelectorTextSame('#daily-visitors .analytics-axis span:last-child', $last->format('M j'));
    }

    public function testMissingVisitorCoverageIsNotAZeroOrADecline(): void
    {
        $container = self::getContainer();
        $plugins = $container->get(PluginManager::class);
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'advanced']);
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $counts = $container->get(ViewCounts::class);
        $today = $counts->today();
        $day = $today->format('Y-m-d');
        $yesterday = $today->modify('-1 day')->format('Y-m-d');
        $id = $this->page->getId();
        $db->insert('plugin_analytics_daily', ['day' => $yesterday, 'content_id' => $id, 'kind' => 'page', 'views' => 5]);
        $this->login();
        $this->client->request('GET', '/admin');
        self::assertSelectorTextSame('.desk-analytics dl div:nth-child(2) dd', '—');
        self::assertSelectorTextContains('.desk-analytics', 'Identified in last 5 min');

        for ($i = 0; $i < 5; ++$i) {
            $db->insert('plugin_analytics_visits', ['session_id' => bin2hex(random_bytes(16)), 'kind' => 'page', 'content_id' => $id,
                'origin' => 'entry', 'browser_id' => bin2hex(random_bytes(32)), 'day' => $yesterday, 'repeat_visit' => 0,
                'last_seen' => $today->modify('-1 day')->getTimestamp(), 'is_last' => 1, 'hits' => 1]);
        }
        $quiet = $counts->report(1)['visits'];
        self::assertSame(0, $quiet['current']['visitors']);
        self::assertFalse($quiet['partial']);
        self::assertSame(['visitors' => 0, 'sessions' => 0], $quiet['daily'][$day]);
        $db->update('plugin_analytics_daily', ['views' => 6], ['day' => $yesterday]);
        $this->client->request('GET', '/admin/plugins/analytics/1');
        self::assertSelectorTextContains('#visitors', 'incomplete');
        self::assertSelectorTextSame('#daily-visitors [data-date="'.$day.'"]', '0');
        self::assertSelectorNotExists('#visitors .loss');
        $db->update('plugin_analytics_daily', ['views' => 5], ['day' => $yesterday]);

        $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'basic']);
        self::assertNull($counts->report(1)['visits']['current'] ?? null);
        $counts->record('page', $id);
        foreach (['', '/page/'.$id] as $path) {
            $this->client->request('GET', '/admin/plugins/analytics'.$path.'/1');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('#visitors', 'unavailable');
            self::assertSelectorNotExists('#visitors .loss');
            self::assertSelectorTextSame('.analytics-totals dd', '1');
            self::assertSelectorTextSame('#daily-visitors [data-date="'.$yesterday.'"]', '5');
            self::assertSelectorTextSame('#daily-visitors [data-date="'.$day.'"]', '—');
        }
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'advanced']);
        $visits = $counts->report(1)['visits'];
        self::assertTrue($visits['partial']);
        self::assertNull($visits['current'] ?? null);
        $container->get(VisitRecorder::class)->record('page', $id, [], bin2hex(random_bytes(16)));
        $mixed = $counts->report(1)['visits'];
        self::assertSame(1, $mixed['current']['visitors']);
        self::assertTrue($mixed['partial']);
        $this->client->request('GET', '/admin/plugins/analytics/1');
        self::assertSelectorTextContains('#visitors', '1 of 2 views');
        self::assertSelectorNotExists('#visitors .loss');
    }

    public function testEngagementStaysWithTheOriginalViewAcrossMidnight(): void
    {
        $container = self::getContainer();
        $plugins = $container->get(PluginManager::class);
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['mode' => 'enhanced']);
        $counts = $container->get(ViewCounts::class);
        $endpoint = '/_analytics/page/'.$this->page->getId();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $yesterday = $counts->today()->modify('-1 day');
        foreach ([$yesterday, $yesterday->modify('-1 day'), $counts->today()] as $when) {
            $day = $when->format('Y-m-d');
            if ($when < $counts->today()) {
                $db->insert('plugin_analytics_daily', ['kind' => 'page', 'content_id' => $this->page->getId(), 'day' => $day, 'views' => 1]);
            }
            $this->client->request('POST', $endpoint, server: ['HTTP_X_CMS89_VIEW' => '1', 'HTTP_X_CMS89_ENGAGEMENT' => '4,20,1,2', 'HTTP_X_CMS89_DAY' => $day]);
            self::assertResponseStatusCodeSame(204);
        }
        self::assertSame(20, $counts->report(1, $yesterday)['metrics']['seconds']['active']);
        self::assertSame([], $counts->report(1)['metrics']);
        self::assertSame([], $counts->report(1, $yesterday->modify('-1 day'))['metrics']);
    }

    public function testPageAveragesIncludeQuietDaysOnlyAfterPublication(): void
    {
        $container = self::getContainer();
        $counts = $container->get(ViewCounts::class);
        $today = $counts->today();
        $new = new Page('New page', 'new-page', 'Text.');
        $new->publish($today->modify('-3 days'));
        $container->get(PageRepository::class)->save($new);
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $db->insert('plugin_analytics_daily', ['kind' => 'page', 'content_id' => $this->page->getId(), 'day' => $today->modify('-90 days')->format('Y-m-d'), 'views' => 10]);
        $counts->record('page', $new->getId());
        $report = $counts->report(30, null, 'page', $new->getId());
        self::assertSame(4, $report['observed']);
        self::assertCount(4, $report['weekdays']);
        self::assertTrue($report['partial']);
        self::assertSame(0, $counts->report(7, $today->modify('-4 days'), 'page', $new->getId())['observed']);
    }

    public function testDetailHistoryAndFullUpdateDaysRespectLocalPublicationTime(): void
    {
        $container = self::getContainer();
        $site = $container->get(SiteConfiguration::class);
        $site->saveIdentity($site->get()->version, ['timezone' => 'Europe/Paris'] + $site->get()->identity);
        $editor = $container->get(PostEditor::class);
        $post = $editor->save(bin2hex(random_bytes(16)), 0, 'New story', 'new-story', $this->page->getDocument()->toArray());
        $editor->publish($post->id, $post->version);
        $counts = $container->get(ViewCounts::class);
        $today = $counts->today();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $db->insert('plugin_analytics_daily', ['kind' => 'page', 'content_id' => $this->page->getId(), 'day' => $today->modify('-90 days')->format('Y-m-d'), 'views' => 10]);
        $published = $today->modify('-4 days');
        $dbDate = static fn (\DateTimeImmutable $day) => $day->setTimezone(new \DateTimeZone(date_default_timezone_get()))->format('Y-m-d H:i:s');
        $db->update('blog_posts', ['published_at' => $dbDate($published->setTime(23, 59)), 'published_updated_at' => $dbDate($today->modify('-2 days'))], ['id' => $post->id]);
        foreach ([4 => 20, 3 => 2, 2 => 42, 1 => 5] as $offset => $views) {
            $db->insert('plugin_analytics_daily', ['kind' => 'post', 'content_id' => $post->id, 'day' => $today->modify("-$offset days")->format('Y-m-d'), 'views' => $views]);
        }
        $report = $counts->report(30, null, 'post', $post->id);
        self::assertSame(5, $report['observed']);
        self::assertCount(5, $report['weekdays']);
        self::assertTrue($report['partial']);
        self::assertSame(20, $report['detail']['launch'][1]);
        self::assertSame(1, $report['detail']['impact']['days']);
        self::assertSame(2, $report['detail']['impact']['before']);
        self::assertSame(5, $report['detail']['impact']['after']);
        $db->update('blog_posts', ['published_updated_at' => $dbDate($today->modify('-3 days'))], ['id' => $post->id]);
        self::assertArrayNotHasKey('impact', $counts->report(30, null, 'post', $post->id)['detail']);
        $db->update('blog_posts', ['published_at' => $dbDate($published->setTime(0, 0))], ['id' => $post->id]);
        self::assertSame(20, $counts->report(30, null, 'post', $post->id)['detail']['impact']['before']);
    }

    public function testReportLinksDateFilterAndSettingsKeepPluginListContext(): void
    {
        $this->login();
        $query = http_build_query(['plugins' => ['q' => 'analytics', 'status' => 'enabled']]);
        $root = '/admin/plugins/analytics';
        $counts = self::getContainer()->get(ViewCounts::class);
        $counts->record('page', $this->page->getId());
        $return = '/admin/plugins?q=analytics&status=enabled#plugin-analytics';
        $this->client->request('GET', '/admin/plugins?q=analytics&status=enabled');
        self::assertSelectorExists('#extension-navigation .sidebar-subitems a[href="'.$root.'?'.$query.'"]');
        $crawler = $this->client->request('GET', $root.'?'.$query);
        self::assertSelectorExists('.breadcrumbs a[href="'.$return.'"]');
        self::assertSelectorTextSame('.plugin-filters [aria-current]', '30 days');
        $yesterday = $this->client->click($crawler->selectLink('Yesterday')->link());
        self::assertSelectorTextSame('.plugin-filters [aria-current]', 'Yesterday');
        self::assertSelectorNotExists('.analytics-today');
        self::assertSelectorCount(1, '.plugin-filters [aria-current]');
        $crawler = $this->client->click($yesterday->selectLink('7 days')->link());
        self::assertStringEndsWith('/7?'.$query, $this->client->getRequest()->getUri());
        $crawler = $this->client->click($crawler->selectLink('Visible topic')->link());
        self::assertStringEndsWith('/7?'.$query, $this->client->getRequest()->getUri());
        $crawler = $this->client->submit($crawler->selectButton('Apply')->form());
        self::assertStringContainsString($query, $this->client->getRequest()->getUri());
        $crawler = $this->client->click($crawler->selectLink('All content')->link());
        self::assertStringContainsString($query, $this->client->getRequest()->getUri());
        $this->client->click($crawler->selectLink('Collection settings')->link());
        self::assertSelectorExists('.breadcrumbs a[href="'.$return.'"]');
        self::assertSelectorExists('.breadcrumbs a[href="'.$root.'?'.$query.'"]');
        self::assertSelectorExists('#extension-navigation .sidebar-subitems a[href="'.$root.'?'.$query.'"]');
        $this->client->submitForm('Save analytics settings');
        self::assertResponseRedirects($root.'?'.$query, 303);
    }

    public function testReportAndAiFactsSeeTheSameVisitsWhenAnotherViewArrives(): void
    {
        $container = self::getContainer();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $sqlite = $db->getDatabasePlatform() instanceof SQLitePlatform;
        $other = DriverManager::getConnection($db->getParams());
        $site = $container->get(SiteConfiguration::class);
        $posts = $container->get(PostReferences::class);
        $pages = $container->get(PublishedPageTitles::class);
        $clock = new MockClock('2026-10-12 12:00 UTC');
        $id = $this->page->getId();
        $writer = new ViewCounts($other, $site, $posts, $pages, $clock);
        $visit = static fn () => $writer->record('page', $id, ['source' => ['Google', 1]]);
        // Permit a concurrent commit while SQLite holds the report's read snapshot.
        if ($sqlite) {
            $db->executeStatement('PRAGMA journal_mode = WAL');
        }
        try {
            for ($i = 0; $i < 5; ++$i) {
                $visit();
            }
            $titles = $this->createStub(PublishedPageTitles::class);
            $titles->method('publishedTitles')->willReturnCallback(static function (array $ids) use ($visit, $pages): array {
                // Commit after the initial totals but before the detailed metrics query.
                $visit();

                return $pages->publishedTitles($ids);
            });
            $reader = new ViewCounts($db, $site, $posts, $titles, $clock);
            $report = $reader->report(7, null, 'page', $id);
            self::assertFalse($db->isTransactionActive());
            self::assertSame(5, $report['current']['all']);
            self::assertSame(5, $report['detail']['total']);
            self::assertSame(5, $report['metrics']['source']['Google']);
            $facts = array_column($container->get(Insights::class)->facts($report), 'value', 'label');
            self::assertSame($facts['Total'], $facts['Google']);
            self::assertSame(6, $writer->report(7)['current']['all']);
        } finally {
            $other->close();
            if ($sqlite) {
                $db->executeStatement('PRAGMA journal_mode = MEMORY');
            }
        }
    }

    public function testAiSeparatesMatchingContentTitlesAndReferralLabels(): void
    {
        $this->configureAi();
        $container = self::getContainer();
        $calls = [];
        $provider = $this->createStub(InsightProvider::class);
        $provider->method('suggest')->willReturnCallback(static function ($provider, $model, $key, $payload) use (&$calls) {
            $calls[] = json_decode($payload, true, flags: JSON_THROW_ON_ERROR);

            return new InsightResult([new Insight(1, 'Check this evidence.')]);
        });
        $container->set(InsightProvider::class, $provider);
        $pages = $container->get(PageRepository::class);
        $google = new Page('Google', 'google', 'Published article.');
        $google->publish();
        $pages->save($google);
        $counts = $container->get(ViewCounts::class);
        for ($i = 0; $i < 7; ++$i) {
            $counts->record('page', $google->getId());
            $counts->record('page', $this->page->getId(), ['source' => ['Google', 1]]);
        }
        $this->page->unpublish();
        $pages->save($this->page);
        $this->login();
        $input = ['form[question]' => 'Compare '.bin2hex(random_bytes(6)), 'form[agree]' => '1'];
        foreach ([$google, $this->page] as $page) {
            $this->client->request('GET', '/admin/plugins/analytics/page/'.$page->getId().'/7');
            $this->client->submitForm('Generate insights', $input);
            self::assertResponseIsSuccessful();
            self::assertSelectorExists('.analytics-idea');
        }
        self::assertCount(2, $calls);
        self::assertSame('page', $calls[0]['facts'][1]['type']);
        self::assertSame('source', $calls[1]['facts'][1]['type']);
        self::assertSame('Google', $calls[0]['facts'][1]['label']);
        self::assertSame('Google', $calls[1]['facts'][1]['label']);
        self::assertStringNotContainsString($google->getId(), json_encode($calls, JSON_THROW_ON_ERROR));
    }

    public function testPruneSkipsConcurrentSettingsChangesAndReadsTheNewRetention(): void
    {
        $container = self::getContainer();
        $plugins = $container->get(PluginManager::class);
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['retention' => 90]);
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $db->insert('plugin_analytics_daily', ['kind' => 'page', 'content_id' => $this->page->getId(), 'day' => '2020-01-01', 'views' => 7]);
        $command = new CommandTester((new Application(self::$kernel))->find('cms89:analytics:prune'));
        $lock = $container->get(LockFactory::class)->createLock(PluginManager::CHANGE_LOCK);
        self::assertTrue($lock->acquire());
        try {
            self::assertSame(1, $command->execute([]));
            self::assertStringContainsString('busy', $command->getDisplay());
        } finally {
            $lock->release();
        }
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['retention' => 0]);
        self::assertSame(0, $command->execute([]));
        self::assertSame(7, (int) $db->fetchOne('SELECT SUM(views) FROM plugin_analytics_daily'));
        $plugins->configure('analytics', $plugins->get('analytics')->version, ['retention' => 90]);
        self::assertSame(0, $command->execute([]));
        self::assertSame(0, (int) $db->fetchOne('SELECT COUNT(*) FROM plugin_analytics_daily'));
    }

    public function testAiRequiresExplicitConsentAndReusesOnlyMatchingReports(): void
    {
        $this->configureAi();
        $calls = [];
        $provider = $this->createStub(InsightProvider::class);
        $provider->method('suggest')->willReturnCallback(function ($provider, $model, $key, $payload) use (&$calls) {
            $calls[] = $payload;
            if (str_contains($payload, 'outdated')) {
                $this->configureAi('anthropic');
            }
            if (str_contains($payload, 'invalid')) {
                return new InsightResult([new Insight(99, 'Unsupported claim')]);
            }

            return new InsightResult([new Insight(1, 'Try a practical follow-up.')]);
        });
        self::getContainer()->set(InsightProvider::class, $provider);
        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics');
        self::assertSelectorNotExists('form[data-insights]');
        $db = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $db->insert('plugin_analytics_daily', ['kind' => 'page', 'content_id' => $this->page->getId(), 'day' => gmdate('Y-m-d'), 'views' => 15]);
        $this->client->request('GET', '/admin/plugins/analytics');
        $this->client->submitForm('Generate insights');
        self::assertResponseStatusCodeSame(422);
        self::assertSame([], $calls);
        $input = ['form[question]' => 'Topics '.bin2hex(random_bytes(6)), 'form[agree]' => '1'];
        foreach ([1, 2] as $attempt) {
            $this->client->submitForm('Generate insights', $input);
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('.analytics-idea', 'Try a practical follow-up.');
            self::assertSelectorTextContains('.analytics-idea a', 'Visible topic · 15 views');
            self::assertSelectorNotExists('form[data-insights] input[name="form[agree]"]:checked');
        }
        $this->client->submitForm('Generate insights', ['form[question]' => $input['form[question]'].' again']);
        self::assertResponseStatusCodeSame(422);
        self::assertCount(1, $calls);
        self::assertStringNotContainsString($this->page->getId(), $calls[0]);
        self::assertStringNotContainsString('page body', $calls[0]);
        self::assertStringNotContainsString('test-key', $calls[0]);
        foreach (['invalid', 'outdated'] as $reason) {
            $this->client->submitForm('Generate insights', ['form[question]' => $reason] + $input);
            self::assertSelectorTextContains('#insights', 'Insights are unavailable');
            self::assertSelectorNotExists('.analytics-idea');
            self::assertSelectorNotExists('form[data-insights] input[name="form[agree]"]:checked');
        }
    }

    public function testPostPublicationWindowsExcludeUpdateDayAndPruneRetainsRecentData(): void
    {
        $container = self::getContainer();
        $editor = $container->get(PostEditor::class);
        $post = $editor->save(bin2hex(random_bytes(16)), 0, 'Published story', 'story', $this->page->getDocument()->toArray());
        $editor->publish($post->id, $post->version);
        $counts = $container->get(ViewCounts::class);
        $today = $counts->today();
        $db = $container->get(EntityManagerInterface::class)->getConnection();
        $db->update('blog_posts', ['published_at' => $today->modify('-21 days')->format('Y-m-d H:i:s'), 'published_updated_at' => $today->modify('-9 days')->format('Y-m-d H:i:s')], ['id' => $post->id]);
        for ($i = 1; $i <= 3; ++$i) {
            $previous = $editor->save(bin2hex(random_bytes(16)), 0, 'Earlier story '.$i, 'earlier-'.$i, $this->page->getDocument()->toArray());
            $editor->publish($previous->id, $previous->version);
            $db->update('blog_posts', ['published_at' => $today->modify('-40 days')->format('Y-m-d H:i:s')], ['id' => $previous->id]);
            if (1 === $i) {
                $db->insert('plugin_analytics_daily', ['kind' => 'post', 'content_id' => $previous->id, 'day' => $today->modify('-39 days')->format('Y-m-d'), 'views' => 24]);
            }
        }
        foreach ([100 => 7, 21 => 3, 12 => 5, 9 => 44, 4 => 10] as $offset => $views) {
            $db->insert('plugin_analytics_daily', ['kind' => 'post', 'content_id' => $post->id, 'day' => $today->modify("-$offset days")->format('Y-m-d'), 'views' => $views]);
        }
        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics/post/'.$post->id);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('#milestones', '8 on average');
        self::assertSelectorTextContains('#milestones', 'Publication day · 3 views');
        self::assertSelectorTextContains('#milestones', '5 views before and 10 after');
        self::assertSame(0, $counts->prune(0));
        self::assertSame(1, $counts->prune(90));
        self::assertSame(62, $counts->report(30)['current']['all']);
    }
}
