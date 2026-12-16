<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\ConfiguresAi;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Analytics\Domain\Insight;
use Cms89\Analytics\Domain\InsightResult;
use Cms89\Analytics\InsightProvider;
use Cms89\Analytics\ViewCounts;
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
    }

    private function login(): void
    {
        $this->client->request('GET', '/login');
        $this->client->submitForm('Sign in', ['_username' => 'owner@example.test', '_password' => 'test-password-123']);
    }

    public function testEnhancedCountsRequireNewScriptAndKeepOnlyAllowedBuckets(): void
    {
        $this->login();
        $this->client->request('GET', '/admin/plugins/analytics/settings');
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
        self::assertSelectorTextContains('[data-privacy]', 'CMS89 audience and engagement');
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
        }
        self::assertCount(1, $calls);
        self::assertStringNotContainsString($this->page->getId(), $calls[0]);
        self::assertStringNotContainsString('page body', $calls[0]);
        self::assertStringNotContainsString('test-key', $calls[0]);
        foreach (['invalid', 'outdated'] as $reason) {
            $this->client->submitForm('Generate insights', ['form[question]' => $reason] + $input);
            self::assertSelectorTextContains('#insights', 'Insights are unavailable');
            self::assertSelectorNotExists('.analytics-idea');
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
