<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\TestNetwork;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Identity\Contracts\ActiveAccounts;
use Cms89\Cms\Media\Contracts\ImageVariants;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Directory\Domain\Category;
use Cms89\Directory\Domain\Entry;
use Cms89\Directory\Domain\EntryData;
use Cms89\Events\Domain\Event;
use Cms89\Events\Domain\EventDetails;
use Cms89\Events\Domain\Events;
use Cms89\Events\Domain\EventStatus;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\Lock\LockFactory;

final class EventsPluginTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $database;
    /** @var list<string> */
    private array $files = [];
    /** @var array{mixed, mixed} */
    private array $environment;

    protected function setUp(): void
    {
        $this->database = tempnam(sys_get_temp_dir(), 'cms89-events-');
        $this->environment = [$_SERVER['DATABASE_URL'] ?? null, $_ENV['DATABASE_URL'] ?? null];
        $_SERVER['DATABASE_URL'] = $_ENV['DATABASE_URL'] = 'sqlite:///'.$this->database;

        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $entities = self::getContainer()->get(EntityManagerInterface::class);
        (new SchemaTool($entities))->createSchema($entities->getMetadataFactory()->getAllMetadata());
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        foreach (array_unique([$this->database, ...$this->files]) as $file) {
            if (is_file($file)) {
                unlink($file);
            }
        }
        [$server, $env] = $this->environment;
        unset($_SERVER['DATABASE_URL'], $_ENV['DATABASE_URL']);
        if (null !== $server) {
            $_SERVER['DATABASE_URL'] = $server;
        }
        if (null !== $env) {
            $_ENV['DATABASE_URL'] = $env;
        }
    }

    public function testUpcomingKeepsDateOnlyEventsUntilTheNextLocalMidnight(): void
    {
        $day = new \DateTimeImmutable('2031-12-05', new \DateTimeZone('Europe/Paris'));
        $events = self::getContainer()->get(Events::class);
        $event = new Event(new EventDetails('Market', 'Winter market', 'Square', $day, timeUnconfirmed: true), null, 'City', EventStatus::Published);
        $events->save($event, null, static function (): void {});
        $end = $day->modify('+90 days');
        self::assertSame([$event], $events->forMonth($day->modify('+12 hours'), $end));
        self::assertSame([], $events->forMonth($day->modify('+1 day'), $end));

        $events->save($event, 1, static fn () => $event->setStatus(EventStatus::Published));
        self::assertSame(2, $event->version());
    }

    public function testAnUnconfirmedTimePublishesTheLocalDateWithoutMidnight(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        $plugins->configure('events', $plugins->get('events')->version, [
            'language' => 'fr', 'timezone' => 'Europe/Paris',
        ]);
        self::getContainer()->get(ManageUsers::class)->create('events-admin@example.test', 'test-password-123', 'admin');

        $this->login('events-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events/new');
        self::assertSelectorExists('input[name="event_form[timeUnconfirmed]"]');
        $data = $this->eventFields('Noël des voisins', '2031-12-05T18:15', '2031-12-05T19:00');
        $data['event_form[timeUnconfirmed]'] = '1';
        $this->browser->submitForm('Enregistrer l’événement', $data);
        self::assertResponseRedirects('/admin/plugins/events', 303);
        $this->browser->restart();

        $calendar = $this->browser->request('GET', '/features/events?eventsMonth=2031-12');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.events-date[datetime="2031-12-05"]');
        self::assertSelectorTextContains('.events-card-when', 'Horaire à confirmer');
        self::assertSelectorTextNotContains('.events-card-when', '00:00');
        self::assertSelectorTextNotContains('.events-card-when', '18:15');
        $detail = $calendar->filter('.events-card h3 a')->attr('href');
        self::assertNotNull($detail);

        $this->browser->request('GET', $detail);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.events-detail time[datetime="2031-12-05"]');
        self::assertSelectorCount(1, '.events-detail time');
        self::assertSelectorTextContains('.events-detail-info', 'Horaire à confirmer');
    }

    public function testEventSubmissionWaitsForTimezoneChanges(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        self::getContainer()->get(ManageUsers::class)->create('events-admin@example.test', 'test-password-123', 'admin');
        $this->login('events-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events/new');
        $lock = self::getContainer()->get(LockFactory::class)->createLock('cms89.events.timezone');
        self::assertTrue($lock->acquire());
        try {
            $this->browser->submitForm('Save event', $this->eventFields('Festival') + ['event_form[timeUnconfirmed]' => '1']);
            self::assertResponseStatusCodeSame(409);
            self::assertSame([], self::getContainer()->get(Events::class)->forManagement());
        } finally {
            $lock->release();
        }
    }

    public function testCalendarRejectsAnOldZoneAndHandlesSkippedMidnight(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        self::getContainer()->get(ManageUsers::class)->create('events-admin@example.test', 'test-password-123', 'admin');
        $this->login('events-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events/new');
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->configure('events', $plugins->get('events')->version, ['timezone' => 'America/Santiago']);
        $fields = $this->eventFields('Festival', '2031-09-06T18:00', '2031-09-08T17:00');
        $this->browser->submitForm('Save event', $fields);
        self::assertResponseStatusCodeSame(409);
        self::assertSame([], self::getContainer()->get(Events::class)->forManagement());

        $this->browser->request('GET', '/admin/plugins/events/new');
        $this->browser->submitForm('Save event', $fields);
        self::assertResponseRedirects();
        $this->browser->request('GET', '/admin/plugins/events/new');
        $this->browser->submitForm('Save event', $this->eventFields('Market', '2031-09-07T12:00') + ['event_form[timeUnconfirmed]' => '1']);
        self::assertResponseRedirects();
        $calendar = self::getContainer()->get(\Cms89\Events\Application\Calendar::class);
        $days = $calendar->present(new \Cms89\Events\Application\MonthQuery('2031-09'), '/events')['days'];
        self::assertSame([6 => 1, 7 => 2, 8 => 1], array_map(count(...), $days));
    }

    public function testChangingTimezonePreservesCalendarDaysAndTimedInstants(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        $plugins->configure('events', $plugins->get('events')->version, ['timezone' => 'Europe/Paris']);
        self::getContainer()->get(ManageUsers::class)->create('events-admin@example.test', 'test-password-123', 'admin');

        $day = new \DateTimeImmutable('2031-12-01', new \DateTimeZone('Europe/Paris'));
        $events = self::getContainer()->get(Events::class);
        $market = new Event(new EventDetails('Market', 'Winter market', 'Square', $day, timeUnconfirmed: true), null, 'City', EventStatus::Published);
        $concert = new Event(new EventDetails('Concert', 'Winter concert', 'Square', $day), null, 'City', EventStatus::Published);
        $events->save($market, null, static function (): void {});
        $events->save($concert, null, static function (): void {});

        $this->login('events-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events');
        $this->browser->submitForm('Save settings', ['calendar_settings_form[timezone]' => 'America/New_York']);
        self::assertResponseRedirects('/admin/plugins/events', 303);
        $this->browser->followRedirect();

        $events = self::getContainer()->get(Events::class);
        $start = new \DateTimeImmutable('2031-12-01', new \DateTimeZone('America/New_York'));
        $december = $events->forMonth($start, $start->modify('+1 month'));
        self::assertCount(1, $december);
        self::assertSame($market->id(), $december[0]->id());
        self::assertEquals($start, $december[0]->details()->startsAt);
        self::assertEquals($day, $events->find($concert->id())?->details()->startsAt);
    }

    public function testAdministratorSavesCalendarSettings(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        self::getContainer()->get(ManageUsers::class)->create('events-admin@example.test', 'test-password-123', 'admin');

        $this->login('events-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events');
        $this->browser->submitForm('Save settings', [
            'calendar_settings_form[heading]' => 'Agenda du quartier',
            'calendar_settings_form[organizer]' => 'Maison de quartier',
            'calendar_settings_form[language]' => 'fr',
            'calendar_settings_form[timezone]' => 'Europe/Paris',
        ]);
        self::assertResponseRedirects('/admin/plugins/events', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('body', 'Paramètres de l’agenda enregistrés.');
        $settings = self::getContainer()->get(PluginManager::class)->settings('events');
        self::assertSame(['Agenda du quartier', 'Maison de quartier', 'fr', 'Europe/Paris'], [$settings['heading'], $settings['organizer'], $settings['language'], $settings['timezone']]);

        $this->browser->submitForm('Enregistrer les paramètres', ['calendar_settings_form[heading]' => str_repeat('x', 121)]);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('Agenda du quartier', self::getContainer()->get(PluginManager::class)->settings('events')['heading']);
    }

    public function testThePluginScreenSetsUpAPageThatShowsTheCalendar(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        self::getContainer()->get(ManageUsers::class)->create('events-admin@example.test', 'test-password-123', 'admin');
        $this->login('events-admin@example.test');

        $screen = $this->browser->request('GET', '/admin/plugins/events');
        self::assertSelectorTextContains('.plugin-placements', 'Add the “Event calendar” block to a page');
        $this->browser->click($screen->selectLink('Create a page with this block')->link());
        self::assertResponseIsSuccessful();
        $config = json_decode($this->browser->getCrawler()->filter('[data-editor-config]')->attr('data-editor-config') ?? '', true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Event calendar', $config['page']['title']);
        self::assertSame(0, $config['page']['version']);
        self::assertSame(['name' => 'events.calendar', 'settings' => ['showGrid' => true]], $config['page']['document']['content'][0]['attrs']);

        $editor = self::getContainer()->get(PageEditor::class);
        $page = $editor->save($config['page']['id'], 0, $config['page']['title'], 'event-calendar', $config['page']['document']);
        $this->browser->request('GET', '/admin/plugins/events');
        self::assertSelectorTextContains('.plugin-placements', 'Publish this page to show it to visitors');
        self::assertSelectorExists('.plugin-placements a[href="/admin/editor/pages/'.$page->id.'"]');
        self::assertSelectorNotExists('.plugin-placements a[href^="/admin/editor/new"]');

        $editor->publish($page->id, $page->version);
        $this->browser->request('GET', '/admin/plugins/events');
        self::assertSelectorTextContains('.plugin-placements .status-badge', 'Live');
        self::assertSelectorExists('.plugin-placements a[href="/event-calendar"]');

        $plugins->disable('events', $plugins->get('events')->version);
        $blank = $this->browser->request('GET', '/admin/editor/new?block=events.calendar');
        $config = json_decode($blank->filter('[data-editor-config]')->attr('data-editor-config') ?? '', true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('', $config['page']['title']);
        self::assertSame([['type' => 'paragraph']], $config['page']['document']['content']);
    }

    public function testAssociationPublishesAnEventInTheEmbeddedMonthlyCalendar(): void
    {
        $this->browser->request('GET', '/features/events');
        self::assertResponseStatusCodeSame(404);

        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        $plugins->configure('events', $plugins->get('events')->version, [
            'language' => 'fr', 'timezone' => 'Europe/Paris', 'organizer' => 'Association du quartier', 'heading' => 'Agenda',
        ]);
        $editor = self::getContainer()->get(PageEditor::class);
        $page = $editor->save(bin2hex(random_bytes(16)), 0, 'Agenda du quartier', 'agenda', [
            'version' => 1, 'type' => 'doc',
            'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Présentation de l’agenda']]],
                ['type' => 'dynamicBlock', 'attrs' => ['name' => 'events.calendar', 'settings' => ['showGrid' => true]]],
                ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Les agendas à consulter']]],
            ],
        ]);
        $editor->publish($page->id, $page->version);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $configuration = $site->get();
        $site->save($configuration->version, $configuration->homepageId, [[
            'id' => bin2hex(random_bytes(16)), 'type' => 'page', 'target' => $page->id, 'label' => 'Agenda', 'children' => [],
        ]]);
        self::getContainer()->get(ManageUsers::class)->create('events-admin@example.test', 'test-password-123', 'admin');

        $this->login('events-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events');
        self::assertSelectorExists('html[data-admin-shell] #main.workspace-main .plugin-workspace');
        self::assertSelectorExists('.plugin-placements a[href="/agenda"]');
        $this->browser->request('GET', '/admin/plugins/events/new');
        self::assertSelectorTextContains('label[for="event_form_startsAt"]', 'Début');
        $data = $this->eventFields('Journée des voisins', '2031-04-30T18:30', '2031-05-02T09:00');
        $this->browser->submitForm('Enregistrer l’événement', $data);
        self::assertResponseRedirects('/admin/plugins/events', 303);
        $this->browser->restart();

        $calendar = $this->browser->request('GET', '/agenda?eventsMonth=2031-04');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('#events-month', 'avril 2031');
        self::assertSelectorExists('a[href="/agenda"][aria-current="page"]');
        self::assertSelectorTextContains('.events-card h3', 'Journée des voisins');
        self::assertSelectorCount(1, '.events-day-scheduled');
        self::assertSelectorExists('.events-date[datetime="2031-04-30T18:30:00+02:00"]');
        self::assertSelectorTextContains('.events-organizer', 'Association du quartier');
        $detail = $calendar->filter('.events-card h3 a')->attr('href');
        self::assertNotNull($detail);
        $this->browser->click($calendar->filter('a[aria-label="Mois suivant"]')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('#events-month', 'mai 2031');
        self::assertSelectorCount(2, '.events-day-scheduled');
        self::assertSelectorTextContains('.events-card h3', 'Journée des voisins');

        $this->browser->request('GET', $detail);
        self::assertResponseIsSuccessful();
        self::assertStringStartsWith('/agenda/events/', $detail);
        self::assertSelectorCount(1, 'main h1');
        self::assertSelectorTextSame('main h1', 'Journée des voisins');
        self::assertSelectorTextNotContains('main', 'Présentation de l’agenda');
        self::assertSelectorTextNotContains('main', 'Les agendas à consulter');
        self::assertSelectorNotExists('main .embedded-block, main .events-calendar');
        self::assertSelectorExists('a[href="/agenda"][aria-current="location"]');
        self::assertSelectorExists('.public-breadcrumbs a[href="/agenda"]');
        self::assertSelectorTextSame('.public-breadcrumbs [aria-current="page"]', 'Journée des voisins');
        self::assertSelectorExists('link[rel="canonical"][href$="'.$detail.'"]');
        self::assertSelectorExists('.events-detail a[href="/agenda?eventsMonth=2031-04#events-calendar"]');
        self::assertSelectorTextContains('.events-detail-info', 'Maison de quartier');
        self::assertSelectorExists('a[href="https://example.test/booking"]');

        $this->browser->request('GET', '/features/events?eventsMonth=2031-06');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.events-empty', 'Aucun événement prévu ce mois-ci.');
        $this->browser->request('GET', '/features/events?eventsMonth=2031-13');
        self::assertResponseStatusCodeSame(400);
        $this->browser->request('GET', '/agenda/events/propose');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, 'main h1');
        self::assertSelectorTextSame('main h1', 'Proposer un événement');
        self::assertSelectorTextNotContains('main', 'Présentation de l’agenda');
        self::assertSelectorTextNotContains('main', 'Les agendas à consulter');
        self::assertSelectorExists('.public-breadcrumbs a[href="/agenda"]');
        $this->browser->request('GET', '/agenda/events/new');
        self::assertResponseRedirects('/login?_target_path=/agenda/events/new', 303);
    }

    public function testPublicProposalOffersAnEditorialContactAndRejectsAnUnlinkedAccount(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        foreach (['events', 'directory', 'contact-form'] as $name) {
            $plugins->enable($name, $plugins->get($name)->version);
        }
        self::getContainer()->get(ManageUsers::class)->create('unlinked-events@example.test', 'test-password-123', 'user');
        $this->browser->request('GET', '/features/events/propose');
        self::assertSelectorTextNotContains('main', 'Contact the site team');
        $editor = self::getContainer()->get(PageEditor::class);
        $contact = $editor->save(bin2hex(random_bytes(16)), 0, 'Contact', 'contact', ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'dynamicBlock', 'attrs' => ['name' => 'contact.form', 'settings' => []]],
        ]]);
        $editor->publish($contact->id, $contact->version);
        $this->browser->request('GET', '/features/events');
        self::assertSelectorExists('a.events-submit[href="/features/events/propose"]');
        $this->browser->clickLink('Propose an event');
        self::assertSelectorExists('a[href="/login?_target_path=/account/events/new"]');
        self::assertSelectorExists('a[href="/contact"]');

        $this->login('unlinked-events@example.test');
        $this->browser->request('GET', '/account/events/new');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.events-proposal-paths', 'No published business is linked');
        self::assertSelectorNotExists('form[name="event_form"]');
        $this->browser->request('POST', '/account/events/new', ['event_form' => ['title' => 'An event']]);
        self::assertResponseStatusCodeSame(403);
    }

    public function testAdministratorSelectsACoverFromTheCmsMediaLibrary(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        self::getContainer()->get(ManageUsers::class)->create('events-media-admin@example.test', 'test-password-123', 'admin');
        $asset = self::getContainer()->get(MediaLibrary::class)->upload($this->picture(), 'workshop.png');
        $this->rememberImage($asset->id);
        $source = '/media/images/'.$asset->id;
        $this->browser->request('GET', $source);
        self::assertResponseStatusCodeSame(404);

        $this->login('events-media-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events/new');
        self::assertSelectorExists('[data-site-image-field="event_form_coverPicker"]');
        $values = $this->eventFields('Garden workshop');
        $this->browser->submitForm('Save event', $values + ['event_form[coverPicker]' => '{"src":"https://example.test/other.png","alt":"unsafe"}']);
        self::assertResponseStatusCodeSame(422);
        $this->browser->submitForm('Save event', $values + ['event_form[coverPicker]' => json_encode(['src' => $source, 'alt' => 'Plants in a garden'])]);
        self::assertResponseRedirects('/admin/plugins/events', 303);

        $this->browser->restart();
        $calendar = $this->browser->request('GET', '/features/events?eventsMonth=2031-04');
        self::assertSelectorExists('.events-card img[src="'.$source.'/sizes/320"]');
        $this->browser->click($calendar->selectLink('Garden workshop')->link());
        self::assertSelectorCount(1, 'main h1');
        self::assertSelectorTextSame('main h1', 'Garden workshop');
        self::assertSelectorExists('.events-cover img[src="'.$source.'/sizes/1280"][alt="Plants in a garden"]');
        self::assertSelectorExists('meta[property="og:image"][content$="'.$source.'/sizes/1280"]');
        $this->browser->request('GET', $source.'/sizes/640');
        self::assertResponseIsSuccessful();
    }

    public function testDirectoryOwnerCanProposeAndCancelWithAdministratorApproval(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        foreach (['events', 'directory'] as $name) {
            $plugins->enable($name, $plugins->get($name)->version);
        }
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('events-admin@example.test', 'test-password-123', 'admin');
        $users->create('event-shop@example.test', 'test-password-123', 'user');
        $users->create('event-neighbor@example.test', 'test-password-123', 'user');
        $accounts = self::getContainer()->get(ActiveAccounts::class);
        $category = new Category('Shops');
        $entry = new Entry('market-for-events', new EntryData('The Market', 'Shops', '3 Place du Marché', 'Market and local shops.'), $category);
        $entry->administer($accounts->idByEmail('event-shop@example.test'), true);
        $other = new Entry('other-market', new EntryData('Another Market', 'Shops', '4 Place du Marché', 'Another community market.'), $category);
        $other->administer($accounts->idByEmail('event-neighbor@example.test'), true);
        $entities = self::getContainer()->get(EntityManagerInterface::class);
        $entities->persist($category);
        $entities->persist($entry);
        $entities->persist($other);
        $entities->flush();

        $this->browser->request('GET', '/account/events/new');
        self::assertResponseRedirects();

        $editor = self::getContainer()->get(PageEditor::class);
        $page = $editor->save(bin2hex(random_bytes(16)), 0, 'Market calendar', '0', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Editorial introduction to the market calendar.']]],
                ['type' => 'dynamicBlock', 'attrs' => ['name' => 'events.calendar', 'settings' => ['showGrid' => true]]],
            ],
        ]);
        $editor->publish($page->id, $page->version);
        $this->login('event-shop@example.test');
        $this->browser->request('GET', '/0');
        self::assertSelectorExists('a.events-submit[href="/0/events/new"]');
        $this->browser->clickLink('Propose an event');
        self::assertSelectorTextSame('main h1', 'Propose an event');
        self::assertSelectorTextNotContains('main', 'Editorial introduction to the market calendar.');
        self::assertSelectorExists('.public-breadcrumbs a[href="/0"]');
        self::assertSelectorExists('main a[href="/0#events-calendar"]');
        self::assertSelectorTextContains('#event_form_organizer', 'The Market');
        self::assertSelectorTextNotContains('#event_form_organizer', 'Another Market');
        self::assertSelectorNotExists('#event_form_status');
        $this->browser->submitForm('Submit for review', $this->eventFields('Market tasting', '2031-04-08T19:00', '2031-04-08T18:00'));
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.events-form', 'The end must be after the start.');
        $form = $this->browser->getCrawler()->selectButton('Submit for review')->form($this->eventFields('Market tasting') + [
            'event_form[coverAlt]' => 'Products at the market',
        ]);
        $request = $form->getPhpValues();
        $forged = $request;
        $forged['event_form']['organizer'] = $other->navigationId();
        $this->browser->request('POST', $form->getUri(), $forged);
        self::assertResponseStatusCodeSame(422);
        $this->browser->request('POST', $form->getUri(), $request, ['event_form' => [
            'coverFile' => new UploadedFile($this->picture(), 'market-tasting.png', 'image/png', test: true),
        ]]);
        self::assertResponseRedirects('/account/events', 303);
        $mine = $this->browser->followRedirect();
        self::assertSelectorTextContains('.events-records', 'Awaiting review');
        $ownerEdit = $mine->selectLink('Market tasting')->link()->getUri();
        preg_match('~([a-f0-9]{32})/edit$~D', $ownerEdit, $matches);
        self::assertArrayHasKey(1, $matches);
        $id = $matches[1];
        $cover = self::getContainer()->get(Events::class)->find($id)->cover();
        self::assertSame('Products at the market', $cover?->alt);
        $this->rememberImage($cover->assetId);
        $assetUrl = '/media/images/'.$cover->assetId;
        $ownerCover = '/account/events/'.$id.'/cover';
        $this->browser->request('GET', $ownerCover);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', $assetUrl.'/sizes/640');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/events/'.$id);
        self::assertResponseStatusCodeSame(404);

        $this->browser->restart();
        $this->login('event-neighbor@example.test');
        $this->browser->request('GET', $ownerCover);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $ownerEdit);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/plugins/events/'.$id.'/edit');
        self::assertResponseStatusCodeSame(403);

        $this->browser->restart();
        $this->login('events-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events/'.$id.'/edit?status=pending&q=Market');
        $form = $this->browser->getCrawler()->selectButton('Save event')->form();
        $values = $form->getPhpValues();
        $values['event_form']['status'] = '';
        $this->browser->request('POST', $form->getUri(), $values);
        self::assertResponseStatusCodeSame(422);
        $this->browser->submitForm('Save event', ['event_form[status]' => 'published']);
        self::assertResponseRedirects('/admin/plugins/events?status=pending&q=Market', 303);
        $this->browser->restart();
        $this->browser->request('GET', '/features/events?eventsMonth=2031-04');
        self::assertSelectorTextContains('.events-card', 'Market tasting');
        self::assertSelectorTextContains('.events-organizer', 'The Market');
        self::assertSelectorExists('.events-card img[src="'.$assetUrl.'/sizes/320"]');
        $this->browser->request('GET', '/events/'.$id);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.events-cover img[alt="Products at the market"]');
        $this->browser->request('GET', $assetUrl.'/sizes/640');
        self::assertResponseIsSuccessful();

        $this->login('event-shop@example.test');
        $this->browser->request('GET', $ownerEdit);
        $this->browser->submitForm('Submit for review', ['event_form[title]' => 'Stale update', 'event_form[version]' => '1']);
        self::assertResponseStatusCodeSame(409);
        $this->browser->request('GET', $ownerEdit);
        $this->browser->submitForm('Submit for review', ['event_form[title]' => 'Spring market tasting']);
        self::assertResponseRedirects('/account/events', 303);
        $this->browser->request('GET', '/account/events?status=pending');
        self::assertSelectorExists('.account-sections a[aria-current="page"][href="/account/events"]');
        self::assertSelectorExists('.account-sections a[href="/account/security"]');
        self::assertSelectorExists('.site-account-menu a[href="/account/events"]');
        self::assertSelectorTextContains('.events-records', 'Spring market tasting');
        $this->browser->request('GET', '/account/events?status=published');
        self::assertSelectorTextNotContains('.events-page', 'Spring market tasting');
        $this->browser->request('GET', '/events/'.$id);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $assetUrl.'/sizes/640');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $ownerEdit);
        $this->browser->submitForm('Cancel event');
        self::assertResponseRedirects('/account/events', 303);
        $this->browser->request('GET', $ownerEdit);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/events/'.$id);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $assetUrl.'/sizes/640');
        self::assertResponseStatusCodeSame(404);
    }

    public function testCalendarFiltersByPeriodAndOrganizerWithoutShowingPendingEvents(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        $plugins->configure('events', $plugins->get('events')->version, ['language' => 'fr', 'timezone' => 'Europe/Paris']);
        $today = new \DateTimeImmutable('today', new \DateTimeZone('Europe/Paris'));
        $manager = self::getContainer()->get(EntityManagerInterface::class);
        foreach ([
            ['Lecture publique', 'La librairie', $today->setTime(16, 0), EventStatus::Published],
            ['Lecture privée', 'La librairie', $today->setTime(17, 0), EventStatus::Pending],
            ['Rencontre du lendemain', 'La librairie', $today->modify('+1 day')->setTime(16, 0), EventStatus::Published],
            ['Concert', 'La halle', $today->setTime(16, 0), EventStatus::Published],
        ] as [$title, $organizer, $startsAt, $status]) {
            $manager->persist(new Event(new EventDetails($title, 'Une sortie ouverte aux habitants.', 'Quartier', $startsAt), null, $organizer, $status));
        }
        $manager->flush();

        $this->browser->request('GET', '/features/events?eventsPeriod=today&eventsSearch=librairie');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.events-periods a[aria-current]', 'Aujourd’hui');
        self::assertSelectorCount(1, '.events-card');
        self::assertSelectorTextContains('.events-card h3', 'Lecture publique');
        self::assertSelectorExists('a[href="/features/events?eventsPeriod=today#events-calendar"]');
        $this->browser->request('GET', '/features/events?eventsPeriod=today&eventsSearch=inexistant');
        self::assertSelectorTextContains('.events-empty', 'Aucun événement ne correspond à la recherche.');
        $this->browser->request('GET', '/features/events?eventsPeriod=invalid');
        self::assertResponseStatusCodeSame(400);
    }

    public function testDaylightSavingTransitionsPreserveExistingInstantsAndRejectNonexistentTimes(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('events', $plugins->get('events')->version);
        $plugins->configure('events', $plugins->get('events')->version, ['timezone' => 'Europe/Paris']);
        self::getContainer()->get(ManageUsers::class)->create('events-admin@example.test', 'test-password-123', 'admin');

        $event = new Event(new EventDetails('Early performance', 'A performance.', 'Local hall',
            new \DateTimeImmutable('2031-10-26T00:30:00+00:00')), null, 'Theatre', EventStatus::Published);
        $manager = self::getContainer()->get(EntityManagerInterface::class);
        $manager->persist($event);
        $manager->flush();

        $this->login('events-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/events/new');
        $this->browser->submitForm('Save event', $this->eventFields('Invalid wall time', '2031-03-30T02:30'));
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.events-workspace-form', 'Choose a valid date and time in the calendar time zone.');

        $this->browser->request('GET', '/admin/plugins/events/'.$event->id().'/edit');
        $this->browser->submitForm('Save event', ['event_form[title]' => 'Early concert']);
        self::assertResponseRedirects('/admin/plugins/events', 303);
        $this->browser->request('GET', '/events/'.$event->id());
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.events-detail-info time[datetime="2031-10-26T02:30:00+02:00"]');
    }

    private function picture(): string
    {
        $path = tempnam(sys_get_temp_dir(), 'cms89-event-cover-');
        $this->files[] = $path;
        $image = imagecreatetruecolor(720, 480);
        imagefill($image, 0, 0, random_int(0, 0xFFFFFF));
        imagepng($image, $path);

        return $path;
    }

    private function rememberImage(string $id): void
    {
        $source = self::getContainer()->get(MediaLibrary::class)->binary($id);
        $this->files[] = $source->path;
        $variants = self::getContainer()->get(ImageVariants::class);
        foreach (ImageVariants::WIDTHS as $width) {
            $this->files[] = $variants->get($source, $width)->path;
        }
    }

    /** @return array<string, string> */
    private function eventFields(string $title, string $start = '2031-04-08T18:00', string $end = ''): array
    {
        return [
            'event_form[title]' => $title, 'event_form[startsAt]' => $start, 'event_form[endsAt]' => $end,
            'event_form[location]' => 'Maison de quartier', 'event_form[description]' => 'An open gathering for the neighborhood.',
            'event_form[url]' => 'https://example.test/booking',
        ];
    }

    private function login(string $email): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $email, '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }
}
