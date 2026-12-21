<?php

declare(strict_types=1);

namespace App\Tests\Publishing;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Contracts\PublishedPages;
use Cms89\Cms\Content\Contracts\SeoMetadata;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Publishing\Application\ManagePublications;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Cms89\Cms\Publishing\Domain\PublicationRepository;
use Cms89\Cms\Publishing\Domain\ScheduledPublication;
use Cms89\Cms\Publishing\UI\PreviewLinks;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Event\PostUpdateEventArgs;
use Doctrine\ORM\Events;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Clock\Clock;
use Symfony\Component\Clock\ClockInterface;
use Symfony\Component\Clock\MockClock;
use Symfony\Component\Lock\LockFactory;

#[Group('database')]
final class PublicationWorkflowTest extends WebTestCase
{
    private KernelBrowser $browser;
    private MockClock $clock;
    private ClockInterface $previousClock;

    protected function setUp(): void
    {
        $this->previousClock = Clock::get();
        $this->clock = new MockClock('2030-01-01 12:00:00 UTC');
        Clock::set($this->clock);
        $this->browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        Clock::set($this->previousClock);
    }

    private function doc(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }

    private function workflow(): PublicationWorkflow
    {
        return self::getContainer()->get(PublicationWorkflow::class);
    }

    public function testRestoreExcludesScheduleAndPreviewWritesAndDefersDueItems(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Draft', 'draft', $this->doc('Body.'));
        $due = $pages->save(bin2hex(random_bytes(16)), 0, 'Due', 'due', $this->doc('Body.'));
        $this->workflow()->schedule('page', $due->id, $due->version, $this->clock->now()->modify('+1 minute'));
        $this->clock->sleep(61);
        $worker = self::getContainer()->get(ManagePublications::class);
        $backup = self::getContainer()->get(LockFactory::class)->createLock('cms89.content-backup');
        self::assertTrue($backup->acquire());
        try {
            foreach ([
                fn () => $this->workflow()->schedule('page', $page->id, $page->version, $this->clock->now()->modify('+1 day')),
                fn () => $this->workflow()->shareIfCurrent('page', $page->id, $page->version, 7, null),
            ] as $action) {
                try {
                    $action();
                    self::fail('A restore must block publication changes.');
                } catch (UserFacingError $error) {
                    self::assertStringContainsString('backup or restore', $error->getMessage());
                }
            }
            self::assertSame(['schedule' => null, 'preview' => null], $this->workflow()->state('page', $page->id));
            self::assertSame(['published' => 0, 'failed' => 0], $worker->publishDue());
            self::assertSame('scheduled', $this->workflow()->state('page', $due->id)['schedule']['status']);
        } finally {
            $backup->release();
        }
        self::assertSame(['published' => 1, 'failed' => 0], $worker->publishDue());
        self::assertNotNull($this->workflow()->shareIfCurrent('page', $page->id, $page->version, 7, null)['preview']);
    }

