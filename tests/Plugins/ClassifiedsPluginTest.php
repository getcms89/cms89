<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestNetwork;
use App\Tests\Support\UsesIsolatedDatabase;
use Cms89\Classifieds\Application\ContactRelay;
use Cms89\Classifieds\Application\PhotoStorage;
use Cms89\Classifieds\Domain\Category;
use Cms89\Classifieds\Domain\Listing;
use Cms89\Classifieds\Domain\ListingContent;
use Cms89\Classifieds\Domain\ListingRepository;
use Cms89\Classifieds\Domain\ListingStatus;
use Cms89\Classifieds\Domain\Topic;
use Cms89\Classifieds\Domain\TopicRepository;
use Cms89\Classifieds\Infrastructure\ClassifiedsAiModeration;
use Cms89\Classifieds\UI\BrowseQuery;
use Cms89\Classifieds\UI\ContactType;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Identity\Contracts\ActiveAccounts;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Form\FormFactoryInterface;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Contracts\Translation\TranslatorInterface;

final class ClassifiedsPluginTest extends WebTestCase
{
    use LogsIn;

    use UsesIsolatedDatabase {
        tearDown as private tearDownDatabase;
    }

    private KernelBrowser $browser;
    private ?string $fixture = null;
    private ?string $storedPhoto = null;
    private const string OWNER = 'classifieds-owner@example.test';
    private const string ADMIN = 'classifieds-admin@example.test';

