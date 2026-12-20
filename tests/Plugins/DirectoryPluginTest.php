<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\TestNetwork;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Identity\Application\PasswordHasher;
use Cms89\Cms\Identity\Application\PasswordVerifier;
use Cms89\Cms\Identity\Contracts\ActiveAccounts;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Site\Application\NavigationTargets;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Directory\Contracts\OwnerBusinesses;
use Cms89\Directory\Domain\Categories;
use Cms89\Directory\Domain\Category;
use Cms89\Directory\Domain\Entry;
use Cms89\Directory\Domain\EntryData;
use Cms89\Directory\Infrastructure\DirectoryBlock;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\MailerAssertionsTrait;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Console\Tester\CommandTester;
use Symfony\Component\Mailer\Event\MessageEvent;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mime\Email;

final class DirectoryPluginTest extends WebTestCase
{
    use MailerAssertionsTrait;

    private KernelBrowser $browser;
    private string $database;
    private array $environment;

    protected function setUp(): void
    {
        $this->database = tempnam(sys_get_temp_dir(), 'cms89-directory-db-');
        $this->environment = [$_SERVER['DATABASE_URL'] ?? null, $_ENV['DATABASE_URL'] ?? null, $_SERVER['MAILER_DSN'] ?? null, $_ENV['MAILER_DSN'] ?? null];
        // The test framework always captures mail with its own null transport.
        $_SERVER['DATABASE_URL'] = $_ENV['DATABASE_URL'] = 'sqlite:///'.$this->database;
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        self::assertSame($this->database, $em->getConnection()->getParams()['path'] ?? null);
        (new SchemaTool($em))->createSchema($em->getMetadataFactory()->getAllMetadata());
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        unlink($this->database);
        [$server, $env, $mailServer, $mailEnv] = $this->environment;
        unset($_SERVER['MAILER_DSN'], $_ENV['MAILER_DSN']);
        if (null !== $mailServer) {
            $_SERVER['MAILER_DSN'] = $mailServer;
        }
        if (null !== $mailEnv) {
            $_ENV['MAILER_DSN'] = $mailEnv;
        }
        unset($_SERVER['DATABASE_URL'], $_ENV['DATABASE_URL']);
        if (null !== $server) {
            $_SERVER['DATABASE_URL'] = $server;
        }
        if (null !== $env) {
            $_ENV['DATABASE_URL'] = $env;
        }
    }

    public function testCatalogueSearchAndMapDataUseOnlyPublishedEntries(): void
    {
        $targetId = $this->createEntry('blue-cafe', 'Café Bleu', 'Food', true)->navigationId();
        $this->createEntry('cabinet', 'Reading Cabinet', 'Books', true);
        $this->createEntry('private-cafe', 'Private Cafe', 'Food', false);
        $this->browser->request('GET', '/features/directory');
        self::assertResponseStatusCodeSame(404);
        $this->enable();

        $this->browser->request('GET', '/features/directory?directory_q=cafe&directory_category=Food');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[data-directory-entry]:not([hidden]) h2', 'Café Bleu');
        self::assertSelectorCount(1, '[data-directory-entry]:not([hidden])');
        self::assertSelectorExists('[data-directory-entry=""][data-slug="blue-cafe"][data-latitude][data-longitude]');
        self::assertSelectorNotExists('[data-slug="private-cafe"]');
        self::assertSelectorExists('script[src*="bundles/cms89directory/directory.js"]');
        $this->browser->request('GET', '/directory/blue-cafe');
        self::assertResponseIsSuccessful();
        $mapLink = $this->browser->getCrawler()->filter('[data-directory-map-url]');
        self::assertSame('https://www.openstreetmap.org/?mlat=48.91&mlon=2.32#map=18/48.91/2.32', $mapLink->attr('href'));
        self::assertSame('/features/directory?entry=blue-cafe#carte', $mapLink->attr('data-directory-map-url'));
        $this->browser->request('GET', '/directory/private-cafe');
        self::assertResponseStatusCodeSame(404);

        $target = self::getContainer()->get(NavigationTargets::class)->find('directory', $targetId);
        self::assertSame('/directory/blue-cafe', $target?->url);
    }

