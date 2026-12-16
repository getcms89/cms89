<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Analytics\ViewCounts;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\Contracts\PostReferences;
use Cms89\Cms\Content\Contracts\PublishedPageTitles;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Clock\MockClock;

#[Group('database')]
final class AnalyticsTest extends WebTestCase
{
    public function testReportIncludesTodayWhenDaylightSavingSkippedMidnight(): void
    {
        self::bootKernel();
        $container = self::getContainer();
        $em = $container->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $site = $container->get(SiteConfiguration::class);
        $settings = $site->get();
        $site->saveIdentity($settings->version, ['timezone' => 'America/Santiago'] + $settings->identity);
        $counts = new ViewCounts(
            $em->getConnection(), $site, $container->get(PostReferences::class),
            $container->get(PublishedPageTitles::class), new MockClock('2026-09-11 01:00 UTC'),
        );
        $page = new Page('About', 'about', 'About us.');
        $page->publish();
        $container->get(PageRepository::class)->save($page);
        $counts->record('page', $page->getId());
        $report = $counts->report(7);
        self::assertSame(['2026-09-04', '2026-09-05', '2026-09-06', '2026-09-07', '2026-09-08', '2026-09-09', '2026-09-10'], array_keys($report['daily']));
        self::assertSame(1, $report['daily']['2026-09-10']);
    }

    public function testDashboardSkipsTheChartWhenRankedRowsHaveAZeroPeak(): void
    {
        $client = self::createClient();
        $client->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $container = self::getContainer();
        $em = $container->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $container->get(ManageUsers::class)->create('admin@example.test', 'test-password-123', 'admin');
        $container->get(PluginManager::class)->enable('analytics', 0);
        $today = $container->get(ViewCounts::class)->today();
        $em->getConnection()->insert('plugin_analytics_daily', [
            'day' => $today->format('Y-m-d'), 'content_id' => str_repeat('a', 32), 'kind' => 'page', 'views' => 0,
        ]);
        $client->request('GET', '/login');
        $client->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
        $client->request('GET', '/admin/plugins/analytics/7');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.analytics-chart');
        self::assertSelectorTextSame('#totals dd', '0');
        self::assertSelectorTextContains('.analytics', 'No views recorded');
        self::assertSelectorTextContains('.analytics .notice', 'Available history starts on '.$today->format('M j, Y'));
    }

    public function testPublicViewsAndPrivateReports(): void
    {
        $client = self::createClient();
        $client->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $container = self::getContainer();
        TestDatabase::reset($container->get(EntityManagerInterface::class));
        $container->get(ManageUsers::class)->create('admin@example.test', 'test-password-123', 'admin');
        $page = new Page('About', 'about', 'About us.');
        $page->publish();
        $container->get(PageRepository::class)->save($page);
        $posts = $container->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Analytics story', 'story', $page->getDocument()->toArray());
        $posts->publish($post->id, $post->version);
        $client->request('GET', '/about');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('script[data-view]');
        $plugin = self::getContainer()->get(PluginManager::class)->enable('analytics', 0);
        $client->request('GET', '/about');
        $pageUrl = '/_analytics/page/'.$page->getId();
        self::assertSelectorExists('script[data-view="'.$pageUrl.'"]');
        $postUrl = '/_analytics/post/'.$post->id;
        $client->request('GET', '/blog/story');
        self::assertSelectorExists('script[data-view="'.$postUrl.'"]');

        $headers = ['HTTP_X_CMS89_VIEW' => '1'];
        foreach ([$postUrl, $pageUrl, $postUrl, '/_analytics/post/'.str_repeat('f', 32)] as $url) {
            $client->request('POST', $url, server: $headers);
            self::assertResponseStatusCodeSame(204);
        }
        $client->request('POST', $postUrl, server: $headers + ['HTTP_USER_AGENT' => 'Googlebot']);
        $client->request('POST', $postUrl, server: $headers + ['HTTP_SEC_FETCH_SITE' => 'cross-site']);
        $client->request('POST', $postUrl);
        $client->request('GET', '/admin/plugins/analytics');
        self::assertResponseRedirects();
        $client->request('GET', '/login');
        $client->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
        self::assertResponseRedirects();
        $client->request('GET', '/about');
        self::assertSelectorNotExists('script[data-view]');
        $client->request('POST', $postUrl, server: $headers);
        $db = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $today = self::getContainer()->get(ViewCounts::class)->today();
        $db->insert('plugin_analytics_daily', ['day' => $today->modify('-8 days')->format('Y-m-d'), 'content_id' => $post->id, 'kind' => 'post', 'views' => 4]);
        $client->request('GET', '/admin/plugins/analytics/7');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('.analytics-totals dd', '3');
        self::assertSelectorTextContains('.analytics-totals', 'Includes repeat views');
        self::assertSelectorNotExists('#traffic [role="tab"]');
        self::assertSelectorTextContains('#traffic', 'previous period is incomplete');
        self::assertSelectorCount(7, '.analytics-chart > div');
        self::assertSelectorTextContains('.analytics-ranking tbody tr:first-child', 'Analytics story');
        self::assertSelectorCount(7, '.analytics details tbody tr');
        $client->request('GET', '/admin/plugins/analytics');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(9, '.analytics-chart > div');
        self::assertSelectorCount(9, '#traffic tbody tr');
        $client->request('GET', '/admin/posts');
        self::assertSelectorTextContains('.content-library', '6 in 30 days · 6 total');
        $client->request('GET', '/admin/pages');
        self::assertSelectorTextContains('.content-library', '1 in 30 days · 1 total');
        self::getContainer()->get(PluginManager::class)->disable('analytics', $plugin->version);
        $client->restart();
        $client->request('POST', $postUrl, server: $headers);
        self::assertSame(7, (int) self::getContainer()->get(EntityManagerInterface::class)->getConnection()->fetchOne('SELECT SUM(views) FROM plugin_analytics_daily'));
    }
}