    protected function setUp(): void
    {
        $this->useIsolatedDatabase();
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $this->createIsolatedSchema(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create(self::OWNER, 'test-password-123', 'user', 'Owner', 'seller');
        $users->create('classifieds-other@example.test', 'test-password-123', 'user', 'Other user', 'other');
        $users->create(self::ADMIN, 'test-password-123', 'admin');
    }

    protected function tearDown(): void
    {
        $this->tearDownDatabase();
        foreach (array_filter([$this->fixture, $this->storedPhoto]) as $file) {
            if (is_file($file)) {
                unlink($file);
            }
        }
    }

    public function testWeekStartsAtMidnightEvenWhenTodayStartedAtOne(): void
    {
        $now = new \DateTimeImmutable('2031-09-07 12:00 America/Santiago');
        $since = (new BrowseQuery(classifiedsPeriod: 'week'))->since($now, 'America/Santiago');
        self::assertSame('2031-09-01 00:00', $since?->format('Y-m-d H:i'));
    }

    public function testSubmissionModerationContactAndWithdrawalThroughTheWebsite(): void
    {
        $this->browser->request('GET', '/features/classifieds');
        self::assertResponseStatusCodeSame(404);
        $this->enable();

        $this->browser->request('GET', '/classifieds/new');
        self::assertResponseRedirects('/login?_target_path=/classifieds/new');
        $this->login(self::OWNER);
        $crawler = $this->browser->request('GET', '/classifieds/new/sale');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[name="classifieds_listing[price]"]');
        self::assertSelectorNotExists('[name="classifieds_listing[pickup]"]');
        $fields = [
            'title' => 'Vintage bicycle', 'description' => 'A blue bicycle in good working order.', 'author' => 'Neighborhood cyclist',
            'currency' => $crawler->filter('input[name="classifieds_listing[currency]"]')->attr('value'),
            'price' => '45,50', 'itemCondition' => 'good',
            '_token' => $crawler->filter('input[name="classifieds_listing[_token]"]')->attr('value'),
        ];
        $this->browser->request('POST', '/classifieds/new/sale', ['classifieds_listing' => ['itemCondition' => ''] + $fields]);
        self::assertResponseStatusCodeSame(422);
        $this->browser->request('POST', '/classifieds/new/sale', ['classifieds_listing' => ['currency' => 'OLD'] + $fields]);
        self::assertResponseStatusCodeSame(409);
        $this->fixture = tempnam(sys_get_temp_dir(), 'cms89-listing-photo-');
        imagepng(imagecreatetruecolor(8, 8), $this->fixture);
        $file = new UploadedFile($this->fixture, 'bicycle.png', 'image/png', test: true);
        $this->browser->request('POST', '/classifieds/new/sale', ['classifieds_listing' => $fields], ['classifieds_listing' => ['photos' => [$file]]]);
        self::assertResponseRedirects('/account/classifieds', 303);
        $identity = self::getContainer()->get(CurrentIdentity::class);
        $listings = self::getContainer()->get(ListingRepository::class);
        $listing = $listings->mine($identity->id(), 1)['items'][0];
        $id = $listing->getId();
        $key = $listing->getPhotos()[0];
        $photo = '/classifieds/'.$id.'/photo/'.$key;
        $this->storedPhoto = self::getContainer()->get(PhotoStorage::class)->path($key);

        $this->browser->request('GET', $photo);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'image/webp');
        $this->browser->restart();
        $this->browser->request('GET', '/classifieds/'.$id);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', $photo);
        self::assertResponseStatusCodeSame(404);
        $this->login('classifieds-other@example.test');
        $this->browser->request('GET', '/account/classifieds/'.$id.'/edit');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/plugins/classifieds');
        self::assertResponseStatusCodeSame(403);

        $this->browser->restart();
        $this->login(self::ADMIN);
        $plugins = self::getContainer()->get(PluginManager::class);
        $disabled = $plugins->disable('classifieds', $plugins->get('classifieds')->version);
        $this->browser->request('GET', '/admin/plugins/classifieds/'.$id);
        self::assertSelectorExists('img[src="'.$photo.'"]');
        self::assertSelectorExists('html[data-admin-shell] #main.workspace-main .plugin-workspace');
        self::assertSelectorExists('#workspace-sidebar a.active[href="/admin/plugins/classifieds"]');
        $this->browser->request('GET', $photo);
        self::assertResponseIsSuccessful();
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('classifieds', $disabled->version);
        $this->browser->request('GET', '/admin/plugins/classifieds/'.$id);
        $this->browser->submitForm('Publish listing');
        self::assertResponseRedirects('/admin/plugins/classifieds', 303);
        $expires = self::getContainer()->get(ListingRepository::class)->find($id)->getExpiresAt();
        self::assertEquals(
            self::getContainer()->get(ListingRepository::class)->find($id)->getPublishedAt()->add(new \DateInterval('P45D')),
            $expires,
        );

        $this->browser->restart();
        $this->browser->request('GET', '/features/classifieds?classifiedsCategory=sale&classifiedsSearch=bicycle');
        self::assertSelectorTextContains('[data-classifieds-results]', 'Vintage bicycle');
        $this->browser->request('GET', '/features/classifieds?classifiedsCategory=help&classifiedsSearch=bicycle');
        self::assertSelectorTextContains('[data-classifieds-results]', 'Vintage bicycle');
        self::assertSelectorNotExists('[data-classifieds-filters] [name="classifiedsCategory"]');
        $this->browser->request('GET', '/classifieds/'.$id);
        self::assertSelectorTextContains('.classifieds-record-amount', '45.50 €');
        self::assertSelectorExists('.classifieds-record-gallery img[src="'.$photo.'"]');
        self::assertSelectorTextSame('main h1', 'Vintage bicycle');
        self::assertSelectorTextNotContains('body', self::OWNER);
        $this->browser->request('GET', $photo);
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/classifieds/'.$id.'/contact');
        self::assertSelectorExists('.form-trap input[name="classifieds_contact[protection][reference]"]');
        // Refused replies, such as a filled hidden field, never use the five-reply quota.
        for ($refused = 1; $refused <= 6; ++$refused) {
            $this->browser->submitForm('Send reply', [
                'classifieds_contact[email]' => 'visitor@example.test', 'classifieds_contact[message]' => 'Is it still available?',
                'classifieds_contact[protection][reference]' => 'https://spam.example.test',
            ]);
            self::assertResponseStatusCodeSame(422);
        }
        $dsn = $_SERVER['MAILER_DSN'];
        try {
            $_SERVER['MAILER_DSN'] = $_ENV['MAILER_DSN'] = 'null://null';
            $this->browser->submitForm('Send reply', ['classifieds_contact[email]' => 'visitor@example.test', 'classifieds_contact[message]' => 'Is it still available?']);
            self::assertResponseStatusCodeSame(503);
        } finally {
            $_SERVER['MAILER_DSN'] = $_ENV['MAILER_DSN'] = $dsn;
        }

        $this->login(self::OWNER);
        $this->browser->request('GET', '/account/classifieds/'.$id.'/edit');
        self::assertSelectorExists('.account-sections a[aria-current="page"][href="/account/classifieds"]');
        self::assertSelectorExists('.account-sections a[href="/account/security"]');
        self::assertSelectorExists('.site-account-menu a[href="/account/classifieds"]');
        $this->browser->submitForm('Save listing', ['classifieds_listing[title]' => 'Stale bicycle', 'classifieds_listing[version]' => '99']);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('Vintage bicycle', self::getContainer()->get(ListingRepository::class)->find($id)->content()->title);
        $this->browser->request('GET', '/account/classifieds/'.$id.'/edit');
        $this->browser->submitForm('Save listing', ['classifieds_listing[title]' => 'Blue vintage bicycle']);
        self::assertResponseRedirects('/account/classifieds', 303);
        self::assertSame(ListingStatus::Pending, self::getContainer()->get(ListingRepository::class)->find($id)->getStatus());
        self::assertSame($expires->getTimestamp(), self::getContainer()->get(ListingRepository::class)->find($id)->getExpiresAt()->getTimestamp());
        $this->browser->request('GET', '/classifieds/'.$id);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/account/classifieds/'.$id.'/edit');
        $this->browser->submitForm('Withdraw listing');
        self::assertResponseRedirects('/account/classifieds', 303);
        self::assertSame(ListingStatus::Withdrawn, self::getContainer()->get(ListingRepository::class)->find($id)->getStatus());
    }

