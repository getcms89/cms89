<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\ContactForm\Domain\Submission;
use Cms89\ContactForm\Domain\SubmissionRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class ContactFormTest extends WebTestCase
{
    use LogsIn;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('contact-admin@example.test', 'test-password-123', 'admin');
        $users->create('contact-editor@example.test', 'test-password-123', 'editor');
        $users->create('contact-user@example.test', 'test-password-123', 'user', 'Member', 'contact-reader');
    }

    private function plugins(): PluginManager
    {
        return self::getContainer()->get(PluginManager::class);
    }

    /** Enables the plugin and publishes a Contact page at /contact holding the form. */
    private function enable(): string
    {
        $this->plugins()->enable('contact-form', $this->plugins()->get('contact-form')->version);

        return $this->page('Contact', 'contact');
    }

    private function page(string $title, string $slug): string
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, $title, $slug, $this->document());
        $pages->publish($page->id, $page->version);

        return $page->id;
    }

    private function submissions(): SubmissionRepository
    {
        return self::getContainer()->get(SubmissionRepository::class);
    }

    private function send(string $message = 'A question about your work.', string $name = 'A reader'): void
    {
        $this->browser->request('GET', '/contact');
        $this->browser->submitForm('Send message', [
            'contact[name]' => $name, 'contact[email]' => 'reader@example.test', 'contact[message]' => $message,
        ]);
    }

    private function document(): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A page around the form.']]],
            ['type' => 'dynamicBlock', 'attrs' => ['name' => 'contact.form', 'settings' => []]],
        ]];
    }

    public function testDisabledByDefaultAndPrivateAdministrationRequiresAnAdministrator(): void
    {
        $this->browser->request('POST', '/contact/contact', ['contact' => ['name' => 'Reader', 'email' => 'reader@example.test', 'message' => 'Do not save.']]);
        self::assertResponseStatusCodeSame(404);
        self::assertSame(0, $this->submissions()->count());
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox');
        self::assertResponseRedirects('http://localhost/login');
        foreach (['contact-editor@example.test', 'contact-user@example.test'] as $email) {
            $this->browser->restart();
            $this->login($email);
            foreach (['/admin/plugins/contact-form', '/admin/plugins/contact-form/inbox'] as $url) {
                $this->browser->request('GET', $url);
                self::assertResponseStatusCodeSame(403);
            }
        }
    }

    public function testUnreadInboxFilterShowsOnlyOutstandingMessagesAndClearsAfterMarkingRead(): void
    {
        $read = new Submission('Read visitor', 'read@example.test', 'An already read message.');
        $read->markRead();
        $unread = new Submission('Unread visitor', 'unread@example.test', 'A message still awaiting attention.');
        $this->submissions()->save($read);
        $this->submissions()->save($unread);
        $this->login('contact-admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/plugins/contact-form/inbox?status=unread');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.contact-message');
        self::assertSelectorTextContains('.contact-message', 'Unread visitor');
        self::assertSelectorTextNotContains('.contact-message', 'Read visitor');
        self::assertSelectorTextContains('main [role="status"]', 'disabled');
        $this->browser->click($crawler->filter('.contact-message a')->link());
        $this->browser->submitForm('Mark as read');
        self::assertResponseRedirects('/admin/plugins/contact-form/inbox/'.$unread->getId().'?status=unread', 303);
        $crawler = $this->browser->followRedirect();
        $this->browser->click($crawler->filter('.contact-admin > a')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(0, '.contact-message');
        self::assertSelectorTextContains('.empty-state', 'No unread messages');
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox?status=invalid');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox');
        self::assertSelectorCount(2, '.contact-message');
    }

    public function testReviewingTheLastUnreadMessageOnAPageReturnsToTheFilteredInbox(): void
    {
        $submissions = $this->submissions();
        foreach (range(1, 21) as $index) {
            $submissions->save(new Submission('Visitor '.$index, 'visitor'.$index.'@example.test', 'A question for the workshop.'));
        }
        $this->login('contact-admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/plugins?q=contact&status=disabled');
        $crawler = $this->browser->click($crawler->filter('[data-plugin-id="contact-form"] .plugin-review-links a')->link());
        $crawler = $this->browser->click($crawler->selectLink('Older messages')->link());
        self::assertSelectorCount(1, '.contact-message');
        $this->browser->click($crawler->filter('.contact-message a')->link());
        $this->browser->submitForm('Mark as read');
        self::assertResponseRedirects(expectedCode: 303);
        $crawler = $this->browser->followRedirect();
        $this->browser->click($crawler->filter('.contact-admin > a')->link());
        $pluginQuery = http_build_query(['plugins' => ['q' => 'contact', 'status' => 'disabled']]);
        self::assertResponseRedirects('/admin/plugins/contact-form/inbox?'.$pluginQuery.'&status=unread');
        $this->browser->followRedirect();
        self::assertSelectorCount(20, '.contact-message');
        self::assertSelectorExists('.breadcrumbs a[href="/admin/plugins?q=contact&status=disabled#plugin-contact-form"]');
    }

    public function testVisitorsSubmitToThePrivateInboxAndAllMessageFieldsAreEscaped(): void
    {
        $this->enable();
        $this->send("<script>alert(1)</script>\nSecond line.", 'Public <reader>');
        self::assertResponseRedirects('/contact#contact-form', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('#contact-form [role="status"]', 'saved for the site administrator');
        self::assertSelectorCount(1, 'h1');
        self::assertSelectorTextContains('h1', 'Contact');
        self::assertSame(1, $this->submissions()->count());
        $submission = $this->submissions()->latest(0, 20)[0];
        self::assertSame('reader@example.test', $submission->getEmail());
        $id = $submission->getId();
        $this->login('contact-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.contact-message', 'Public <reader>');
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox/'.$id);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.contact-message-body', '<script>alert(1)</script>');
        self::assertSelectorNotExists('.contact-message-detail script');
        self::assertNull($this->submissions()->find($id)->getReadAt());
        $this->browser->request('POST', '/admin/plugins/contact-form/inbox/'.$id.'/read', ['_token' => 'invalid']);
        self::assertResponseStatusCodeSame(403);
        self::assertNull($this->submissions()->find($id)->getReadAt());
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox/'.$id);
        $this->browser->submitForm('Mark as read');
        self::assertResponseRedirects('/admin/plugins/contact-form/inbox/'.$id, 303);
        self::assertNotNull($this->submissions()->find($id)->getReadAt());
        $this->browser->restart();
        $this->browser->request('GET', '/contact');
        self::assertSelectorTextNotContains('body', 'reader@example.test');
        self::assertSelectorTextNotContains('body', 'Second line.');
    }

    public function testThePageAroundTheFormHoldsItsTextAndOnlyPagesCanSend(): void
    {
        $this->enable();
        $this->page('Talk to Arvi', 'talk-to-arvi');
        $this->browser->request('GET', '/talk-to-arvi');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main h1', 'Talk to Arvi');
        self::assertSelectorTextContains('main', 'A page around the form.');
        self::assertSelectorNotExists('.contact-form-section h2');
        self::assertSelectorExists('form[name="contact"][action="/talk-to-arvi/contact#contact-form"]');
        self::assertSelectorCount(2, '.contact-form-identity input');
        self::assertSelectorCount(1, 'form[name="contact"] textarea');
        $this->browser->request('GET', '/talk-to-arvi/contact');
        self::assertResponseRedirects('/talk-to-arvi#contact-form', 302);
        $this->browser->request('GET', '/forms/contact');
        self::assertResponseStatusCodeSame(404);

        $plugin = $this->plugins()->get('contact-form');
        try {
            $this->plugins()->configure('contact-form', $plugin->version, [...$plugin->settings, 'heading' => 'Say hello']);
            self::fail('The form has no heading of its own.');
        } catch (UserFacingError) {
        }

        // A post has no page to send from and come back to: the post editor leaves the block out,
        // and a post that has it anyway says the form is unavailable.
        $this->login('contact-admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/editor/posts/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $block = array_find($config['customBlocks'], static fn (array $block): bool => 'contact.form' === $block['name']);
        self::assertTrue($block['pagesOnly']);
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A story', 'a-story', $this->document());
        $posts->publish($post->id, $post->version);
        $this->browser->request('GET', '/blog/a-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.contact-form-unavailable');
        self::assertSelectorNotExists('form[name="contact"]');
        $this->browser->request('POST', '/blog/contact', ['contact' => ['name' => 'Reader', 'email' => 'reader@example.test', 'message' => 'Nowhere to go.']]);
        self::assertResponseStatusCodeSame(404);
        self::assertSame(0, $this->submissions()->count());
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Quartier', 'language' => 'fr']);
        $this->browser->request('GET', '/blog/a-story');
        self::assertSelectorTextContains('.contact-form-unavailable', 'Ce formulaire de contact est indisponible pour le moment.');
        // A post may still be called contact.
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Contact stories', 'contact', $this->document());
        $posts->publish($post->id, $post->version);
        $this->browser->request('GET', '/blog/contact');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Contact stories');
    }

    public function testEmbeddedSubmissionsNotifyAdministratorsUntilExplicitlyMarkedRead(): void
    {
        $this->enable();
        $this->page('Get in touch', 'notify-contact');
        $this->browser->request('GET', '/notify-contact');
        $this->browser->submitForm('Send message', [
            'contact[name]' => 'A visitor', 'contact[email]' => 'visitor@example.test',
            'contact[message]' => 'Please get back to me about this private question.',
        ]);
        self::assertResponseRedirects('/notify-contact#contact-form', 303);
        $id = $this->submissions()->latest(0, 1)[0]->getId();

        $this->login('contact-admin@example.test');
        foreach (['/admin', '/admin/pages'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(1, '.attention-menu-item[data-attention-id="contact-form.unread"]');
            self::assertSelectorTextContains('.attention-menu-item[data-attention-id="contact-form.unread"]', 'Contact messages');
            self::assertSelectorTextContains('.attention-menu-item[data-attention-id="contact-form.unread"] .review-count', '1');
            self::assertSelectorTextContains('.sidebar-link[href="/admin/plugins/contact-form/inbox?status=unread"] .sidebar-count', '1');
        }
        $this->browser->request('GET', '/admin/plugins');
        self::assertSelectorTextContains('.sidebar-subitems a[href="/admin/plugins/contact-form"]', 'Contact form');
        self::assertSelectorTextContains('.sidebar-subitems a[href="/admin/plugins/contact-form/inbox?status=unread"]', 'Contact messages');
        $this->browser->click($this->browser->getCrawler()->filter('.attention-menu-item[data-attention-id="contact-form.unread"]')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.contact-message.is-unread');
        self::assertSelectorCount(1, '.sidebar [aria-current="page"]');
        self::assertSelectorExists('.sidebar a[href="/admin/plugins/contact-form/inbox?status=unread"][aria-current="page"]');
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox?page=1&status=unread');
        self::assertSelectorCount(1, '.sidebar [aria-current="page"]');
        self::assertSelectorExists('.sidebar a[href="/admin/plugins/contact-form/inbox?status=unread"][aria-current="page"]');
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox/'.$id);
        self::assertSelectorExists('.attention-menu-item[data-attention-id="contact-form.unread"]');
        self::assertNull($this->submissions()->find($id)->getReadAt());
        $this->browser->submitForm('Mark as read');
        self::assertResponseRedirects('/admin/plugins/contact-form/inbox/'.$id, 303);
        $this->browser->request('GET', '/admin/pages');
        self::assertSelectorNotExists('.attention-menu-item[data-attention-id="contact-form.unread"]');
        self::assertSelectorNotExists('.sidebar-link[href="/admin/plugins/contact-form"] .sidebar-count');

        $this->browser->restart();
        $this->login('contact-editor@example.test');
        $this->browser->request('GET', '/admin/pages');
        self::assertSelectorNotExists('[data-attention-id="contact-form.unread"]');
        self::assertSelectorTextNotContains('body', 'visitor@example.test');
    }

    public function testSignedInDetailsArePrefilledAndLocked(): void
    {
        $this->enable();
        $this->login('contact-user@example.test');
        $this->browser->request('GET', '/contact');
        self::assertResponseIsSuccessful();
        self::assertInputValueSame('contact[name]', 'contact-reader');
        self::assertSelectorTextContains('label[for="contact_name"]', 'Username');
        self::assertInputValueSame('contact[email]', 'contact-user@example.test');
        self::assertSelectorExists('input[name="contact[name]"][disabled]');
        self::assertSelectorExists('input[name="contact[email]"][disabled]');
        self::assertSelectorNotExists('textarea[name="contact[message]"][disabled]');
        self::assertSelectorExists('input[name="contact[_token]"]');
        self::assertSelectorTextContains('.contact-form', 'Your signed-in username is used');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('private'));
        self::assertFalse($this->browser->getResponse()->headers->hasCacheControlDirective('public'));
        self::assertNull($this->browser->getResponse()->headers->getCacheControlDirective('s-maxage'));
        $this->browser->restart();
        $this->browser->request('GET', '/contact');
        self::assertResponseIsSuccessful();
        self::assertInputValueSame('contact[name]', '');
        self::assertInputValueSame('contact[email]', '');
        self::assertSelectorNotExists('form[name="contact"] input[disabled]');
        self::assertStringNotContainsString('contact-user@example.test', (string) $this->browser->getResponse()->getContent());
    }

    public function testSignedInSubmissionsIgnoreForgedAndMissingIdentityFields(): void
    {
        $this->enable();
        $this->login('contact-user@example.test');
        $crawler = $this->browser->request('GET', '/contact');
        $token = $crawler->filter('input[name="contact[_token]"]')->attr('value');
        $this->browser->request('POST', '/contact/contact', ['contact' => [
            'name' => 'Someone else', 'email' => 'not an email', 'message' => '', '_token' => $token,
        ]]);
        self::assertResponseStatusCodeSame(422);
        self::assertInputValueSame('contact[name]', 'contact-reader');
        self::assertInputValueSame('contact[email]', 'contact-user@example.test');
        self::assertSelectorExists('input[name="contact[name]"][disabled]');
        self::assertSelectorExists('input[name="contact[email]"][disabled]');
        self::assertSame(0, $this->submissions()->count());

        $token = $this->browser->getCrawler()->filter('input[name="contact[_token]"]')->attr('value');
        $this->browser->request('POST', '/contact/contact', ['contact' => [
            'name' => 'Someone else', 'email' => 'impostor@example.test',
            'message' => 'Account details must be authoritative.', '_token' => $token,
        ]]);
        self::assertResponseRedirects('/contact#contact-form', 303);
        $submission = $this->submissions()->latest(0, 20)[0];
        self::assertSame('contact-reader', $submission->getName());
        self::assertSame('contact-user@example.test', $submission->getEmail());

        $this->browser->request('GET', '/contact');
        $this->browser->submitForm('Send message', ['contact[message]' => 'Disabled fields are not submitted by browsers.']);
        self::assertResponseRedirects('/contact#contact-form', 303);
        self::assertSame(2, $this->submissions()->count());
        foreach ($this->submissions()->latest(0, 20) as $submission) {
            self::assertSame('contact-reader', $submission->getName());
            self::assertSame('contact-user@example.test', $submission->getEmail());
        }
    }

    public function testInvalidCsrfInvalidInputAndAFilledHoneypotKeepWritingOnThePageWithoutSaving(): void
    {
        $id = $this->enable();
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save($id, $pages->get($id)->version, 'Contact', 'contact', $this->document(), seo: ['title' => 'Write to us']);
        $pages->publish($id, $page->version);
        $this->browser->request('POST', '/contact/contact', ['contact' => [
            'name' => 'Reader', 'email' => 'reader@example.test', 'message' => 'Keep my message.', '_token' => 'invalid',
        ]]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('main h1', 'Contact');
        // The page itself is shown again, with its own title, address and breadcrumbs.
        self::assertSelectorTextContains('title', 'Write to us');
        self::assertSelectorExists('link[rel="canonical"][href="http://localhost/contact"]');
        self::assertSelectorTextContains('nav[aria-label="Breadcrumb"] [aria-current="page"]', 'Contact');
        self::assertSelectorNotExists('nav[aria-label="Breadcrumb"] a[href="/contact"]');
        self::assertSelectorTextContains('main', 'A page around the form.');
        self::assertSelectorTextContains('#contact-form [role="alert"]', 'could not be sent');
        // Sending again keeps the browser at the form, not the top of the page.
        self::assertSelectorExists('#contact-form form[action="/contact/contact#contact-form"]');
        self::assertInputValueSame('contact[name]', 'Reader');
        self::assertSelectorTextContains('textarea[name="contact[message]"]', 'Keep my message.');
        self::assertSame(0, $this->submissions()->count());
        $crawler = $this->browser->request('GET', '/contact');
        $token = $crawler->filter('input[name="contact[_token]"]')->attr('value');
        $this->browser->request('POST', '/contact/contact', ['contact' => [
            'name' => 'Reader', 'email' => 'invalid email', 'message' => 'Keep this too.', '_token' => $token,
        ]]);
        self::assertResponseStatusCodeSame(422);
        self::assertSame(0, $this->submissions()->count());
        $this->browser->request('GET', '/contact');
        self::assertSelectorExists('#contact-form .form-trap[aria-hidden="true"] input[name="contact[protection][reference]"][tabindex="-1"][autocomplete="off"]');
        $this->browser->submitForm('Send message', [
            'contact[name]' => 'Reader', 'contact[email]' => 'reader@example.test', 'contact[message]' => 'Perhaps filled in by autofill.',
            'contact[protection][reference]' => 'https://spam.example.test',
        ]);
        // A person whose browser filled the hidden field is told, and can send again: it comes back empty.
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('#contact-form', 'A hidden anti-spam field was filled in');
        self::assertSelectorTextContains('textarea[name="contact[message]"]', 'Perhaps filled in by autofill.');
        self::assertInputValueSame('contact[protection][reference]', '');
        self::assertSame(0, $this->submissions()->count());
        $this->browser->submitForm('Send message');
        self::assertResponseRedirects('/contact#contact-form', 303);
        self::assertSame(1, $this->submissions()->count());
    }

    public function testAMessageWrittenBeforeThePageMovedIsSentToItsNewAddress(): void
    {
        $id = $this->enable();
        $form = $this->browser->request('GET', '/contact')->selectButton('Send message')->form();
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save($id, $pages->get($id)->version, 'Write to me', 'write-to-me', $this->document());
        $pages->publish($id, $page->version);

        $this->browser->submit($form, [
            'contact[name]' => 'Reader', 'contact[email]' => 'reader@example.test', 'contact[message]' => 'Written while you moved.',
        ]);
        self::assertResponseRedirects('/write-to-me/contact', 308);
        $this->browser->followRedirect();
        self::assertResponseRedirects('/write-to-me#contact-form', 303);
        self::assertSame('Written while you moved.', $this->submissions()->latest(0, 1)[0]->getMessage());
    }

    public function testAFrenchSiteShowsTheButtonWhatToFixAndTheThanksInFrench(): void
    {
        $this->enable();
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Quartier', 'language' => 'fr']);
        $this->browser->request('GET', '/contact');
        $this->browser->submitForm('Envoyer le message', [
            'contact[name]' => 'Lectrice', 'contact[email]' => 'pas une adresse', 'contact[message]' => 'Bonjour.',
        ]);
        self::assertResponseStatusCodeSame(422);
        // Symfony's own validation messages follow the site's language too.
        self::assertSelectorTextContains('#contact-form', 'Cette valeur n\'est pas une adresse e-mail valide.');
        $this->browser->submitForm('Envoyer le message', ['contact[email]' => 'lectrice@example.test']);
        self::assertResponseRedirects('/contact#contact-form', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('#contact-form', 'Merci pour votre message.');

        // A button label the administrator wrote stays as written.
        $plugin = $this->plugins()->get('contact-form');
        $this->plugins()->configure('contact-form', $plugin->version, [...$plugin->settings, 'buttonLabel' => 'Écrivez-nous']);
        $this->browser->request('GET', '/contact');
        self::assertSelectorTextContains('form[name="contact"] button[type="submit"]', 'Écrivez-nous');
    }

    public function testTheSixthSubmissionFromOneNetworkIsRateLimitedAndRetainsItsText(): void
    {
        $this->enable();
        $network = TestNetwork::prefix();
        for ($number = 1; $number <= 5; ++$number) {
            // A new source address for every message, all in one IPv6 /64.
            $this->browser->setServerParameter('REMOTE_ADDR', $network.$number);
            $this->send('Message '.$number);
            self::assertResponseRedirects('/contact#contact-form', 303);
        }
        $this->browser->setServerParameter('REMOTE_ADDR', $network.'6');
        $this->send('Keep the sixth message.');
        self::assertResponseStatusCodeSame(429);
        self::assertResponseHasHeader('Retry-After');
        self::assertSelectorTextContains('textarea[name="contact[message]"]', 'Keep the sixth message.');
        self::assertSame(5, $this->submissions()->count());
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $this->send('A message from another network.');
        self::assertResponseRedirects('/contact#contact-form', 303);
        self::assertSame(6, $this->submissions()->count());
    }

    public function testDisablePreservesSettingsSubmissionsAndEditablePageContentThenReenableRestoresTheForm(): void
    {
        $this->plugins()->enable('contact-form', $this->plugins()->get('contact-form')->version);
        $id = $this->page('Get in touch', 'contact');
        $plugin = $this->plugins()->get('contact-form');
        $this->plugins()->configure('contact-form', $plugin->version, [...$plugin->settings, 'buttonLabel' => 'Ask Arvi']);
        $this->browser->request('GET', '/contact');
        self::assertSelectorTextContains('form[name="contact"] button', 'Ask Arvi');
        $this->browser->submitForm('Ask Arvi', [
            'contact[name]' => 'A reader', 'contact[email]' => 'reader@example.test', 'contact[message]' => 'A question.',
        ]);
        self::assertResponseRedirects('/contact#contact-form', 303);
        $this->plugins()->disable('contact-form', $this->plugins()->get('contact-form')->version);
        $this->browser->request('POST', '/contact/contact', ['contact' => ['name' => 'Reader', 'email' => 'reader@example.test', 'message' => 'Do not save.']]);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/contact');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('form[name="contact"]');
        self::assertSelectorTextContains('body', 'A page around the form.');
        $pages = self::getContainer()->get(PageEditor::class);
        $stored = $pages->get($id);
        $resaved = $pages->save($stored->id, $stored->version, 'Still editable', $stored->slug, $stored->document);
        self::assertSame($stored->document, $resaved->document);
        self::assertSame('Ask Arvi', $this->plugins()->settings('contact-form')['buttonLabel']);
        self::assertSame(1, $this->submissions()->count());
        $this->login('contact-admin@example.test');
        $this->browser->request('GET', '/admin/plugins/contact-form/inbox');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.contact-message', 'A reader');
        $this->plugins()->enable('contact-form', $this->plugins()->get('contact-form')->version);
        $this->browser->request('GET', '/contact');
        self::assertSelectorExists('form[name="contact"]');
        self::assertSelectorTextContains('form[name="contact"] button', 'Ask Arvi');
    }

    public function testThemePreviewsKeepContactFormsInert(): void
    {
        $this->enable();
        $this->login('contact-admin@example.test');
        $this->browser->request('GET', '/contact?theme_preview=mosaic');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme-preview="mosaic"]');
        self::assertSelectorExists('form[name="contact"] textarea[disabled]');
        self::assertSelectorTextContains('.contact-form-section', 'Messages cannot be sent here.');
        self::assertSelectorNotExists('input[name="contact[_token]"]');

        $this->browser->request('POST', '/contact/contact?theme_preview=mosaic', ['contact' => [
            'name' => 'Preview reader', 'email' => 'preview@example.test', 'message' => 'Do not save this preview.',
        ]]);
        self::assertResponseStatusCodeSame(404);
        self::assertSame(0, $this->submissions()->count());

        $this->browser->restart();
        $this->browser->request('GET', '/contact?theme_preview=mosaic');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('body[data-theme-preview]');
        self::assertSelectorNotExists('form[name="contact"] input[disabled]');
        self::assertSelectorExists('input[name="contact[_token]"]');
    }

    public function testAdminSettingsRejectStaleUpdatesAndPreviewFormsCannotSend(): void
    {
        $this->enable();
        $this->login('contact-admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/plugins/contact-form');
        self::assertSelectorNotExists('input[name="contact_settings[heading]"], textarea[name="contact_settings[introduction]"]');
        $old = $crawler->selectButton('Save settings')->form();
        $plugin = $this->plugins()->get('contact-form');
        $this->plugins()->configure('contact-form', $plugin->version, [...$plugin->settings, 'buttonLabel' => 'Latest label']);
        $this->browser->submit($old, ['contact_settings[buttonLabel]' => 'Stale label']);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('Latest label', $this->plugins()->settings('contact-form')['buttonLabel']);
        $this->browser->request('POST', '/admin/plugins/contact-form', ['contact_settings' => [
            ...$this->plugins()->settings('contact-form'), 'version' => (string) $this->plugins()->get('contact-form')->version,
            '_token' => 'invalid',
        ]]);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('Latest label', $this->plugins()->settings('contact-form')['buttonLabel']);
        $crawler = $this->browser->request('GET', '/admin/editor/new');
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->browser->jsonRequest('POST', '/admin/editor/preview', [
            'title' => 'Preview', 'document' => $this->document(), 'showDate' => false,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('form[name="contact"] button[disabled]');
        self::assertSelectorNotExists('input[name="contact[_token]"]');
        self::assertSame(0, $this->submissions()->count());
    }
}