    public function testEditorialPagesMountDedicatedDirectoryDetailsWithoutLosingTheirContext(): void
    {
        $this->createEntry('market', 'Market', 'Food', true);
        $editor = self::getContainer()->get(PageEditor::class);
        $page = $editor->save(bin2hex(random_bytes(16)), 0, 'Our directory', '0', [
            'version' => 1,
            'type' => 'doc',
            'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Introductory directory content.']]],
                ['type' => 'dynamicBlock', 'attrs' => ['name' => 'directory.entries', 'settings' => ['showMap' => false, 'detailLayout' => 'compact']]],
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Related category links and instructions.']]],
            ],
        ]);
        $editor->publish($page->id, $page->version);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, null, [
            ['id' => str_repeat('b', 32), 'type' => 'page', 'target' => $page->id, 'label' => 'Our directory', 'children' => []],
        ]);

        $this->browser->request('GET', '/0');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Our directory');
        self::assertSelectorNotExists('[data-directory-filters]');

        $this->enable();
        $this->browser->request('GET', '/0');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[data-directory-filters][action="/0"]');
        self::assertSelectorExists('a[href="/0/entries/market"]');
        self::assertSelectorNotExists('[data-directory-map-toggle]');
        $this->browser->request('GET', '/0/entries/market?ref=list');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, 'main h1');
        self::assertSelectorTextContains('main .directory-profile-heading h1', 'Market');
        self::assertSelectorTextNotContains('main', 'Introductory directory content.');
        self::assertSelectorTextNotContains('main', 'Related category links and instructions.');
        self::assertSelectorNotExists('.embedded-block, [data-directory-filters], [data-directory-map-url]');
        self::assertSelectorExists('.directory-profile[data-layout="compact"] .directory-profile-back[href="/0"]');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/0/entries/market"]');
        self::assertSelectorTextContains('.public-breadcrumbs a[href="/0"]', 'Our directory');
        self::assertSelectorTextContains('.public-breadcrumbs [aria-current="page"]', 'Market');
        self::assertSelectorExists('.site-menu a[href="/0"][aria-current="location"]');
        $this->browser->request('GET', '/directory/market');
        self::assertSelectorTextContains('main h1', 'Market');
        self::assertSelectorCount(1, 'main h1');
        self::assertSelectorExists('.directory-profile[data-layout="editorial"] .directory-profile-back[href="/features/directory"]');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/directory/market"]');
        $editor = self::getContainer()->get(PageEditor::class);
        $original = $editor->get($page->id);
        $renamed = $editor->save($original->id, $original->version, $original->title, 'shop-guide', $original->document);
        $editor->publish($renamed->id, $renamed->version);
        $this->browser->request('GET', '/0/entries/market');
        self::assertResponseRedirects('/shop-guide/entries/market', 301);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('main h1', 'Market');
        self::assertSelectorExists('.public-breadcrumbs a[href="/shop-guide"]');
    }

    public function testEditorialPagesCanPinOneStableCategoryAndNeverWidenTheCatalogue(): void
    {
        $this->enable();
        $market = $this->createEntry('market', 'Market', 'Food', true);
        $cabinet = $this->createEntry('cabinet', 'Reading Cabinet', 'Books', true);
        $this->createEntry('draft-market', 'Draft Market', 'Food', false);
        $food = $market->categoryDefinition()->id();
        $books = $cabinet->categoryDefinition()->id();
        $definition = self::getContainer()->get(DirectoryBlock::class)->blocks()[0];
        $field = array_column($definition['fields'], null, 'key')['categoryId'];
        self::assertContains(['value' => $food, 'label' => 'Food'], $field['options']);

        $editor = self::getContainer()->get(PageEditor::class);
        $page = $editor->save(bin2hex(random_bytes(16)), 0, 'Market guide', 'market-guide', [
            'version' => 1,
            'type' => 'doc',
            'content' => [['type' => 'dynamicBlock', 'attrs' => ['name' => 'directory.entries', 'settings' => ['showMap' => false, 'categoryId' => $food]]]],
        ]);
        $editor->publish($page->id, $page->version);

        $this->browser->request('GET', '/market-guide?directory_category=Books');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[data-directory-entry][data-slug="market"]:not([hidden])');
        self::assertSelectorNotExists('[data-directory-entry][data-slug="cabinet"], [data-directory-entry][data-slug="draft-market"]');
        self::assertSelectorNotExists('[data-directory] select[name="directory_category"]');
        $this->browser->request('GET', '/market-guide?directory_q=cabinet');
        self::assertSelectorNotExists('[data-directory-entry]:not([hidden])');
        $this->browser->request('GET', '/market-guide/entries/cabinet');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/market-guide/entries/market');
        self::assertResponseIsSuccessful();

        self::getContainer()->get(ManageUsers::class)->create('directory-admin@example.test', 'test-password-123', 'admin');
        $this->login('directory-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/directory/categories/'.$food.'/delete');
        $this->browser->submitForm('Delete category', ['form[replacement]' => $books]);
        self::assertResponseRedirects('/admin/plugins/directory/categories', 303);
        $this->browser->request('GET', '/market-guide');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[data-directory-empty]', 'No published entries in this category.');
        self::assertSelectorNotExists('[data-directory-entry]');
        $this->browser->request('GET', '/market-guide/entries/market');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/directory/market');
        self::assertResponseIsSuccessful();
    }

    public function testAssignedOwnerCanEditAndUploadWithoutChangingPublicationOrAccessingOtherEntries(): void
    {
        $this->enable();
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('directory-admin@example.test', 'test-password-123', 'admin');
        $users->create('directory-owner@example.test', 'test-password-123', 'user');
        $this->createEntry('blue-cafe', 'Café Bleu', 'Food', true);
        $this->createEntry('cabinet', 'Reading Cabinet', 'Books', false);
        $this->login('directory-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/directory');
        self::assertSelectorExists('html[data-admin-shell] #main.workspace-main .plugin-workspace');
        $this->browser->request('GET', '/admin/plugins/directory/blue-cafe/edit');
        $this->browser->submitForm('Save entry', ['entry_form[ownerEmail]' => 'directory-owner@example.test']);
        self::assertResponseRedirects('/admin/plugins/directory', 303);

        $this->browser->restart();
        $this->login('directory-owner@example.test');
        $this->browser->request('GET', '/account/directory');
        self::assertSelectorExists('.account-sections a[aria-current="page"][href="/account/directory"]');
        self::assertSelectorExists('.account-sections a[href="/account/security"]');
        self::assertSelectorExists('.site-account-menu a[href="/account/directory"]');
        self::assertSelectorTextContains('a[href$="blue-cafe/edit"]', 'Café Bleu');
        $this->browser->request('GET', '/account/directory/cabinet/edit');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/plugins/directory/blue-cafe/edit');
        self::assertResponseStatusCodeSame(403);

        $fixture = tempnam(sys_get_temp_dir(), 'cms89-directory-');
        try {
            $image = imagecreatetruecolor(20, 20);
            imagewebp($image, $fixture);
            $form = $this->browser->request('GET', '/account/directory/blue-cafe/edit')->selectButton('Save entry')->form();
            self::assertSelectorNotExists('[name="entry_form[published]"]');
            self::assertSelectorNotExists('[name="entry_form[ownerEmail]"]');
            $form['entry_form[photo]']->upload($fixture);
            self::assertSelectorExists('select[name="entry_form[category]"]');
            $this->browser->submit($form, [
                'entry_form[name]' => 'Café Bleu renovated', 'entry_form[photoAlt]' => 'Interior',
                'entry_form[address]' => '24 Market Street',
                'entry_form[phone]' => '+33 1 11 22 33 44', 'entry_form[hours]' => 'Monday 09:00–17:00',
            ]);
            self::assertResponseRedirects('/account/directory', 303);

            $form = $this->browser->request('GET', '/account/directory/blue-cafe/edit')->selectButton('Save entry')->form();
            $form['entry_form[photo]']->upload($fixture);
            $this->browser->submit($form, ['entry_form[photoAlt]' => 'Exterior']);
            self::assertResponseRedirects('/account/directory', 303);

            $edit = $this->browser->request('GET', '/account/directory/blue-cafe/edit');
            $form = $edit->selectButton('Save entry')->form();
            [$firstAlt] = $edit->filter('input[name^="entry_form[photo_alt_"]')->extract(['name']);
            [$firstOrder, $secondOrder] = $edit->filter('input[name^="entry_form[photo_position_"]')->extract(['name']);
            $this->browser->submit($form, [$firstAlt => 'Interior revised', $firstOrder => '2', $secondOrder => '1']);
            self::assertResponseRedirects('/account/directory', 303);
        } finally {
            unlink($fixture);
        }

        $this->browser->restart();
        $crawler = $this->browser->request('GET', '/directory/blue-cafe');
        self::assertSelectorTextContains('h1', 'Café Bleu renovated');
        self::assertSelectorTextContains('.directory-profile-address', '24 Market Street');
        self::assertSelectorExists('[data-directory-map-url]');
        $entry = self::getContainer()->get(EntityManagerInterface::class)->find(Entry::class, 'blue-cafe');
        self::assertSame('tel:+33111223344', $entry->telephoneHref());
        self::assertSame('Monday 09:00–17:00', $entry->hours());
        self::assertSame(['Exterior', 'Interior revised'], $crawler->filter('.directory-photos img')->extract(['alt']));
        $photoUrl = $crawler->filter('img[alt="Interior revised"]')->attr('src');
        self::assertNotNull($photoUrl);
        $this->browser->request('GET', $photoUrl);
        self::assertResponseIsSuccessful();
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->disable('directory', $plugins->get('directory')->version);
        $this->browser->request('GET', $photoUrl);
        self::assertResponseStatusCodeSame(404);
    }

    public function testInvitationRequiresTheVerifiedInvitedAddressAndCanBeClaimedOnce(): void
    {
        $this->enable();
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('directory-admin@example.test', 'test-password-123', 'admin');
        $users->create('directory-other@example.test', 'test-password-123', 'user');
        $this->createEntry('private-shop', 'Private Shop', 'Food', false);
        $this->login('directory-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/directory/private-shop/edit');
        self::assertSelectorNotExists('[name="entry_form[source]"]');
        $this->browser->submitForm('Save entry', ['entry_form[ownerEmail]' => 'new-owner@example.test']);
        self::assertResponseRedirects('/admin/plugins/directory/private-shop/invite-owner', 303);
        self::assertEmailCount(0);
        $this->browser->followRedirect();
        self::assertInputValueSame('form[email]', 'new-owner@example.test');
        $this->browser->submitForm('Send invitation');
        self::assertResponseRedirects('/admin/plugins/directory/private-shop/edit', 303);
        $invite = $this->mailLink('/directory/owner-invitation/', 'new-owner@example.test');

        $this->browser->restart();
        $this->login('directory-other@example.test');
        $this->browser->request('GET', $invite);
        self::assertSelectorTextContains('main', 'Sign out and sign in with the address that received this invitation.');
        self::assertSelectorNotExists('main form');
        $this->browser->request('GET', '/account/directory/private-shop/preview');
        self::assertResponseStatusCodeSame(404);

        $this->browser->restart();
        $this->browser->request('GET', '/register');
        self::assertResponseStatusCodeSame(403);
        $page = $this->browser->request('GET', $invite);
        self::assertSelectorNotExists('main input[type="email"]');
        self::assertStringNotContainsString('Private Shop', $page->filter('main')->innerText());
        $form = $page->selectButton('Create account')->form([
            'form[displayName]' => 'New owner', 'form[username]' => 'directory-new-owner', 'form[password]' => 'test-password-123',
        ]);
        $request = $form->getPhpValues();
        $request['form']['email'] = 'another-address@example.test';
        $this->browser->request('POST', $invite, $request);
        self::assertResponseStatusCodeSame(422);
        self::assertEmailCount(1);

        $this->browser->request('GET', $invite);
        $this->browser->submitForm('Create account', [
            'form[displayName]' => 'New owner', 'form[username]' => 'directory-new-owner', 'form[password]' => 'test-password-123',
        ]);
        self::assertSelectorTextContains('main', 'Check your email to verify your account');
        $verify = $this->mailLink('/verify-email?', 'new-owner@example.test');
        self::assertNull(self::getContainer()->get(ActiveAccounts::class)->idByEmail('new-owner@example.test'));
        self::assertNull(self::getContainer()->get(EntityManagerInterface::class)->find(Entry::class, 'private-shop')?->ownerId());

        $this->browser->request('GET', $verify);
        self::assertResponseRedirects();
        $this->browser->followRedirect();
        $this->browser->submitForm('Sign in', ['_username' => 'new-owner@example.test', '_password' => 'test-password-123']);
        self::assertResponseRedirects($invite);
        $this->browser->followRedirect();
        $this->browser->submitForm('Accept invitation', ['form[_token]' => 'invalid']);
        self::assertResponseStatusCodeSame(422);
        $this->browser->request('GET', $invite);
        $this->browser->submitForm('Accept invitation');
        self::assertResponseRedirects('/account/directory/private-shop/edit', 303);
        $accountId = self::getContainer()->get(ActiveAccounts::class)->idByEmail('new-owner@example.test');
        self::assertNotNull($accountId);
        self::assertSame($accountId, self::getContainer()->get(EntityManagerInterface::class)->find(Entry::class, 'private-shop')?->ownerId());
        $this->browser->followRedirect();
        self::assertSelectorExists('a[href="/account/directory/private-shop/preview"]');
        self::assertSelectorNotExists('[name="entry_form[ownerEmail]"]');
        self::assertSelectorNotExists('[name="entry_form[published]"]');

        $this->browser->request('GET', $invite);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/directory/private-shop');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/account/directory/private-shop/preview');
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('X-Robots-Tag', 'noindex');
        self::assertSelectorTextContains('main', 'Private preview');
    }

    public function testDisabledMailPreservesPendingInvitationsAndAllowsExistingAccounts(): void
    {
        $this->enable();
        self::getContainer()->get(ManageUsers::class)->create('directory-admin@example.test', 'test-password-123', 'admin');
        $this->createEntry('market', 'Market', 'Food', true);
        $this->login('directory-admin@example.test');
        $url = '/admin/plugins/directory/market/invite-owner';
        $this->browser->request('GET', $url);
        $this->browser->submitForm('Send invitation', ['form[email]' => 'owner@example.test']);
        $invite = $this->mailLink('/directory/owner-invitation/', 'owner@example.test');

        $_SERVER['MAILER_DSN'] = $_ENV['MAILER_DSN'] = 'null://null';
        $this->browser->request('GET', $url);
        $this->browser->submitForm('Send invitation', ['form[email]' => 'replacement@example.test']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('body', 'Configure email delivery');
        self::assertEmailCount(1);
        $this->browser->request('GET', $invite);
        self::assertSelectorTextContains('main', 'Sign out and sign in with the address that received this invitation.');

        $this->browser->request('GET', $url);
        $this->browser->submitForm('Send invitation', ['form[email]' => 'directory-admin@example.test']);
        self::assertResponseRedirects();
        self::assertEmailCount(1);
        $this->browser->request('GET', $invite);
        self::assertResponseStatusCodeSame(404);
    }

    public function testAFailedInvitationCanBeRetriedFromTheErrorPage(): void
    {
        $this->enable();
        self::getContainer()->get(ManageUsers::class)->create('directory-admin@example.test', 'test-password-123', 'admin');
        $entry = $this->createEntry('market', 'Market', 'Food', true);
        $this->login('directory-admin@example.test');
        $url = '/admin/plugins/directory/market/invite-owner';
        $this->browser->request('GET', $url);
        $this->browser->disableReboot();
        $dispatcher = self::getContainer()->get('event_dispatcher');
        $fail = static fn () => throw new TransportException('Temporarily offline');
        $dispatcher->addListener(MessageEvent::class, $fail);
        $this->browser->submitForm('Send invitation', ['form[email]' => 'owner@example.test']);
        self::assertResponseRedirects($url, 303);
        $dispatcher->removeListener(MessageEvent::class, $fail);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('[role="alert"]', 'The invitation could not be delivered');
        self::assertInputValueSame('form[email]', 'owner@example.test');
        self::assertInputValueSame('form[version]', (string) ($entry->version() + 2));
        self::assertSelectorNotExists('form[name="revoke_invitation"]');
        $this->browser->submitForm('Send invitation');
        self::assertResponseRedirects('/admin/plugins/directory/market/edit', 303);
    }

    public function testFailedResendOnlyPreservesTheInvitationForTheSameRecipient(): void
    {
        $this->enable();
        self::getContainer()->get(ManageUsers::class)->create('directory-admin@example.test', 'test-password-123', 'admin');
        $this->createEntry('market', 'Market', 'Food', true);
        $this->login('directory-admin@example.test');
        $url = '/admin/plugins/directory/market/invite-owner';
        $this->browser->request('GET', $url);
        $this->browser->submitForm('Send invitation', ['form[email]' => 'owner@example.test']);
        $link = $this->mailLink('/directory/owner-invitation/', 'owner@example.test');
        $this->browser->disableReboot();
        $dispatcher = self::getContainer()->get('event_dispatcher');
        $dispatcher->addListener(MessageEvent::class, static fn () => throw new TransportException('Offline'));
        foreach (['owner@example.test', 'replacement@example.test'] as $email) {
            $this->browser->request('GET', $url);
            $this->browser->submitForm('Send invitation', ['form[email]' => $email]);
            self::assertResponseRedirects($url, 303);
            $this->browser->request('GET', $link);
            self::assertResponseStatusCodeSame('owner@example.test' === $email ? 200 : 404);
        }
    }

    public function testInvitationsExpireAndAreRevokedWhenReplacedOrRevokedExplicitly(): void
    {
        $this->enable();
        self::getContainer()->get(ManageUsers::class)->create('directory-admin@example.test', 'test-password-123', 'admin');
        $this->createEntry('market', 'Market', 'Food', true);
        $this->login('directory-admin@example.test');
        $adminUrl = '/admin/plugins/directory/market/invite-owner';
        $this->browser->request('GET', $adminUrl);
        $this->browser->submitForm('Send invitation', ['form[email]' => 'first-owner@example.test']);
        self::assertResponseRedirects();
        $firstInvite = $this->mailLink('/directory/owner-invitation/', 'first-owner@example.test');

        $this->browser->request('GET', $adminUrl);
        $this->browser->submitForm('Send invitation', ['form[email]' => 'second-owner@example.test']);
        self::assertResponseRedirects();
        $nextInvite = $this->mailLink('/directory/owner-invitation/', 'second-owner@example.test');
        $this->browser->request('GET', $firstInvite);
        self::assertResponseStatusCodeSame(404);

        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->getConnection()->update('plugin_directory_ownership_invitations', ['expires_at' => '2000-01-01 00:00:00'], ['entry_slug' => 'market']);
        $this->browser->request('GET', $nextInvite);
        self::assertResponseStatusCodeSame(404);

        $this->browser->request('GET', $adminUrl);
        $this->browser->submitForm('Send invitation', ['form[email]' => 'third-owner@example.test']);
        self::assertResponseRedirects();
        $finalInvite = $this->mailLink('/directory/owner-invitation/', 'third-owner@example.test');
        $this->browser->request('GET', $adminUrl);
        $this->browser->submitForm('Revoke invitation');
        self::assertResponseRedirects($adminUrl, 303);
        $this->browser->request('GET', $finalInvite);
        self::assertResponseStatusCodeSame(404);
    }

    private function mailLink(string $path, string $address): string
    {
        $messages = self::getMailerMessages();
        $message = end($messages);
        self::assertInstanceOf(Email::class, $message);
        self::assertSame($address, $message->getTo()[0]->getAddress());
        self::assertSame(1, preg_match('~https?://[^\s]+('.preg_quote($path, '~').'[^\s]+)~', $message->getTextBody() ?? '', $matches));

        return $matches[1];
    }

    public function testInvitationDoesNotActivateAnUnverifiedAccountsPreexistingPassword(): void
    {
        $this->enable();
        $container = self::getContainer();
        $container->get(ManageUsers::class)->create('directory-admin@example.test', 'test-password-123', 'admin');
        $this->createEntry('market', 'Market', 'Food', true);
        $email = 'preempted-owner@example.test';
        $oldPassword = 'unverified-password-123';
        $newPassword = 'invited-owner-password-456';
        $unverified = new User($email, $container->get(PasswordHasher::class)->hash($oldPassword), 'user', 'Unverified', false, 'unverified-owner');
        $entities = $container->get(EntityManagerInterface::class);
        $entities->persist($unverified);
        $entities->flush();
        $this->login('directory-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/directory/market/invite-owner');
        $this->browser->submitForm('Send invitation', ['form[email]' => $email]);
        $invite = $this->mailLink('/directory/owner-invitation/', $email);

        $this->browser->restart();
        $this->browser->request('GET', $invite);
        $this->browser->submitForm('Create account', [
            'form[displayName]' => 'Invited owner', 'form[username]' => 'invited-owner', 'form[password]' => $newPassword,
        ]);
        self::assertSelectorTextContains('main', 'Check your email to verify your account');
        $container = self::getContainer();
        $current = $container->get(EntityManagerInterface::class)->find(User::class, $unverified->getId());
        self::assertNotNull($current);
        self::assertFalse($current->isEmailVerified());
        self::assertSame('invited-owner', $current->getUsername());
        $passwords = $container->get(PasswordVerifier::class);
        self::assertFalse($passwords->verify($current->getPasswordHash(), $oldPassword));
        self::assertTrue($passwords->verify($current->getPasswordHash(), $newPassword));

        $verify = $this->mailLink('/verify-email?', $email);
        $this->browser->request('GET', $invite);
        $this->browser->disableReboot();
        $dispatcher = self::getContainer()->get('event_dispatcher');
        $fail = static fn () => throw new TransportException('Offline');
        $dispatcher->addListener(MessageEvent::class, $fail);
        $this->browser->submitForm('Create account', [
            'form[displayName]' => 'Retry', 'form[username]' => 'invited-owner', 'form[password]' => 'unconfirmed-retry-password',
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('main', 'We could not send the verification email');
        $dispatcher->removeListener(MessageEvent::class, $fail);
        $this->browser->enableReboot();
        $this->browser->request('GET', $verify);
        self::assertResponseRedirects();
        $verified = self::getContainer()->get(EntityManagerInterface::class)->find(User::class, $unverified->getId());
        self::assertTrue($verified->isEmailVerified());
        self::assertTrue($passwords->verify($verified->getPasswordHash(), $newPassword));
    }

    public function testInvitingADisabledAccountExplainsReactivationWithoutSendingVerification(): void
    {
        $this->enable();
        $users = self::getContainer()->get(ManageUsers::class);
        $admin = $users->create('directory-admin@example.test', 'test-password-123', 'admin');
        $disabled = $users->create('directory-disabled@example.test', 'test-password-123', 'user');
        $users->update($disabled->id, $disabled->email, 'user', false, null, $admin->email, $disabled->version);
        $this->createEntry('market', 'Market', 'Food', true);
        $this->login($admin->email);
        $this->browser->request('GET', '/admin/plugins/directory/market/invite-owner');
        $this->browser->submitForm('Send invitation', ['form[email]' => $disabled->email]);
        $invite = $this->mailLink('/directory/owner-invitation/', $disabled->email);

        $this->browser->restart();
        $this->browser->request('GET', $invite);
        self::assertSelectorTextNotContains('main', 'This account is disabled.');
        $this->browser->submitForm('Create account', [
            'form[displayName]' => 'New owner', 'form[username]' => 'directory-new-owner', 'form[password]' => 'test-password-123',
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('main', 'Contact the site administrator to reactivate it');
        self::assertSelectorTextNotContains('main', 'Check your email to verify your account');
        self::assertEmailCount(1);
        self::assertNull(self::getContainer()->get(EntityManagerInterface::class)->find(Entry::class, 'market')?->ownerId());
    }

    public function testOwnerCanFormatDescriptionsAndLegacyContentRemainsPlainUntilEdited(): void
    {
        $this->enable();
        $owner = self::getContainer()->get(ManageUsers::class)->create('directory-owner@example.test', 'test-password-123', 'user');
        $category = $this->createCategory('Food');
        $legacy = "Legacy <strong>text</strong>\n\nNext paragraph";
        $entry = new Entry('old-shop', new EntryData('Old Shop', 'Food', '1 Market Street', $legacy, source: 'https://example.test/legacy'), $category);
        $entry->administer($owner->id, true);
        $entities = self::getContainer()->get(EntityManagerInterface::class);
        $entities->persist($entry);
        $entities->flush();

        $this->browser->request('GET', '/directory/old-shop');
        self::assertSelectorNotExists('.directory-entry-description strong');
        self::assertSame($legacy, $this->browser->getCrawler()->filter('.directory-entry-description')->text(null, false));
        $this->login('directory-owner@example.test');
        $url = '/account/directory/old-shop/edit';
        $this->browser->request('GET', $url);
        self::assertSelectorNotExists('[name="entry_form[source]"]');
        self::assertSelectorExists('[data-description-command="bold"]');
        $this->browser->submitForm('Save entry', ['entry_form[phone]' => '+33 1 11 22 33 44']);
        self::assertResponseRedirects('/account/directory', 303);
        $saved = self::getContainer()->get(EntityManagerInterface::class)->find(Entry::class, 'old-shop');
        self::assertSame($legacy, $saved?->description());
        self::assertSame('https://example.test/legacy', $saved?->links()['source']);
        self::assertNull($saved?->descriptionDocument());

        $formatted = [
            'version' => 1, 'type' => 'doc',
            'content' => [
                ['type' => 'paragraph', 'content' => [
                    ['type' => 'text', 'text' => 'Fresh produce', 'marks' => [['type' => 'bold']]],
                    ['type' => 'text', 'text' => ' every Tuesday', 'marks' => [['type' => 'italic']]],
                ]],
                ['type' => 'bulletList', 'content' => [
                    ['type' => 'listItem', 'content' => [['type' => 'paragraph', 'content' => [
                        ['type' => 'text', 'text' => 'Book', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://example.test/book']]]],
                    ]]]],
                ]],
            ],
        ];
        $this->browser->request('GET', $url);
        $this->browser->submitForm('Save entry', [
            'entry_form[description]' => "Fresh produce every Tuesday\nBook",
            'entry_form[descriptionDocument]' => json_encode($formatted, \JSON_THROW_ON_ERROR),
        ]);
        self::assertResponseRedirects('/account/directory', 303);
        $this->browser->request('GET', '/directory/old-shop');
        self::assertSelectorTextContains('.directory-entry-description strong', 'Fresh produce');
        self::assertSelectorTextContains('.directory-entry-description em', 'every Tuesday');
        self::assertSelectorExists('.directory-entry-description li a[href="https://example.test/book"]');

        $this->browser->request('GET', $url);
        $this->browser->submitForm('Save entry', ['entry_form[phone]' => 'invalid']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorExists('[data-directory-description-editor][data-description-invalid="false"] #entry_form_descriptionDocument:not([disabled])');
        $this->browser->submitForm('Save entry', ['entry_form[phone]' => '+33 1 11 22 33 44']);
        self::assertResponseRedirects('/account/directory', 303);
        $this->browser->request('GET', '/directory/old-shop');
        self::assertSelectorExists('.directory-entry-description li a[href="https://example.test/book"]');

        $formatted['content'][1]['content'][0]['content'][0]['content'][0]['marks'][0]['attrs']['href'] = 'javascript:alert(1)';
        $this->browser->request('GET', $url);
        $this->browser->submitForm('Save entry', ['entry_form[descriptionDocument]' => json_encode($formatted, \JSON_THROW_ON_ERROR)]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.directory-entry-editor form', 'Use paragraphs, bold, italics, bullet lists or links to an HTTP or HTTPS address.');

        $this->browser->request('GET', $url);
        $tooLong = str_repeat('a', 3001);
        $this->browser->submitForm('Save entry', [
            'entry_form[description]' => $tooLong,
            'entry_form[descriptionDocument]' => json_encode([
                'version' => 1, 'type' => 'doc', 'content' => [
                    ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $tooLong, 'marks' => [['type' => 'bold']]]]],
                ],
            ], \JSON_THROW_ON_ERROR),
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorExists('[data-directory-description-editor][data-description-invalid="true"] #entry_form_descriptionDocument[disabled]');
        $this->browser->submitForm('Save entry', ['entry_form[description]' => 'New text without JavaScript.']);
        self::assertResponseRedirects('/account/directory', 303);
        $this->browser->request('GET', '/directory/old-shop');
        self::assertSelectorTextContains('.directory-entry-description', 'New text without JavaScript.');
        self::assertSelectorNotExists('.directory-entry-description strong');
    }

    public function testImportReferencesExistingCmsPhotosAndSkipsExistingEntries(): void
    {
        $manifest = tempnam(sys_get_temp_dir(), 'cms89-directory-import-');
        $fixture = tempnam(sys_get_temp_dir(), 'cms89-directory-photo-');
        try {
            imagewebp(imagecreatetruecolor(20, 20), $fixture);
            $media = self::getContainer()->get(MediaLibrary::class)->upload($fixture, 'directory.webp');
            $record = [
                'id' => 'imported-store', 'name' => 'Imported Store', 'category' => 'Food',
                'address' => '2 Market Street', 'description' => 'A weekday market.', 'latitude' => 48.91, 'longitude' => 2.32,
                'phone' => '+33 (0)1 22 33 44 55', 'hours' => "Tuesday to Saturday\n09:00–16:00",
                'photos' => [['asset' => $media->id, 'alt' => 'Shopfront', 'credit' => 'Local photographer', 'creditUrl' => 'https://example.test/credits']],
            ];
            $command = (new Application(self::$kernel))->find('cms89:directory:import');
            $tester = new CommandTester($command);
            file_put_contents($manifest, json_encode([$record, array_replace($record, ['id' => 'second-store'])], \JSON_THROW_ON_ERROR));
            self::assertSame(0, $tester->execute(['file' => $manifest]));
            self::assertCount(1, self::getContainer()->get(Categories::class)->all());
            file_put_contents($manifest, json_encode([array_replace($record, ['name' => 'Must not overwrite'])], \JSON_THROW_ON_ERROR));
            self::assertSame(0, $tester->execute(['file' => $manifest]));
            $this->enable();

            $this->browser->request('GET', '/directory/imported-store');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('h1', 'Imported Store');
            $entry = self::getContainer()->get(EntityManagerInterface::class)->find(Entry::class, 'imported-store');
            self::assertSame('tel:+33122334455', $entry->telephoneHref());
            self::assertSame("Tuesday to Saturday\n09:00–16:00", $entry->hours());
            self::assertSelectorExists('img[alt="Shopfront"][src="/media/images/'.$media->id.'"]');
            self::assertSelectorTextContains('a[href="https://example.test/credits"]', 'Local photographer');
        } finally {
            unlink($fixture);
            unlink($manifest);
        }
    }

    public function testAdministratorsManageCategoriesAndEntriesOnlyAcceptExistingChoices(): void
    {
        $this->enable();
        self::getContainer()->get(ManageUsers::class)->create('directory-admin@example.test', 'test-password-123', 'admin');
        $this->login('directory-admin@example.test');

        $this->browser->request('GET', '/admin/plugins/directory');
        self::assertSelectorTextContains('a[href="/admin/plugins/directory/categories"]', 'Add a category');
        $this->browser->request('GET', '/admin/plugins/directory/categories');
        $deletion = self::getContainer()->get(\Symfony\Component\Lock\LockFactory::class)->createLock('cms89.media.gallery-membership');
        self::assertTrue($deletion->acquire());
        try {
            $this->browser->submitForm('Save category', ['form[name]' => 'Local shops']);
        } finally {
            $deletion->release();
        }
        self::assertResponseRedirects('/admin/plugins/directory/categories', 303);
        $this->browser->followRedirect();
        $rename = $this->browser->getCrawler()->selectLink('Local shops')->link();
        $category = self::getContainer()->get(Categories::class)->findByName('Local shops');
        self::assertNotNull($category);

        $data = [
            'entry_form[slug]' => 'book-shop', 'entry_form[name]' => 'The book shop', 'entry_form[category]' => $category->id(),
            'entry_form[address]' => '2 Market Street', 'entry_form[description]' => 'Books for all ages.', 'entry_form[published]' => '1',
        ];
        $form = $this->browser->request('GET', '/admin/plugins/directory/new')->selectButton('Save entry')->form();
        $form->disableValidation();
        $this->browser->submit($form, array_replace($data, ['entry_form[category]' => 'made-up']));
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.directory-entry-editor form', 'Choose an existing category.');
        $this->browser->request('GET', '/admin/plugins/directory/new');
        $this->browser->submitForm('Save entry', $data);
        self::assertResponseRedirects('/admin/plugins/directory', 303);

        $this->browser->click($rename);
        $this->browser->submitForm('Save category', ['form[name]' => 'Bookstores']);
        self::assertResponseRedirects('/admin/plugins/directory/categories', 303);
        $this->browser->request('GET', '/features/directory?directory_category=Bookstores');
        self::assertSelectorExists('[data-directory-entry][data-slug="book-shop"]:not([hidden])');
        self::assertSame($category->id(), self::getContainer()->get(Categories::class)->findByName('Bookstores')?->id());
    }

    public function testDeletionRequiresAdministratorAndConfirmationAndKeepsMediaInTheLibrary(): void
    {
        $this->enable();
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('directory-admin@example.test', 'test-password-123', 'admin');
        $users->create('directory-owner@example.test', 'test-password-123', 'user');
        $this->createEntry('blue-cafe', 'Café Bleu', 'Food', true);
        $fixture = tempnam(sys_get_temp_dir(), 'cms89-directory-deletion-');
        try {
            imagewebp(imagecreatetruecolor(21, 21), $fixture);
            $media = self::getContainer()->get(MediaLibrary::class)->upload($fixture, 'directory-delete.webp');
            $em = self::getContainer()->get(EntityManagerInterface::class);
            $entry = $em->find(Entry::class, 'blue-cafe');
            self::assertNotNull($entry);
            $entry->addPhoto($media->id, 'Photograph');
            $em->flush();
            $id = $entry->navigationId();
        } finally {
            unlink($fixture);
        }

        $url = '/admin/plugins/directory/blue-cafe/delete';
        $this->login('directory-owner@example.test');
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(403);
        $this->browser->restart();
        $this->login('directory-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/directory/blue-cafe/edit');
        $this->browser->submitForm('Save entry', ['entry_form[ownerEmail]' => 'directory-owner@example.test', 'entry_form[version]' => '999']);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('main', 'The entry changed. Reload before editing again.');
        $this->browser->request('GET', '/admin/plugins/directory/blue-cafe/edit');
        $this->browser->submitForm('Save entry', ['entry_form[ownerEmail]' => 'directory-owner@example.test']);
        self::assertResponseRedirects('/admin/plugins/directory', 303);

        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main h2', 'Café Bleu');
        $this->browser->submitForm('Delete entry', ['form[_token]' => 'invalid']);
        self::assertResponseStatusCodeSame(422);

        $this->browser->request('GET', $url);
        $this->browser->submitForm('Delete entry', ['form[version]' => '999']);
        self::assertResponseStatusCodeSame(409);
        $this->browser->request('GET', '/directory/blue-cafe');
        self::assertResponseIsSuccessful();

        $this->browser->request('GET', $url);
        $this->browser->submitForm('Delete entry');
        self::assertResponseRedirects('/admin/plugins/directory', 303);
        $this->browser->request('GET', '/directory/blue-cafe');
        self::assertResponseStatusCodeSame(404);
        self::assertNull(self::getContainer()->get(NavigationTargets::class)->find('directory', $id));
        self::assertNotNull(self::getContainer()->get(MediaLibrary::class)->find($media->id));
        $connection = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        self::assertSame(0, (int) $connection->fetchOne('SELECT COUNT(*) FROM plugin_directory_photos WHERE asset_id = ?', [$media->id]));

        $this->browser->restart();
        $this->login('directory-owner@example.test');
        $this->browser->request('GET', '/account/directory');
        self::assertSelectorNotExists('a[href$="blue-cafe/edit"]');
    }

    public function testAnEmptyCategoryCanBeDeletedAfterAnExplicitAndCurrentConfirmation(): void
    {
        $this->enable();
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('directory-admin@example.test', 'test-password-123', 'admin');
        $users->create('directory-member@example.test', 'test-password-123', 'user');
        $category = $this->createCategory('Unused');
        $url = '/admin/plugins/directory/categories/'.$category->id().'/delete';

        $this->login('directory-member@example.test');
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(403);
        $this->browser->restart();
        $this->login('directory-admin@example.test');

        $this->browser->request('GET', '/admin/plugins/directory/categories');
        self::assertSelectorExists('a[href="'.$url.'"][aria-label="Delete category Unused"]');
        $this->browser->request('GET', $url);
        self::assertSelectorTextContains('.plugin-form-panel', 'This category is empty and can be deleted.');
        self::assertSelectorNotExists('select[name="form[replacement]"]');
        $this->browser->clickLink('Cancel');
        self::assertSelectorExists('a[href="'.$url.'"]');

        $this->browser->request('GET', $url);
        $this->browser->submitForm('Delete category', ['form[_token]' => 'invalid']);
        self::assertResponseStatusCodeSame(422);

        $staleForm = $this->browser->request('GET', $url)->selectButton('Delete category')->form();
        $this->browser->request('GET', '/admin/plugins/directory/categories/'.$category->id().'/edit');
        $staleRename = $this->browser->getCrawler()->selectButton('Save category')->form();
        $this->browser->submitForm('Save category', ['form[name]' => 'Renamed in the meantime']);
        $this->browser->submit($staleRename, ['form[name]' => 'Renamed twice']);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('main', 'The category changed. Reload before editing it.');
        $this->browser->submit($staleForm);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorExists('.plugin-form-panel a[href="'.$url.'"]');

        $this->browser->clickLink('Reload confirmation');
        $this->browser->submitForm('Delete category');
        self::assertResponseRedirects('/admin/plugins/directory/categories', 303);
        $this->browser->followRedirect();
        self::assertSelectorNotExists('a[href="'.$url.'"]');
        self::assertNull(self::getContainer()->get(Categories::class)->find($category->id()));
        $this->browser->request('GET', '/admin/plugins/directory/new');
        self::assertSelectorTextContains('.directory-entry-editor', 'Create a category before adding the first entry.');
        self::assertSelectorNotExists('select[name="entry_form[category]"]');
    }

    public function testDeletingACategoryWithEntriesRequiresReplacementAndPreservesPublishedAndDraftEntries(): void
    {
        $this->enable();
        self::getContainer()->get(ManageUsers::class)->create('directory-admin@example.test', 'test-password-123', 'admin');
        $this->createEntry('blue-cafe', 'Café Bleu', 'Cafés', true);
        $source = self::getContainer()->get(Categories::class)->findByName('Cafés');
        self::assertNotNull($source);
        $url = '/admin/plugins/directory/categories/'.$source->id().'/delete';
        $this->login('directory-admin@example.test');
        $this->browser->request('GET', $url);
        self::assertSelectorTextContains('.plugin-form-panel', 'Create another category before deleting this one');
        self::assertSelectorNotExists('.plugin-form-panel button[type="submit"]');
        self::assertNotNull(self::getContainer()->get(Categories::class)->find($source->id()));

        $target = $this->createCategory('Places');
        $crawler = $this->browser->request('GET', $url);
        self::assertSelectorTextContains('.plugin-form-panel', 'This category contains 1 entry.');
        self::assertSelectorNotExists('select[name="form[replacement]"] option[value="'.$source->id().'"]');
        $this->browser->submitForm('Delete category');
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.plugin-form-panel', 'Choose another category for these entries.');

        $form = $crawler->selectButton('Delete category')->form();
        $form->disableValidation();
        $this->browser->submit($form, ['form[replacement]' => $source->id()]);
        self::assertResponseStatusCodeSame(422);

        $old = $this->browser->request('GET', $url)->selectButton('Delete category')->form();
        $this->createEntry('draft-cafe', 'Draft café', 'Cafés', false);
        $this->browser->submit($old, ['form[replacement]' => $target->id()]);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('.plugin-form-panel', 'This category contains 2 entries.');
        $this->browser->clickLink('Reload confirmation');
        $this->browser->submitForm('Delete category', ['form[replacement]' => $target->id()]);
        self::assertResponseRedirects('/admin/plugins/directory/categories', 303);

        $this->browser->request('GET', '/features/directory?directory_category=Places');
        self::assertSelectorExists('[data-directory-entry][data-slug="blue-cafe"]:not([hidden])');
        self::assertSelectorNotExists('[data-directory-entry][data-slug="draft-cafe"]');
        $this->browser->request('GET', '/directory/blue-cafe');
        self::assertResponseIsSuccessful();
        $entities = self::getContainer()->get(EntityManagerInterface::class);
        $public = $entities->find(Entry::class, 'blue-cafe');
        $draft = $entities->find(Entry::class, 'draft-cafe');
        self::assertNotNull($public);
        self::assertNotNull($draft);
        self::assertSame($target->id(), $public->categoryDefinition()->id());
        self::assertSame($target->id(), $draft->categoryDefinition()->id());
        self::assertSame(2, $public->version());
        self::assertSame(2, $draft->version());
        self::assertFalse($draft->published());
        self::assertNull(self::getContainer()->get(Categories::class)->find($source->id()));
    }

    public function testRecreatingAnEntryAtTheSameSlugCannotReuseItsFormerOwnerBusinessReference(): void
    {
        $this->enable();
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('directory-admin@example.test', 'test-password-123', 'admin');
        $owner = $users->create('directory-new-owner@example.test', 'test-password-123', 'user');
        $original = $this->createEntry('shop', 'Former Shop', 'Food', true);
        $oldId = $original->navigationId();
        $this->login('directory-admin@example.test');

        $url = '/admin/plugins/directory/shop/edit';
        $oldEdit = $this->browser->request('GET', $url)->selectButton('Save entry')->form();
        $this->browser->request('GET', '/admin/plugins/directory/shop/delete');
        $this->browser->submitForm('Delete entry');
        self::assertResponseRedirects('/admin/plugins/directory', 303);

        $replacement = $this->createEntry('shop', 'Replacement Shop', 'Food', true);
        self::assertNotSame($oldId, $replacement->navigationId());
        $replacement->administer($owner->id, true);
        self::getContainer()->get(EntityManagerInterface::class)->flush();

        $this->browser->submit($oldEdit);
        self::assertResponseStatusCodeSame(422);
        self::assertNull(self::getContainer()->get(NavigationTargets::class)->find('directory', $oldId));
        $businesses = self::getContainer()->get(OwnerBusinesses::class);
        self::assertTrue($businesses->hasPublishedForOwner($owner->id));
        self::assertFalse($businesses->hasPublishedForOwner(bin2hex(random_bytes(16))));
        self::assertSame($replacement->navigationId(), $businesses->publishedForOwner($owner->id)[0]->id);
        $connection = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $connection->transactional(function () use ($businesses, $owner, $oldId, $replacement): void {
            self::assertFalse($businesses->stillOwns($owner->id, $oldId));
            self::assertTrue($businesses->stillOwns($owner->id, $replacement->navigationId()));
        });
    }

    private function createCategory(string $name): Category
    {
        $manager = self::getContainer()->get(EntityManagerInterface::class);
        $category = new Category($name);
        $manager->persist($category);
        $manager->flush();

        return $category;
    }

    private function createEntry(string $slug, string $name, string $category, bool $published): Entry
    {
        $manager = self::getContainer()->get(EntityManagerInterface::class);
        $definition = self::getContainer()->get(Categories::class)->findByName($category) ?? new Category($category);
        $manager->persist($definition);
        $entry = new Entry($slug, new EntryData($name, $category, '1 Market Street', 'Visit this address.', latitude: 48.91, longitude: 2.32), $definition);
        $entry->administer(null, $published);
        $manager->persist($entry);
        $manager->flush();

        return $entry;
    }

    private function enable(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('directory', $plugins->get('directory')->version);
    }

    private function login(string $address): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $address, '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }
}