    public function testTheReplyFormsProtectionSpeaksTheBoardLanguageNotTheSites(): void
    {
        $form = self::getContainer()->get(FormFactoryInterface::class)->create(ContactType::class, null, ['language' => 'fr', 'csrf_protection' => false]);
        self::assertSame('Laissez ce champ vide', $form->createView()->children['protection']->children['reference']->vars['label']);
    }

    public function testTopicChangesAfterFormValidationBlockTheListingWrite(): void
    {
        $this->enable();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $topic = new Topic('equipment', 'Equipment');
        $em->persist($topic);
        $em->flush();
        $owner = self::getContainer()->get(ActiveAccounts::class)->idByEmail(self::OWNER);
        $now = new \DateTimeImmutable();
        $content = new ListingContent('Looking for tools', 'Looking for garden tools.', 'Neighbour');
        $listing = new Listing($owner, Category::Wanted, 'EUR', $now, $content, $topic);
        $writer = new \Doctrine\ORM\EntityManager(\Doctrine\DBAL\DriverManager::getConnection($em->getConnection()->getParams()), $em->getConfiguration());
        $writer->find(Topic::class, 'equipment')->revise('Equipment', '', false);
        $writer->flush();
        try {
            self::getContainer()->get(\Cms89\Classifieds\Application\ListingWorkflow::class)->save($listing, $content, [], [], $now, topic: $topic);
            self::fail('A listing must not use a stale topic.');
        } catch (\Cms89\Classifieds\Domain\ListingConflict) {
            self::assertNull($em->find(Listing::class, $listing->getId()));
        }
    }

    public function testTheTopicPickerPreservesTheSlugZero(): void
    {
        $this->enable();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->persist(new Topic('0', '0'));
        $em->flush();
        $this->login(self::OWNER);
        $this->browser->request('GET', '/classifieds/new?intent=sale&topic=0&select=1');
        self::assertResponseRedirects('/classifieds/new/sale?topic=0');
        $this->browser->followRedirect();
        self::assertResponseIsSuccessful();
    }

    public function testChoiceFieldsRequireOneToTwentyFiveDistinctOptions(): void
    {
        $this->enable();
        $this->login(self::ADMIN);
        $admin = '/admin/plugins/classifieds/topics';
        $this->browser->request('GET', $admin.'/new');
        $this->browser->submitForm('Save topic', ['topic_settings[label]' => 'Equipment']);
        self::assertResponseRedirects($admin.'/equipment', 303);

        $this->browser->request('GET', $admin.'/equipment/fields/new');
        $field = ['topic_field[label]' => 'Size', 'topic_field[type]' => 'choice'];
        foreach (['', "Small\n Small ", implode("\n", range(1, 26)), str_repeat('x', 101)] as $invalid) {
            $this->browser->submitForm('Save field', $field + ['topic_field[choices]' => $invalid]);
            self::assertResponseStatusCodeSame(422);
            self::assertSelectorTextContains('form[name="topic_field"]', 'Enter between 1 and 25 different choices');
        }
        $this->browser->submitForm('Save field', $field + ['topic_field[choices]' => implode("\n", range(1, 25))]);
        self::assertResponseRedirects($admin.'/equipment', 303);
        $fields = self::getContainer()->get(TopicRepository::class)->find('equipment')->getFields();
        self::assertCount(1, $fields);
        self::assertSame(array_map(strval(...), range(1, 25)), reset($fields)->choices);
    }

