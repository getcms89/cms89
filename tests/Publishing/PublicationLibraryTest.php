<?php

declare(strict_types=1);

namespace App\Tests\Publishing;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Identity\Infrastructure\Security\SecurityUser;
use Cms89\Cms\Publishing\Domain\PublicationRepository;
use Cms89\Cms\Publishing\Domain\ScheduledPublication;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\DBAL\Connection;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Clock\Clock;
use Symfony\Component\Clock\MockClock;

#[Group('database')]
final class PublicationLibraryTest extends WebTestCase
{
    public static function libraries(): iterable
    {
        yield 'pages' => ['page', 'pages', PageEditor::class];
        yield 'posts' => ['post', 'posts', PostEditor::class];
    }

    #[DataProvider('libraries')]
    public function testSchedulesAreVisibleInLibraryRowsAndNormalDraftsStillOfferQuickPublish(string $type, string $segment, string $editorService): void
    {
        $previousClock = Clock::get();
        $clock = new MockClock('2030-01-01 12:00:00 UTC');
        Clock::set($clock);

        try {
            $browser = self::createClient();
            $container = self::getContainer();
            TestDatabase::reset($container->get(EntityManagerInterface::class));
            $user = new User('library-editor@example.test', 'unused-hash', 'editor');
            $container->get(UserRepository::class)->save($user);
            $browser->loginUser(new SecurityUser($user));

            $site = $container->get(SiteConfiguration::class);
            $settings = $site->get();
            $site->saveIdentity($settings->version, [...$settings->identity, 'timezone' => 'Europe/Paris']);

            $editor = $container->get($editorService);
            $records = $container->get(PublicationRepository::class);
            $document = ['version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Body content.']]],
            ]];
            $draft = $editor->save(bin2hex(random_bytes(16)), 0, 'Ordinary draft', 'ordinary-draft', $document);
            $live = $editor->save(bin2hex(random_bytes(16)), 0, 'Scheduled Update', 'live-original', $document);
            $live = $editor->publish($live->id, $live->version);
            $live = $editor->save($live->id, $live->version, 'Scheduled update', 'live-original', $document);
            $future = $clock->now()->modify('+1 hour');
            $records->saveSchedule(new ScheduledPublication($type, $live->id, 'Private snapshot title', $live->version, [], $future));

            $scheduledDrafts = [];
            foreach (['scheduled' => 'Due', 'failed' => 'Schedule failed', 'paused' => 'Schedule paused'] as $status => $label) {
                $item = $editor->save(bin2hex(random_bytes(16)), 0, $label.' draft', $status.'-draft', $document);
                $schedule = new ScheduledPublication($type, $item->id, 'Private snapshot title', $item->version, [], $clock->now());
                if ('failed' === $status) {
                    $schedule->fail('The address is in use.');
                }
                $records->saveSchedule($schedule);
                if ('paused' === $status) {
                    // Only a backup restore pauses schedules, by rewriting the stored rows.
                    $container->get(Connection::class)->update('publishing_schedules', ['status' => 'paused'], ['id' => $schedule->id]);
                }
                $scheduledDrafts[$item->id] = $label;
            }
            $records->saveSchedule(new ScheduledPublication('page' === $type ? 'post' : 'page', $draft->id, 'Other content type', $draft->version, [], $future));

            $url = '/admin/'.$segment;
            $editorUrl = '/admin/editor/'.$segment.'/';
            $crawler = $browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorExists('form[action="'.$url.'/'.$draft->id.'/publish"]');
            self::assertSelectorNotExists('form[action="'.$url.'/'.$live->id.'/publish"]');
            self::assertSelectorExists('a[href="'.$editorUrl.$live->id.'#publication"]');
            $liveRow = $crawler->filterXPath('//tbody/tr[td//a[@href="'.$editorUrl.$live->id.'"]]');
            self::assertCount(1, $liveRow->filter('a[data-library-focus="edit-'.$live->id.'"]'));
            self::assertCount(1, $liveRow->filter('a[data-library-focus="view-'.$live->id.'"]'));
            $modified = $liveRow->filter('.content-library-modified time');
            $siteTime = new \DateTimeImmutable($live->updatedAt)->setTimezone(new \DateTimeZone('Europe/Paris'));
            self::assertSame($live->updatedAt, $modified->attr('datetime'));
            self::assertSame($siteTime->format('M j, Y'), $modified->filter('span')->text());
            self::assertSame($siteTime->format('H:i T'), $modified->filter('small')->text());
            self::assertSame('Published', $liveRow->filter('.badge-published')->first()->text());
            self::assertStringContainsString('Unpublished changes', $liveRow->text());
            self::assertSame('Scheduled', $liveRow->filter('.library-schedule .badge')->text());
            self::assertSame('Jan 1, 2030 · 14:00 CET', $liveRow->filter('.library-schedule time')->text());
            self::assertSame('2030-01-01T13:00:00+00:00', $liveRow->filter('.library-schedule time')->attr('datetime'));
            self::assertStringNotContainsString('Private snapshot title', $browser->getResponse()->getContent());

            $crawler = $browser->request('GET', $url.'?status=draft', server: ['HTTP_X_REQUESTED_WITH' => 'XMLHttpRequest']);
            self::assertResponseIsSuccessful();
            self::assertSelectorExists('.content-library [data-library-results] table');
            self::assertSelectorExists('[data-library-filter="draft"][aria-current="page"]');
            self::assertSelectorNotExists('h1');
            self::assertSelectorNotExists('a[href="'.$editorUrl.$live->id.'#publication"]');
            self::assertSelectorExists('form[action="'.$url.'/'.$draft->id.'/publish?status=draft"]');
            foreach ($scheduledDrafts as $id => $label) {
                self::assertSelectorExists('a[href="'.$editorUrl.$id.'?back%5Bstatus%5D=draft#publication"]');
                self::assertSelectorNotExists('form[action^="'.$url.'/'.$id.'/publish"]');
                $row = $crawler->filter('a[data-library-focus="edit-'.$id.'"]')->closest('tr');
                self::assertSame($label, $row->filter('.library-schedule .badge')->text());
            }

            $browser->request('GET', $url.'?q=missing&status=draft', server: ['HTTP_X_REQUESTED_WITH' => 'XMLHttpRequest']);
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('[data-library-results] h2', 'No matching '.$segment);
            self::assertSelectorExists('a[data-library-focus="clear"][href="'.$url.'"]');
            self::assertSelectorTextContains('[data-result-count]', '0 '.$segment);
        } finally {
            Clock::set($previousClock);
        }
    }
}