    #[DataProvider('contentTypes')]
    public function testDeleteWaitsForPublicationAndThenRemovesScheduleAndPreview(string $type, string $editor): void
    {
        (self::getContainer()->get(CreateAdministrator::class))('publisher@example.test', 'test-password-123');
        $item = self::getContainer()->get($editor)->save(bin2hex(random_bytes(16)), 0, 'Draft', 'draft', $this->doc('Body.'));
        $this->workflow()->schedule($type, $item->id, $item->version, $this->clock->now()->modify('+1 day'));
        $this->workflow()->shareIfCurrent($type, $item->id, $item->version, 7, null);
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'publisher@example.test', '_password' => 'test-password-123']);
        $url = '/admin/'.$type.'s/'.$item->id.'/delete';
        $this->browser->request('GET', $url);
        $lock = self::getContainer()->get(LockFactory::class)->createLock('publishing.'.$type.'.'.$item->id);
        self::assertTrue($lock->acquire());
        try {
            $this->browser->submitForm('Delete permanently');
            self::assertResponseStatusCodeSame(303);
            self::assertSame('Draft', self::getContainer()->get($editor)->get($item->id)->title);
            $state = $this->workflow()->state($type, $item->id);
            self::assertNotNull($state['schedule']);
            self::assertNotNull($state['preview']);
        } finally {
            $lock->release();
        }
        $this->browser->request('GET', $url);
        $this->browser->submitForm('Delete permanently');
        self::assertResponseStatusCodeSame(303);
        self::assertSame(['schedule' => null, 'preview' => null], $this->workflow()->state($type, $item->id));
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(404);
    }

    public function testPageSchedulePublishesTheDraftSavedLastAtTheScheduledTime(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Scheduled title', 'planned-page', $this->doc('Scheduled body.'));
        $at = $this->clock->now()->modify('+1 hour');
        $this->workflow()->schedule('page', $page->id, $page->version, $at);
        $this->workflow()->shareIfCurrent('page', $page->id, $page->version, 7, null);
        $later = $pages->save($page->id, $page->version, 'Edited after scheduling', 'edited-page', $this->doc('Edited body.'));
        $this->clock->sleep(3599);
        self::assertSame(['published' => 0, 'failed' => 0], self::getContainer()->get(ManagePublications::class)->publishDue());
        self::assertSame('draft', $pages->get($page->id)->status);
        $this->clock->sleep(2);
        self::assertSame(['published' => 1, 'failed' => 0], self::getContainer()->get(ManagePublications::class)->publishDue());
        $published = self::getContainer()->get(PublishedPages::class)->bySlug('edited-page');
        self::assertSame('Edited after scheduling', $published->title);
        self::assertSame($at->getTimestamp(), $published->publishedAt->getTimestamp());
        self::assertStringContainsString('Edited body.', json_encode($published->document));
        $draft = $pages->get($page->id);
        self::assertSame($later->document, $draft->document);
        self::assertFalse($draft->hasUnpublishedChanges);
        self::assertNull($this->workflow()->state('page', $page->id)['schedule']);
        self::assertNull($this->workflow()->state('page', $page->id)['preview']);
        self::assertSame(['published' => 0, 'failed' => 0], self::getContainer()->get(ManagePublications::class)->publishDue());
    }

    public function testScheduledLegacyDraftWithExpandedSeoDefaultsLeavesNoPendingChanges(): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $draft = $posts->save(bin2hex(random_bytes(16)), 0, 'Legacy', 'legacy', $this->doc('Existing article.'));
        $live = $posts->publish($draft->id, $draft->version);
        // Simulate an autosave from an older editor against a live post with empty SEO.
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->getConnection()->update('blog_posts', [
            'seo' => json_encode(array_reverse(SeoMetadata::defaults(), true), JSON_THROW_ON_ERROR),
            'published_at' => '2020-03-05 10:00:00', 'published_updated_at' => null,
        ], ['id' => $live->id]);
        $em->clear();
        $this->workflow()->schedule('post', $live->id, $live->version, $this->clock->now()->modify('+1 hour'));
        $this->clock->sleep(3601);
        self::assertSame(1, self::getContainer()->get(ManagePublications::class)->publishDue()['published']);
        $em->clear();
        self::assertFalse($posts->get($live->id)->hasUnpublishedChanges);
        $published = self::getContainer()->get(PostQueries::class)->publishedBySlug($live->slug);
        self::assertSame('2020-03-05', $published->modifiedAt?->format('Y-m-d'));
    }

    public function testPostScheduleKeepsTheLiveVersionUntilDueAndManualPublicationCancelsAnotherSchedule(): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Original', 'scheduled-story', $this->doc('Original body.'));
        $post = $posts->publish($post->id, $post->version);
        $draft = $posts->save($post->id, $post->version, 'Planned update', $post->slug, $this->doc('Planned body.'), excerpt: 'Planned excerpt.');
        $this->workflow()->schedule('post', $post->id, $draft->version, $this->clock->now()->modify('+1 hour'));
        $edited = $posts->save($post->id, $draft->version, 'Planned update, revised', $post->slug, $this->doc('Revised body.'));
        self::assertSame('Original', self::getContainer()->get(PostQueries::class)->publishedBySlug($post->slug)->title);
        $this->clock->sleep(3601);
        self::assertSame(1, self::getContainer()->get(ManagePublications::class)->publishDue()['published']);
        self::assertSame('Planned update, revised', self::getContainer()->get(PostQueries::class)->publishedBySlug($post->slug)->title);
        $current = $posts->get($post->id);
        self::assertSame($edited->document, $current->document);
        $this->workflow()->schedule('post', $post->id, $current->version, $this->clock->now()->modify('+1 day'));
        $posts->publish($post->id, $current->version);
        self::assertNull($this->workflow()->state('post', $post->id)['schedule']);
    }

    public function testAnonymousPreviewHasScopedMediaDisabledFormsNoIndexAndRevocation(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('contact-form', $plugins->get('contact-form')->version);
        $path = tempnam(sys_get_temp_dir(), 'preview-image-');
        $img = imagecreatetruecolor(30, 20);
        imagepng($img, $path);
        imagedestroy($img);
        try {
            $image = self::getContainer()->get(MediaLibrary::class)->upload($path, 'private.png');
        } finally {
            unlink($path);
        }
        $doc = $this->doc('Unpublished private words.');
        $doc['content'][] = ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$image->id, 'alt' => 'Only this draft']];
        $doc['content'][] = ['type' => 'dynamicBlock', 'attrs' => ['name' => 'contact.form', 'settings' => []]];
        $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'Private draft', 'private-preview', $doc);
        $state = $this->workflow()->shareIfCurrent('page', $page->id, $page->version, 7, null);
        $url = $state['preview']['url'];
        $this->browser->request('GET', '/private-preview');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/media/images/'.$image->id);
        self::assertResponseStatusCodeSame(404);
        $crawler = $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[aria-label="Draft preview"]', 'read-only');
        self::assertSelectorTextContains('main', 'Unpublished private words.');
        self::assertSelectorExists('form.contact-form input[disabled]');
        self::assertSelectorNotExists('script');
        self::assertResponseHeaderSame('X-Robots-Tag', 'noindex, nofollow, noarchive');
        self::assertResponseHeaderSame('Referrer-Policy', 'no-referrer');
        $assetUrl = $crawler->filter('img[alt="Only this draft"]')->attr('src');
        self::assertStringContainsString('/preview/', $assetUrl);
        $this->browser->request('GET', $assetUrl);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'image/png');
        $bad = preg_replace('/_hash=[^&]+/', '_hash=bad', $assetUrl);
        $this->browser->request('GET', $bad);
        self::assertResponseStatusCodeSame(404);
        (self::getContainer()->get(CreateAdministrator::class))('publisher@example.test', 'test-password-123');
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'publisher@example.test', '_password' => 'test-password-123']);
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.site-account-menu');
        self::assertSelectorNotExists('script, .site-account-menu form');
        $this->workflow()->revokeIfCurrent('page', $page->id, $state['preview']['id']);
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $assetUrl);
        self::assertResponseStatusCodeSame(404);
    }

    public function testPreviewSnapshotDoesNotChangeWithTheDraftAndExpires(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Shared version', 'shared-version', $this->doc('Shared text.'));
        $state = $this->workflow()->shareIfCurrent('page', $page->id, $page->version, 1, null);
        $url = $state['preview']['url'];
        $pages->save($page->id, $page->version, 'PRIVATE new version', $page->slug, $this->doc('PRIVATE unshared text.'));
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main', 'Shared text.');
        self::assertSelectorTextNotContains('main', 'PRIVATE');
        $this->clock->sleep(86401);
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(404);
    }

    public function testFailedSchedulesStayVisibleAndPublishTheCorrectedDraftOnceRescheduled(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Planned page', 'planned-later', $this->doc('Planned body'));
        $this->workflow()->schedule('page', $page->id, $page->version, $this->clock->now()->modify('+1 hour'));
        $emptied = $pages->save($page->id, $page->version, 'Planned page', 'planned-later', ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph']]]);
        $other = $pages->save(bin2hex(random_bytes(16)), 0, 'Another page', 'another-page', $this->doc('Another page body'));
        $this->workflow()->schedule('page', $other->id, $other->version, $this->clock->now()->modify('+61 minutes'));
        $this->clock->sleep(3661);
        self::assertSame(['published' => 1, 'failed' => 1], self::getContainer()->get(ManagePublications::class)->publishDue());
        $state = $this->workflow()->state('page', $page->id);
        self::assertSame('failed', $state['schedule']['status']);
        self::assertSame('Add some content before publishing.', $state['schedule']['error']);
        self::assertSame('draft', $pages->get($page->id)->status);
        self::assertSame('Another page', self::getContainer()->get(PublishedPages::class)->bySlug('another-page')->title);
        self::assertSame(['published' => 0, 'failed' => 0], self::getContainer()->get(ManagePublications::class)->publishDue());
        $corrected = $pages->save($page->id, $emptied->version, 'Corrected page', 'planned-later', $this->doc('Corrected body'));
        $this->workflow()->schedule('page', $page->id, $corrected->version, $this->clock->now()->modify('+1 hour'), $state['schedule']['revision']);
        $this->clock->sleep(3601);
        self::assertSame(['published' => 1, 'failed' => 0], self::getContainer()->get(ManagePublications::class)->publishDue());
        self::assertSame('Corrected page', self::getContainer()->get(PublishedPages::class)->bySlug('planned-later')->title);
    }

    public function testScheduleReloadsAndRunsAtTheChosenInstantAcrossWorkerTimezones(): void
    {
        $timezone = date_default_timezone_get();
        try {
            date_default_timezone_set('Europe/Paris');
            $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'Timed page', 'timed-page', $this->doc('Publish on time.'));
            $at = new \DateTimeImmutable('2030-06-01 10:00:00', new \DateTimeZone('Europe/Paris'));
            $this->workflow()->schedule('page', $page->id, $page->version, $at);

            self::ensureKernelShutdown();
            date_default_timezone_set('America/Los_Angeles');
            $clock = new MockClock($at->modify('-1 second'), 'America/Los_Angeles');
            Clock::set($clock);
            self::bootKernel();
            self::assertSame('2030-06-01T08:00:00+00:00', $this->workflow()->state('page', $page->id)['schedule']['at']);

            $worker = self::getContainer()->get(ManagePublications::class);
            self::assertSame(['published' => 0, 'failed' => 0], $worker->publishDue());
            $clock->sleep(1);
            self::assertSame(['published' => 1, 'failed' => 0], $worker->publishDue());
            self::assertSame('Timed page', self::getContainer()->get(PublishedPages::class)->bySlug('timed-page')->title);
        } finally {
            date_default_timezone_set($timezone);
        }
    }

    public function testWorkerContinuesAfterAFailedFlushClosesTheEntityManager(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $first = $pages->save(bin2hex(random_bytes(16)), 0, 'First due', 'first-due', $this->doc('First draft'));
        $second = $pages->save(bin2hex(random_bytes(16)), 0, 'Second due', 'second-due', $this->doc('Second draft'));
        $this->workflow()->schedule('page', $first->id, $first->version, $this->clock->now()->modify('+1 minute'));
        $this->workflow()->schedule('page', $second->id, $second->version, $this->clock->now()->modify('+2 minutes'));
        $manager = self::getContainer()->get(EntityManagerInterface::class);
        $manager->getEventManager()->addEventListener([Events::postUpdate], new class($first->id) {
            public function __construct(private readonly string $contentId)
            {
            }

            public function postUpdate(PostUpdateEventArgs $event): void
            {
                $item = $event->getObject();
                if ($item instanceof ScheduledPublication && $item->contentId === $this->contentId) {
                    throw new UserFacingError('This scheduled update failed.');
                }
            }
        });
        $this->clock->sleep(120);
        self::assertSame(['published' => 1, 'failed' => 1], self::getContainer()->get(ManagePublications::class)->publishDue());
        self::assertSame('failed', $this->workflow()->state('page', $first->id)['schedule']['status']);
        self::assertSame('published', $pages->get($second->id)->status);
    }

    public function testPreviewMediaIsScopedToItsSnapshotAndReplacingOrPublishingRevokesTheOldLink(): void
    {
        $media = self::getContainer()->get(MediaLibrary::class);
        $tmp = tempnam(sys_get_temp_dir(), 'preview-document-');
        file_put_contents($tmp, "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF\n");
        try {
            $pdf = $media->upload($tmp, 'Private.pdf');
        } finally {
            unlink($tmp);
        }
        $tmp = tempnam(sys_get_temp_dir(), 'unrelated-preview-');
        $img = imagecreatetruecolor(11, 9);
        imagepng($img, $tmp);
        imagedestroy($img);
        try {
            $unrelated = $media->upload($tmp, 'Unrelated.png');
        } finally {
            unlink($tmp);
        }
        $doc = $this->doc('A file to review');
        $doc['content'][] = ['type' => 'file', 'attrs' => ['src' => '/media/files/'.$pdf->id, 'name' => 'Private.pdf']];
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Document preview', 'document-preview', $doc);
        $links = self::getContainer()->get(PreviewLinks::class);
        $state = $this->workflow()->shareIfCurrent('page', $page->id, $page->version, 7, null);
        $first = $state['preview']['url'];
        $record = self::getContainer()->get(PublicationRepository::class)->preview('page', $page->id);
        $this->browser->request('GET', $links->media($record, $pdf->id));
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'application/pdf');
        $this->browser->request('GET', $links->media($record, $unrelated->id));
        self::assertResponseStatusCodeSame(404);
        $second = $this->workflow()->shareIfCurrent('page', $page->id, $page->version, 7, $state['preview']['id'])['preview']['url'];
        self::assertNotSame($first, $second);
        $this->browser->request('GET', $first);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $second);
        self::assertResponseIsSuccessful();
        // Publish through the kernel that handled the latest browser request.
        self::getContainer()->get(PageEditor::class)->publish($page->id, $page->version);
        $this->browser->request('GET', $second);
        self::assertResponseStatusCodeSame(404);
    }

    public function testPublishingApiUsesSavedVersionsCsrfAndTheSiteTimezone(): void
    {
        (self::getContainer()->get(CreateAdministrator::class))('publisher@example.test', 'test-password-123');
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->saveIdentity($site->get()->version, ['name' => 'Publisher', 'timezone' => 'Europe/Paris']);
        $page = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'A planned page', 'api-planned', $this->doc('A saved draft.'));
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'publisher@example.test', '_password' => 'test-password-123']);
        $crawler = $this->browser->request('GET', '/admin/editor/pages/'.$page->id);
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Europe/Paris', $config['publishingTimezone']);
        $endpoint = $config['publicationUrl'];
        $this->browser->jsonRequest('POST', $endpoint, ['action' => 'schedule', 'version' => $page->version, 'at' => '2030-06-01T10:00'], ['HTTP_X_CSRF_TOKEN' => 'bad']);
        self::assertResponseStatusCodeSame(403);
        $request = ['action' => 'schedule', 'version' => $page->version, 'at' => '2030-06-01T10:00'];
        $this->browser->jsonRequest('POST', $endpoint, $request + ['timezone' => 'UTC'], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseStatusCodeSame(409);
        $this->browser->jsonRequest('POST', $endpoint, $request + ['timezone' => $config['publishingTimezone']], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        $state = json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('2030-06-01T08:00:00+00:00', $state['schedule']['at']);
        $this->browser->jsonRequest('POST', $endpoint, ['action' => 'schedule', 'version' => $page->version + 1, 'at' => '2030-06-01T11:00', 'timezone' => $config['publishingTimezone'], 'scheduleRevision' => $state['schedule']['revision']], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseStatusCodeSame(422);
        self::assertStringContainsString('saved draft changed', $this->browser->getResponse()->getContent());
        $this->browser->jsonRequest('POST', $endpoint, ['action' => 'cancel', 'version' => $page->version, 'scheduleRevision' => $state['schedule']['revision']], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertNull(json_decode($this->browser->getResponse()->getContent(), true)['schedule']);
        $this->browser->restart();
        $this->browser->request('GET', $endpoint);
        self::assertResponseRedirects('http://localhost/login');
    }

    public static function contentTypes(): iterable
    {
        yield 'page' => ['page', PageEditor::class];
        yield 'post' => ['post', PostEditor::class];
    }

    #[DataProvider('contentTypes')]
    public function testUnconfirmedAndStalePublicationRequestsPreserveTheDraftAndSchedule(string $type, string $editor): void
    {
        (self::getContainer()->get(CreateAdministrator::class))('publisher@example.test', 'test-password-123');
        $draft = self::getContainer()->get($editor)->save(bin2hex(random_bytes(16)), 0, 'Scheduled original', 'publish-safely', $this->doc('Original draft.'));
        $id = $draft->id;
        $path = '/admin/editor/'.$type.'s/'.$id;

        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'publisher@example.test', '_password' => 'test-password-123']);
        $library = $this->browser->request('GET', '/admin/'.$type.'s');
        $staleForm = $library->filter('form[action$="/'.$id.'/publish"]')->form();
        $blockEditor = $this->browser->request('GET', $path);
        $config = json_decode($blockEditor->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $headers = ['HTTP_X_CSRF_TOKEN' => $config['csrf']];
        $schedule = ['action' => 'schedule', 'timezone' => $config['publishingTimezone'], 'at' => '2030-06-01T10:00', 'version' => $draft->version];
        $this->browser->jsonRequest('POST', $config['publicationUrl'], $schedule, $headers);
        self::assertResponseIsSuccessful();
        $first = $this->response()['schedule'];
        $this->browser->jsonRequest('POST', $config['publicationUrl'], ['action' => 'share', 'version' => $draft->version], $headers);
        self::assertResponseIsSuccessful();
        $preview = $this->response()['preview'];
        $request = ['version' => $draft->version, 'previewId' => $preview['id']];
        $this->browser->jsonRequest('POST', $config['publicationUrl'], ['action' => 'share'] + $request, $headers);
        self::assertResponseIsSuccessful();
        $preview = $this->response()['preview'];
        self::assertNotSame($request['previewId'], $preview['id']);
        foreach (['revoke', 'share'] as $action) {
            $this->browser->jsonRequest('POST', $config['publicationUrl'], ['action' => $action] + $request, $headers);
            self::assertResponseStatusCodeSame(409);
            self::assertSame('preview_conflict', $this->response()['code']);
        }

        $this->browser->submit($staleForm);
        self::assertResponseRedirects($path.'#publication', 303);
        $this->browser->jsonRequest('POST', $config['publishUrl'], ['version' => $draft->version], $headers);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('schedule_conflict', $this->response()['code']);
        self::assertSame($first, $this->response()['schedule']);
        self::assertSame('draft', self::getContainer()->get($editor)->get($id)->status);
        $this->browser->request('GET', $config['publicationUrl']);
        self::assertSame($preview, $this->response()['preview']);

        $this->browser->jsonRequest('POST', $config['publicationUrl'], [...$schedule, 'at' => '2030-06-01T11:00', 'scheduleRevision' => $first['revision']], $headers);
        self::assertResponseIsSuccessful();
        $updated = $this->response()['schedule'];
        self::assertNotSame($first['revision'], $updated['revision']);
        self::assertSame($first['version'], $updated['version']);
        $cancel = ['action' => 'cancel', 'version' => $draft->version];
        $this->browser->jsonRequest('POST', $config['publicationUrl'], [...$cancel, 'scheduleRevision' => $first['revision']], $headers);
        self::assertResponseStatusCodeSame(409);
        self::assertSame($updated, $this->response()['schedule']);
        $this->browser->jsonRequest('POST', $config['publicationUrl'], [...$cancel, 'scheduleRevision' => $updated['revision']], $headers);
        self::assertResponseIsSuccessful();
        self::assertNull($this->response()['schedule']);

        $this->browser->jsonRequest('POST', $config['publishUrl'], ['version' => $draft->version, 'scheduleRevision' => $updated['revision']], $headers);
        self::assertResponseStatusCodeSame(409);
        self::assertNull($this->response()['schedule']);
        $this->browser->jsonRequest('POST', $config['publicationUrl'], $schedule, $headers);
        self::assertResponseIsSuccessful();
        $replacement = $this->response()['schedule'];
        self::assertNotSame($first['revision'], $replacement['revision']);
        $this->browser->jsonRequest('POST', $config['publishUrl'], ['version' => $draft->version, 'scheduleRevision' => $first['revision']], $headers);
        self::assertResponseStatusCodeSame(409);
        self::assertSame($replacement, $this->response()['schedule']);

        $latest = self::getContainer()->get($editor)->save($id, $draft->version, 'Latest saved title', $draft->slug, $this->doc('Latest saved content.'));
        $publish = ['version' => $draft->version, 'scheduleRevision' => $replacement['revision']];
        $this->browser->jsonRequest('POST', $config['publishUrl'], $publish, $headers);
        self::assertResponseStatusCodeSame(409);
        self::assertArrayNotHasKey('code', $this->response());

        $this->browser->jsonRequest('POST', $config['publishUrl'], [...$publish, 'version' => $latest->version], $headers);
        self::assertResponseIsSuccessful();
        self::assertSame('published', $this->response()['status']);
        self::assertSame('Latest saved title', $this->response()['title']);
        $this->browser->request('GET', $config['publicationUrl']);
        self::assertSame(['schedule' => null, 'preview' => null], $this->response());
    }

    #[DataProvider('contentTypes')]
    public function testUnpublishingRequiresConfirmationOfTheCurrentSchedule(string $type, string $editor): void
    {
        (self::getContainer()->get(CreateAdministrator::class))('publisher@example.test', 'test-password-123');
        $pages = self::getContainer()->get($editor);
        $draft = $pages->save(bin2hex(random_bytes(16)), 0, 'Live original', 'unpublish-safely', $this->doc('Live.'));
        $live = $pages->publish($draft->id, $draft->version);
        $path = '/admin/editor/'.$type.'s/'.$live->id;
        $libraryUrl = '/admin/'.$type.'s';
        $selector = 'form[action$="/'.$live->id.'/unpublish"]';

        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'publisher@example.test', '_password' => 'test-password-123']);
        $staleForm = $this->browser->request('GET', $libraryUrl)->filter($selector)->form();
        $blockEditor = $this->browser->request('GET', $path);
        $config = json_decode($blockEditor->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $headers = ['HTTP_X_CSRF_TOKEN' => $config['csrf']];
        $version = ['version' => $live->version];
        $first = $this->workflow()->schedule($type, $live->id, $live->version, $this->clock->now()->modify('+1 day'))['schedule'];
        $updated = $this->workflow()->schedule($type, $live->id, $live->version, $this->clock->now()->modify('+2 days'), $first['revision'])['schedule'];
        $state = $this->workflow()->shareIfCurrent($type, $live->id, $live->version, 7, null);

        $this->browser->submit($staleForm);
        self::assertResponseRedirects($path.'#publication', 303);
        $this->browser->request('GET', $libraryUrl);
        self::assertSelectorNotExists($selector);
        foreach ([$version, [...$version, 'scheduleRevision' => $first['revision']]] as $payload) {
            $this->browser->jsonRequest('POST', $config['unpublishUrl'], $payload, $headers);
            self::assertResponseStatusCodeSame(409);
            self::assertSame('schedule_conflict', $this->response()['code']);
            self::assertSame($updated, $this->response()['schedule']);
        }
        self::assertSame('published', self::getContainer()->get($editor)->get($live->id)->status);
        self::assertSame($state, $this->workflow()->state($type, $live->id));

        $this->browser->jsonRequest('POST', $config['unpublishUrl'], [...$version, 'scheduleRevision' => $updated['revision']], $headers);
        self::assertResponseIsSuccessful();
        self::assertSame('draft', $this->response()['status']);
        self::assertSame(['schedule' => null, 'preview' => null], $this->workflow()->state($type, $live->id));

        $draftVersion = $this->response()['version'];
        $schedule = $this->workflow()->schedule($type, $live->id, $draftVersion, $this->clock->now()->modify('+1 day'))['schedule'];
        $this->browser->jsonRequest('POST', $config['unpublishUrl'], ['version' => $draftVersion, 'scheduleRevision' => $schedule['revision']], $headers);
        self::assertResponseIsSuccessful();
        self::assertNull($this->workflow()->state($type, $live->id)['schedule']);
    }

    private function response(): array
    {
        return json_decode($this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR);
    }
}