    public function testAdminsConfigureTopicsAndMembersCanOnlySaveFieldsOfTheSelectedTopic(): void
    {
        $this->enable();
        $owner = self::getContainer()->get(ActiveAccounts::class)->idByEmail(self::OWNER);
        $now = new \DateTimeImmutable();
        $legacy = new Listing($owner, Category::Wanted, 'EUR', $now, new ListingContent('Looking for early ads', 'Posted before topics existed.', 'Neighbour'));
        $legacy->moderate(ListingStatus::Published, $now, 45);
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->persist($legacy);
        $em->flush();
        $legacyId = $legacy->getId();

        $this->login(self::ADMIN);
        $admin = '/admin/plugins/classifieds/topics';
        $this->browser->request('GET', '/admin/plugins/classifieds');
        self::assertSelectorExists('a[href="'.$admin.'"]');
        $this->browser->request('GET', $admin.'/new');
        $this->browser->submitForm('Save topic', [
            'topic_settings[label]' => 'Housing', 'topic_settings[description]' => 'Describe the property.',
        ]);
        self::assertResponseRedirects($admin.'/housing', 303);
        $this->browser->followRedirect();
        self::assertSelectorExists('a[href="'.$admin.'/housing/fields/new"]');
        $this->browser->submitForm('Save topic', ['topic_settings[label]' => 'Stale housing', 'topic_settings[version]' => '99']);
        self::assertResponseStatusCodeSame(409);

        foreach ([
            ['Property type', 'choice', "Apartment\nHouse", true],
            ['Floor area', 'decimal', '', true],
            ['Rooms', 'integer', '', false],
        ] as [$label, $type, $choices, $required]) {
            $this->browser->request('GET', $admin.'/housing/fields/new');
            $this->browser->submitForm('Save field', [
                'topic_field[label]' => $label, 'topic_field[type]' => $type, 'topic_field[choices]' => $choices,
                'topic_field[required]' => $required,
            ]);
            self::assertResponseRedirects($admin.'/housing', 303);
        }
        $this->browser->request('GET', $admin.'/new');
        $this->browser->submitForm('Save topic', ['topic_settings[label]' => 'Equipment']);
        self::assertResponseRedirects($admin.'/equipment', 303);
        $this->browser->request('GET', $admin.'/equipment/fields/new');
        $this->browser->submitForm('Save field', ['topic_field[label]' => 'Brand', 'topic_field[type]' => 'text']);
        self::assertResponseRedirects($admin.'/equipment', 303);
        $topics = self::getContainer()->get(TopicRepository::class);
        $housing = array_column($topics->find('housing')->getFields(), 'key', 'label');
        $brand = array_key_first($topics->find('equipment')->getFields());

        $this->browser->restart();
        $this->login(self::OWNER);
        $this->browser->request('GET', $admin);
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/classifieds/new/sale?topic=housing');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[name="classifieds_listing[price]"]');
        self::assertSelectorNotExists('[name="classifieds_listing[itemCondition]"]');
        $this->browser->request('GET', '/classifieds/new/wanted');
        self::assertResponseRedirects('/classifieds/new?intent=wanted', 303);
        $this->browser->followRedirect();
        self::assertSelectorExists('#classifieds-type-choice option[value="wanted"][selected]');
        $this->browser->submitForm('Continue', ['topic' => 'housing'], 'GET');
        $postUrl = '/classifieds/new/wanted?topic=housing';
        self::assertResponseRedirects($postUrl);
        $crawler = $this->browser->followRedirect();
        self::assertSelectorTextContains('.classifieds-panel', 'Describe the property.');
        self::assertSelectorExists('[name="classifieds_listing[topicValues]['.$housing['Property type'].']"]');
        self::assertSelectorNotExists('[name="classifieds_listing[topicValues]['.$brand.']"]');
        $form = $crawler->selectButton('Save listing')->form([
            'classifieds_listing[title]' => 'Looking for an apartment',
            'classifieds_listing[description]' => 'Somewhere near the market.',
            'classifieds_listing[topicValues]['.$housing['Property type'].']' => 'Apartment',
            'classifieds_listing[topicValues]['.$housing['Floor area'].']' => '45,5',
            'classifieds_listing[topicValues]['.$housing['Rooms'].']' => '2',
        ])->getPhpValues();
        $tampered = $form;
        $tampered['classifieds_listing']['topicValues'][$brand] = 'Other topic';
        $this->browser->request('POST', $postUrl, $tampered);
        self::assertResponseStatusCodeSame(422);
        $invalid = $form;
        $invalid['classifieds_listing']['topicValues'][$housing['Rooms']] = '2.5';
        $this->browser->request('POST', $postUrl, $invalid);
        self::assertResponseStatusCodeSame(422);
        self::assertSame(1, self::getContainer()->get(ListingRepository::class)->mine($owner, 1)['total']);

        $this->browser->request('POST', $postUrl, $form);
        self::assertResponseRedirects('/account/classifieds', 303);
        // Both listings can share a submission second, so pick this one by title rather than by position.
        $records = self::getContainer()->get(ListingRepository::class)->mine($owner, 1)['items'];
        $listing = array_values(array_filter($records, static fn (Listing $listing): bool => 'Looking for an apartment' === $listing->getTitle()))[0];
        $id = $listing->getId();
        self::assertSame('housing', $listing->getTopic()?->getSlug());
        self::assertSame([
            $housing['Property type'] => 'Apartment', $housing['Floor area'] => '45.5', $housing['Rooms'] => '2',
        ], $listing->content()->topicValues);
        $advice = self::getContainer()->get(ClassifiedsAiModeration::class)->pending($id);
        self::assertSame([
            'Title' => 'Looking for an apartment', 'Description' => 'Somewhere near the market.',
            'Category' => 'wanted', 'Topic' => 'Housing',
        ], $advice?->fields);

        $this->browser->restart();
        $this->login(self::ADMIN);
        $this->browser->request('GET', $admin.'/housing/fields/'.$housing['Floor area']);
        $this->browser->submitForm('Save field', ['topic_field[label]' => 'Area in square metres']);
        self::assertResponseRedirects($admin.'/housing', 303);
        $this->browser->request('GET', $admin.'/housing');
        $this->browser->submitForm('Save topic', ['topic_settings[label]' => 'Homes']);
        self::assertResponseRedirects($admin.'/housing', 303);
        $this->browser->request('GET', '/admin/plugins/classifieds/'.$id);
        self::assertSelectorTextContains('.classifieds-details', 'Area in square metres');
        $this->browser->submitForm('Publish listing');
        self::assertResponseRedirects('/admin/plugins/classifieds', 303);

        $this->browser->restart();
        $this->browser->request('GET', '/features/classifieds?classifiedsSubject=housing&classifiedsCategory=wanted');
        self::assertSelectorTextContains('[name="classifiedsSubject"] option[value="housing"]', 'Homes (1)');
        self::assertSelectorTextContains('[data-classifieds-results]', 'Looking for an apartment');
        self::assertSelectorTextNotContains('[data-classifieds-results]', 'Looking for early ads');
        $this->browser->request('GET', '/features/classifieds?classifiedsSubject=housing&classifiedsCategory=sale');
        self::assertSelectorTextContains('[data-classifieds-results]', 'Looking for an apartment');
        self::assertSelectorNotExists('a[aria-label="Remove filter: For sale"]');
        $this->browser->request('GET', '/features/classifieds?classifiedsSubject=equipment');
        self::assertSelectorTextNotContains('[data-classifieds-results]', 'Looking for an apartment');
        $this->browser->request('GET', '/classifieds/'.$legacyId);
        self::assertSelectorTextContains('.classifieds-record', 'Posted before topics existed.');
        $this->browser->request('GET', '/classifieds/'.$id);
        self::assertSelectorTextContains('.classifieds-details', '45.5');

        $this->login(self::OWNER);
        $edit = '/account/classifieds/'.$id.'/edit';
        $this->browser->request('GET', $edit);
        self::assertSelectorExists('a[href="'.$edit.'?changeTopic=1"]');
        $this->browser->clickLink('Change category or type');
        $this->browser->submitForm('Continue', ['topic' => 'equipment'], 'GET');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[name="classifieds_listing[topicValues]['.$brand.']"]');
        self::assertSelectorNotExists('[name="classifieds_listing[topicValues]['.$housing['Property type'].']"]');
        $this->browser->submitForm('Save listing', ['classifieds_listing[topicValues]['.$brand.']' => 'Demos']);
        self::assertResponseRedirects('/account/classifieds', 303);
        $listing = self::getContainer()->get(ListingRepository::class)->find($id);
        self::assertSame('equipment', $listing->getTopic()?->getSlug());
        self::assertSame([$brand => 'Demos'], $listing->content()->topicValues);
        self::assertSame(ListingStatus::Pending, $listing->getStatus());
    }

    public function testTheDefaultIsGeneralAndALegacySaleCanBeCorrectedToARental(): void
    {
        $this->enable(locale: 'fr');
        $housing = new Topic('logement', 'Logement');
        self::getContainer()->get(TopicRepository::class)->save($housing);
        $owner = self::getContainer()->get(ActiveAccounts::class)->idByEmail(self::OWNER);
        $now = new \DateTimeImmutable();
        $sale = new Listing($owner, Category::Sale, 'EUR', $now, new ListingContent('Studio du quartier', 'Un studio avec balcon.', 'Léa', price: '150000'), $housing);
        $sale->moderate(ListingStatus::Published, $now, 45);
        $entities = self::getContainer()->get(EntityManagerInterface::class);
        $entities->persist($sale);
        $entities->flush();
        $id = $sale->getId();

        $this->login(self::OWNER);
        $this->browser->request('GET', '/classifieds/new');
        self::assertSelectorExists('#classifieds-type-choice option[value="general"][selected]');
        self::assertSelectorNotExists('#classifieds-type-choice[required]');
        $this->browser->submitForm('Continuer', ['topic' => 'logement'], 'GET');
        self::assertResponseRedirects('/classifieds/new/general?topic=logement');
        $this->browser->followRedirect();
        self::assertSelectorNotExists('[name="classifieds_listing[price]"]');
        $this->browser->submitForm('Enregistrer l’annonce', [
            'classifieds_listing[title]' => 'Information locale', 'classifieds_listing[description]' => 'Un bon à savoir.',
        ]);
        self::assertResponseRedirects('/account/classifieds', 303);
        $records = self::getContainer()->get(ListingRepository::class)->mine($owner, 1)['items'];
        $general = array_values(array_filter($records, static fn (Listing $listing): bool => 'Information locale' === $listing->getTitle()))[0];
        self::assertSame(Category::General, $general->getCategory());

        $this->browser->request('GET', '/classifieds/new/rental?topic=logement');
        $this->browser->submitForm('Enregistrer l’annonce', [
            'classifieds_listing[title]' => 'Location à convenir', 'classifieds_listing[description]' => 'Une location sans tarif affiché.',
        ]);
        self::assertResponseRedirects('/account/classifieds', 303);
        $records = self::getContainer()->get(ListingRepository::class)->mine($owner, 1)['items'];
        $withoutPrice = array_values(array_filter($records, static fn (Listing $listing): bool => 'Location à convenir' === $listing->getTitle()))[0];
        self::assertSame(Category::Rental, $withoutPrice->getCategory());
        self::assertSame(['price' => null, 'rentalPeriod' => null], $withoutPrice->getDetails());

        $url = '/account/classifieds/'.$id.'/edit';
        $this->browser->request('GET', $url);
        $this->browser->clickLink('Modifier la catégorie ou le type');
        $this->browser->submitForm('Continuer', ['intent' => 'rental'], 'GET');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('label[for="classifieds_listing_price"]', 'Tarif de location');
        self::assertSelectorNotExists('#classifieds_listing_price[required]');
        self::assertInputValueSame('classifieds_listing[price]', '');
        self::assertSelectorTextNotContains('label[for="classifieds_listing_price"]', 'vente');
        $this->browser->submitForm('Enregistrer l’annonce', [
            'classifieds_listing[price]' => '850', 'classifieds_listing[rentalPeriod]' => 'month',
        ]);
        self::assertResponseRedirects('/account/classifieds', 303);
        $rent = self::getContainer()->get(ListingRepository::class)->find($id);
        self::assertSame(Category::Rental, $rent->getCategory());
        self::assertSame(['price' => 85000, 'rentalPeriod' => 'month'], $rent->getDetails());
        self::assertSame(ListingStatus::Pending, $rent->getStatus());
        $this->browser->request('GET', '/classifieds/'.$id);
        self::assertResponseStatusCodeSame(404);

        $this->browser->restart();
        $this->login(self::ADMIN);
        $this->browser->request('GET', '/admin/plugins/classifieds/'.$id);
        $this->browser->submitForm('Publier l’annonce');
        self::assertResponseRedirects('/admin/plugins/classifieds', 303);

        $this->browser->restart();
        $this->browser->request('GET', '/features/classifieds?classifiedsSubject=logement');
        self::assertSelectorTextSame('.classifieds-card .classifieds-category', 'Logement');
        self::assertSelectorTextContains('.classifieds-card', 'À louer');
        self::assertSelectorTextContains('.classifieds-card', '850,00 € par mois');
        self::assertSelectorTextNotContains('.classifieds-card', 'Vente');
        $this->browser->request('GET', '/classifieds/'.$id);
        self::assertSelectorTextContains('.classifieds-record-amount', 'Tarif de location');
        self::assertSelectorTextContains('.classifieds-record-amount', '850,00 € par mois');
    }

    public function testPublishedListingsWithoutAnActiveAuthorHaveNoContactAction(): void
    {
        $this->enable();
        $accounts = self::getContainer()->get(ManageUsers::class);
        $ownerId = self::getContainer()->get(ActiveAccounts::class)->idByEmail(self::OWNER);
        $owner = $accounts->get($ownerId);
        $accounts->update($ownerId, self::OWNER, 'user', false, null, self::ADMIN, $owner->version);
        $entities = self::getContainer()->get(EntityManagerInterface::class);
        $now = new \DateTimeImmutable();
        $listings = [];
        foreach ([$ownerId => 'Deactivated author', str_repeat('f', 32) => 'Missing author'] as $id => $title) {
            $listing = new Listing($id, Category::General, 'EUR', $now, new ListingContent($title, 'Public listing.', 'Demo'));
            $listing->moderate(ListingStatus::Published, $now, 45);
            $entities->persist($listing);
            $listings[] = $listing;
        }
        $entities->flush();

        $this->browser->request('GET', '/features/classifieds');
        foreach ($listings as $listing) {
            self::assertSelectorTextContains('.classifieds-feed', $listing->getTitle());
        }
        foreach ($listings as $listing) {
            $url = '/classifieds/'.$listing->getId();
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorNotExists('a[href="'.$url.'/contact"]');
            $this->browser->request('GET', $url.'/contact');
            self::assertResponseStatusCodeSame(404);
            $this->browser->request('POST', $url.'/contact');
            self::assertResponseStatusCodeSame(404);
        }
    }

    public function testPublishedBlockOmitsExpiredItemsAndFollowsPluginAvailability(): void
    {
        $this->enable(locale: 'fr');
        $accounts = self::getContainer()->get(ActiveAccounts::class);
        $owner = $accounts->idByEmail(self::OWNER);
        $now = new \DateTimeImmutable();
        $visible = new Listing($owner, Category::Help, 'EUR', $now, new ListingContent('Aide au jardin partagé', 'Proposition de jardinage.', 'Un voisin', helpDirection: 'offer'));
        $visible->moderate(ListingStatus::Published, $now, 45);
        $expired = new Listing($owner, Category::Help, 'EUR', $now->modify('-46 days'), new ListingContent('Aide expirée', 'Une offre plus ancienne.', 'Un voisin', helpDirection: 'offer'));
        $expired->moderate(ListingStatus::Published, $now->modify('-46 days'), 45);
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->persist($visible);
        $em->persist($expired);
        $em->flush();

        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Petites annonces', '0', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Le voisinage']]],
                ['type' => 'dynamicBlock', 'attrs' => ['name' => 'classifieds.listings', 'settings' => []]],
            ],
        ]);
        $pages->publish($page->id, $page->version);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, null, [[
            'id' => bin2hex(random_bytes(16)), 'type' => 'page', 'target' => $page->id, 'label' => 'Annonces', 'children' => [],
        ]]);
        $this->browser->request('GET', '/0?classifiedsCategory=help&classifiedsSearch=partage');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[data-classifieds-board]', 'Déposer une annonce');
        self::assertSelectorTextContains('[data-classifieds-results]', $visible->getTitle());
        self::assertSelectorTextNotContains('[data-classifieds-results]', $expired->getTitle());
        $mounted = '/0/listings/'.$visible->getId();
        self::assertSelectorExists('a[href="'.$mounted.'"]');
        $this->browser->request('GET', $mounted);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, 'main h1');
        self::assertSelectorTextSame('main h1', $visible->getTitle());
        self::assertSelectorTextNotContains('main', 'Le voisinage');
        self::assertSelectorNotExists('[data-classifieds-board], .embedded-block');
        self::assertSelectorExists('.public-breadcrumbs a[href="/0"]');
        self::assertSelectorExists('[data-site-navigation] a[href="/0"][aria-current="location"]');
        self::assertSelectorTextContains('.classifieds-record-main', 'Proposition de jardinage.');
        self::assertSelectorTextContains('.classifieds-record-practical', 'Type d’entraide');
        self::assertSelectorExists('link[rel="canonical"][href$="'.$mounted.'"]');
        self::assertSelectorExists('a[href="'.$mounted.'/contact"]');
        $this->browser->request('GET', $mounted.'/contact');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('main h1', 'Contacter l’auteur');
        self::assertSelectorTextNotContains('main', 'Le voisinage');
        self::assertSelectorExists('main .classifieds-panel form[name="classifieds_contact"]');
        self::assertSelectorExists('.public-breadcrumbs a[href="'.$mounted.'"]');
        $this->browser->request('GET', '/0/listings/new');
        self::assertResponseRedirects('/login?_target_path=/0/listings/new');
        $this->browser->request('GET', '/0/listings/new/help');
        self::assertResponseRedirects('/login?_target_path=/0/listings/new/help', 303);
        $this->login(self::OWNER);
        $this->browser->request('GET', '/0/listings/new');
        self::assertSelectorTextSame('main h1', 'Déposer une annonce');
        self::assertSelectorTextNotContains('main', 'Le voisinage');
        self::assertSelectorExists('main .classifieds-panel a[href="/0/listings/new/help"]');
        $this->browser->request('GET', '/0/listings/new/help');
        self::assertSelectorTextSame('main h1', 'Déposer une annonce');
        self::assertSelectorExists('main .classifieds-panel form[name="classifieds_listing"]');
        $this->browser->request('GET', '/missing/listings/'.$visible->getId());
        self::assertResponseStatusCodeSame(404);

        $this->browser->request('GET', '/classifieds/'.$expired->getId());
        self::assertResponseStatusCodeSame(404);

        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->disable('classifieds', $plugins->get('classifieds')->version);
        $this->browser->request('GET', '/0');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('[data-classifieds-board]');
        $this->browser->request('GET', '/classifieds/'.$visible->getId());
        self::assertResponseStatusCodeSame(404);
    }

    public function testTheStandaloneBoardLeavesTheEditableClassifiedsSlugAvailable(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Community board introduction', 'classifieds', [
            'version' => 1,
            'type' => 'doc',
            'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'An editorial page.']]]],
        ]);
        $pages->publish($page->id, $page->version);

        $this->browser->request('GET', '/classifieds');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Community board introduction');
        $this->browser->request('GET', '/features/classifieds');
        self::assertResponseStatusCodeSame(404);

        $this->enable();
        $this->browser->request('GET', '/classifieds');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Community board introduction');
        $this->browser->request('GET', '/features/classifieds');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[data-classifieds-board]');
    }

    public function testRelayUsesTheCurrentPrivateAccountAddress(): void
    {
        $accounts = self::getContainer()->get(ActiveAccounts::class);
        $listing = new Listing($accounts->idByEmail(self::OWNER), Category::Wanted, 'EUR', new \DateTimeImmutable(), new ListingContent('A bike', 'Looking for a blue bicycle.', 'A resident'));
        $mailer = $this->createMock(MailerInterface::class);
        $mailer->expects(self::once())->method('send')->with(self::callback(static function (Email $mail): bool {
            return self::OWNER === $mail->getTo()[0]->getAddress()
                && 'visitor@example.test' === $mail->getReplyTo()[0]->getAddress()
                && str_contains($mail->getTextBody(), 'Thank you for the listing.');
        }));

        $relay = new ContactRelay($mailer, $accounts, self::getContainer()->get(TranslatorInterface::class), 'example@example.test', 'smtp://localhost');
        $relay->send($listing, 'visitor@example.test', 'Thank you for the listing.', 'en');
    }

    public function testPublicationFiltersSortAndCountsUseOnlyVisibleListings(): void
    {
        $this->enable(locale: 'fr');
        $owner = self::getContainer()->get(ActiveAccounts::class)->idByEmail(self::OWNER);
        $now = new \DateTimeImmutable();
        $bikes = new Topic('velos', 'Vélos');
        $furniture = new Topic('mobilier', 'Mobilier');
        $topics = self::getContainer()->get(TopicRepository::class);
        $topics->save($bikes);
        $topics->save($furniture);
        $newest = new Listing($owner, Category::Sale, 'EUR', $now, new ListingContent('Vélo bleu', 'Un vélo récent.', 'Un voisin', price: '50', itemCondition: 'good'), $bikes);
        $newest->moderate(ListingStatus::Published, $now, 45);
        $older = new Listing($owner, Category::Sale, 'EUR', $now->modify('-10 days'), new ListingContent('Vélo rouge', 'Une vente ancienne.', 'Un voisin', price: '40', itemCondition: 'good'), $bikes);
        $older->moderate(ListingStatus::Published, $now->modify('-10 days'), 45);
        $donation = new Listing($owner, Category::Donation, 'EUR', $now, new ListingContent('Table en bois', 'Un autre objet.', 'Un voisin', itemCondition: 'good', pickup: 'À convenir'), $furniture);
        $donation->moderate(ListingStatus::Published, $now, 45);
        $pending = new Listing($owner, Category::Sale, 'EUR', $now, new ListingContent('Vélo en attente', 'À examiner.', 'Un voisin', price: '70', itemCondition: 'good'), $bikes);
        $em = self::getContainer()->get(EntityManagerInterface::class);
        foreach ([$newest, $older, $donation, $pending] as $listing) {
            $em->persist($listing);
        }
        $em->flush();

        $this->browser->request('GET', '/features/classifieds?classifiedsSearch=velo&classifiedsSubject=velos&classifiedsPeriod=week');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[name="classifiedsSubject"] option[value="velos"]', 'Vélos (1)');
        self::assertSelectorTextContains('[name="classifiedsSubject"] option[value="mobilier"]', 'Mobilier (0)');
        self::assertSelectorNotExists('[name="classifiedsCategory"]');
        self::assertSelectorTextContains('.classifieds-feed', 'Vélo bleu');
        self::assertSelectorTextContains('.classifieds-feed time', $now->format('d/m/Y'));
        self::assertSelectorTextNotContains('.classifieds-feed', 'Vélo rouge');
        self::assertSelectorTextNotContains('.classifieds-feed', 'Vélo en attente');
        self::assertSelectorExists('[data-classifieds-refine][href="/features/classifieds?classifiedsSearch=velo&classifiedsPeriod=week"]');

        $this->browser->request('GET', '/features/classifieds?classifiedsSubject=velos&classifiedsSort=oldest');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.classifieds-card:first-child', 'Vélo rouge');
        self::assertSelectorTextContains('.classifieds-card:last-child', 'Vélo bleu');
    }

    public function testAdminSearchCanFindExpiredListingsAndReturnToThatFilter(): void
    {
        $this->enable();
        $owner = self::getContainer()->get(ActiveAccounts::class)->idByEmail(self::OWNER);
        $now = new \DateTimeImmutable();
        $expired = new Listing($owner, Category::Help, 'EUR', $now->modify('-50 days'), new ListingContent('Expired tutoring offer', 'An old offer.', 'Member', helpDirection: 'offer'));
        $expired->moderate(ListingStatus::Published, $now->modify('-50 days'), 45);
        $pending = new Listing($owner, Category::Help, 'EUR', $now, new ListingContent('New tutoring request', 'Please contact me.', 'Member', helpDirection: 'request'));
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->persist($expired);
        $em->persist($pending);
        $em->flush();

        $this->login(self::ADMIN);
        $params = '?status=expired&classifiedsSearch=tutoring';
        $crawler = $this->browser->request('GET', '/admin/plugins/classifieds'.$params);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.classifieds-admin-status [aria-current]', 'Expired 1');
        self::assertSelectorTextContains('.classifieds-admin-list', 'Expired tutoring offer');
        self::assertSelectorTextNotContains('.classifieds-admin-list', 'New tutoring request');
        $this->browser->click($crawler->selectLink('Expired tutoring offer')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.page-heading a[href="/admin/plugins/classifieds'.$params.'"]');
        self::assertSelectorNotExists('.classifieds-decision-actions');

        $this->browser->request('GET', '/admin/plugins/classifieds/'.$pending->getId());
        self::assertSelectorExists('a[href="/admin/plugins/classifieds/ai-review/'.$pending->getId().'"]');
        self::assertSelectorExists('button[name="classifieds_decision[published]"]');
    }

    private function enable(string $locale = 'en'): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugin = $plugins->configure('classifieds', $plugins->get('classifieds')->version, ['locale' => $locale]);
        $plugins->enable('classifieds', $plugin->version);
    }
}
