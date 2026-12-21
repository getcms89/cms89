<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\CommentSubmissionCounter;
use App\Tests\Support\LogsIn;
use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Captcha\Application\CaptchaSecret;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\CommentQueries;
use Cms89\Cms\Comments\Application\ManageCommentSettings;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Identity\Contracts\VisitorRegistration;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\ContactForm\Domain\SubmissionRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

final class CaptchaHttpTest extends WebTestCase
{
    use LogsIn;

    private const SITE = 'saved-public-widget-key';
    private const SECRET = 'private-captcha-secret-123456';

    private KernelBrowser $browser;
    private CaptchaMemorySecret $secret;
    private MockHttpClient $http;
    private array $reply;
    private int $replyStatus = 200;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        // A network of its own for each test: failed verifications are counted per IPv6 /64.
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $this->secret = new CaptchaMemorySecret();
        $this->reply = ['success' => true, 'hostname' => 'example.test', 'action' => 'comment'];
        $this->http = new MockHttpClient(fn () => new MockResponse(json_encode($this->reply, JSON_THROW_ON_ERROR), ['http_code' => $this->replyStatus]));
        self::getContainer()->set(CaptchaSecret::class, $this->secret);
        self::getContainer()->set('cms89.captcha.http_client', $this->http);
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('admin@example.test', 'test-password-123', 'admin');
        $users->create('reader@example.test', 'test-password-123', 'user');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'CAPTCHA story', 'captcha-story', [
            'version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A story.']]]],
        ]);
        $posts->publish($post->id, $post->version);
        self::getContainer()->get(ManageCommentSettings::class)->configure(true, 0, [
            'cooldownSeconds' => 0, 'minuteLimit' => 60, 'hourlyLimit' => 3000, 'ipMinuteLimit' => 3000, 'ipHourlyLimit' => 5000,
        ]);
    }

    private function configure(bool $enable = true): void
    {
        $this->secret->value = self::SECRET;
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugin = $plugins->configure('captcha', 0, ['siteKey' => self::SITE, 'hostnames' => ['example.test'], 'secretConfigured' => true]);
        if ($enable) {
            $plugins->enable('captcha', $plugin->version);
        }
    }

    private function postForm(): Crawler
    {
        $crawler = $this->browser->request('GET', '/blog/captcha-story');
        self::assertResponseIsSuccessful();

        return $crawler;
    }

    private function submit(string $body, string $token = 'valid-token'): void
    {
        $crawler = $this->postForm();
        $this->browser->submit($crawler->selectButton('Submit comment')->form(), ['comment[body]' => $body, 'comment[protection][captcha]' => $token]);
    }

    private function pending(): array
    {
        return self::getContainer()->get(CommentQueries::class)->moderation('pending')->items;
    }

    public function testOnlyAdministratorsCanConfigureOrTestAndCsrfCannotBeBypassed(): void
    {
        $this->browser->request('GET', '/admin/plugins/captcha');
        self::assertResponseRedirects('http://localhost/login');
        $this->login('reader@example.test');
        foreach (['/admin/plugins/captcha', '/admin/plugins/captcha/test'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseStatusCodeSame(403);
        }
        $this->login('admin@example.test');
        $this->browser->request('POST', '/admin/plugins/captcha', [
            'settings' => ['siteKey' => self::SITE, 'hostnames' => 'example.test', 'secret' => self::SECRET, 'version' => '0', '_token' => 'invalid'],
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertNull($this->secret->value);
        self::assertSame(0, self::getContainer()->get(PluginManager::class)->get('captcha')->version);
        self::assertSame(0, $this->http->getRequestsCount());
    }

    public function testSettingsKeepTheSecretOutOfHtmlDatabaseAndProfilerAndRejectStaleWrites(): void
    {
        $this->login('admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/plugins/captcha');
        self::assertSelectorTextContains('main [role="status"]', 'Setup needed');
        self::assertSelectorNotExists('script[src*="challenges.cloudflare.com"]');
        $old = $crawler->selectButton('Save CAPTCHA settings')->form();
        $this->browser->enableProfiler();
        $this->browser->submit($old, [
            'settings[siteKey]' => self::SITE, 'settings[hostnames]' => "EXAMPLE.test\nwww.example.test",
            'settings[secret]' => self::SECRET,
        ]);
        self::assertResponseRedirects('/admin/plugins/captcha', 303);
        self::assertEmpty($this->browser->getProfile());
        $plugin = self::getContainer()->get(PluginManager::class)->get('captcha');
        self::assertFalse($plugin->enabled);
        self::assertTrue($plugin->compatible);
        self::assertTrue($plugin->settings['secretConfigured']);
        self::assertStringNotContainsString(self::SECRET, json_encode($plugin->settings));
        self::assertSame(self::SECRET, $this->secret->value);
        $crawler = $this->browser->followRedirect();
        self::assertInputValueSame('settings[secret]', '');
        self::assertStringNotContainsString(self::SECRET, $this->browser->getResponse()->getContent());
        $this->browser->submit($old, ['settings[siteKey]' => 'different-public-key', 'settings[secret]' => 'replacement-secret-456789']);
        self::assertResponseStatusCodeSame(409);
        self::assertSame(self::SECRET, $this->secret->value);
        self::assertSame(self::SITE, self::getContainer()->get(PluginManager::class)->settings('captcha')['siteKey']);
    }

    public function testConfiguredPluginRendersBeforeSubmitAndChecksTheServerBeforeSaving(): void
    {
        $this->configure();
        $this->login('reader@example.test');
        $crawler = $this->postForm();
        self::assertSelectorExists('[data-cms89-captcha] [data-captcha-widget][data-site-key="'.self::SITE.'"][data-action="comment"]');
        $html = $this->browser->getResponse()->getContent();
        self::assertLessThan(strpos($html, '>Submit comment</button>'), strpos($html, 'data-cms89-captcha'));
        self::assertSelectorExists('script[type="module"][src^="/bundles/cms89captcha/turnstile.js"]');
        self::assertStringNotContainsString(self::SECRET, $html);
        $this->browser->submit($crawler->selectButton('Submit comment')->form(), ['comment[body]' => 'A verified comment.', 'comment[protection][captcha]' => 'valid-token']);
        self::assertResponseRedirects('/blog/captcha-story#comments', 303);
        self::assertCount(1, $this->pending());
        self::assertSame(1, $this->http->getRequestsCount());
    }

    public function testMissingExpiredAndUnavailableVerificationPreserveTheDraftAndNeverPersistIt(): void
    {
        $this->configure();
        $this->login('reader@example.test');
        $this->submit('An empty challenge keeps this.', '');
        self::assertResponseStatusCodeSame(422);
        self::assertSame(0, $this->http->getRequestsCount());
        self::assertSelectorTextContains('textarea[name="comment[body]"]', 'An empty challenge keeps this.');
        $this->reply = ['success' => false, 'error-codes' => ['timeout-or-duplicate']];
        $this->submit('An expired challenge keeps this.', 'spent-token');
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('#comments [role="alert"]', 'failed or expired');
        self::assertInputValueSame('comment[protection][captcha]', '');
        $this->replyStatus = 503;
        $this->submit('An outage keeps this.');
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('#comments [role="alert"]', 'temporarily unavailable');
        self::assertSelectorTextContains('textarea[name="comment[body]"]', 'An outage keeps this.');
        self::assertCount(0, $this->pending());
    }

    public function testCoreLimitsAndDuplicateChecksStillRejectVerifiedCommentsBeforeAnySubmissionEvent(): void
    {
        $this->configure();
        $this->login('reader@example.test');
        $events = self::getContainer()->get(CommentSubmissionCounter::class);
        $settings = self::getContainer()->get(ManageCommentSettings::class);
        $settings->configure(true, $settings->get()->version, ['minuteLimit' => 1]);
        $this->submit('The original comment.');
        self::assertResponseRedirects();
        self::assertSame(1, $this->http->getRequestsCount());
        self::assertSame(1, $events->count());
        // Verification is part of the form, so it runs first; the comment limits then refuse the save.
        $this->submit('The original comment.');
        self::assertResponseStatusCodeSame(429);
        self::assertSame(2, $this->http->getRequestsCount());
        self::assertSame(1, $events->count());
        self::assertGreaterThan(60, (int) $this->browser->getResponse()->headers->get('Retry-After'), 'Duplicate rejection reports its actual longer window.');
        $this->submit('The account quota rejects this.');
        self::assertResponseStatusCodeSame(429);
        self::assertSame(3, $this->http->getRequestsCount());
        self::assertSame(1, $events->count());
        self::assertCount(1, $this->pending());
    }

    public function testFailedVerificationNeverReachesTheCommentLimits(): void
    {
        $this->configure();
        $this->login('reader@example.test');
        $settings = self::getContainer()->get(ManageCommentSettings::class);
        $settings->configure(true, $settings->get()->version, ['minuteLimit' => 1]);
        $this->reply = ['success' => false];
        $this->submit('A failed challenge does not use the quota.', 'spent-token');
        self::assertResponseStatusCodeSame(422);
        $this->reply = ['success' => true, 'hostname' => 'example.test', 'action' => 'comment'];
        $this->submit('A failed challenge does not use the quota.');
        self::assertResponseRedirects('/blog/captcha-story#comments', 303);
        self::assertCount(1, $this->pending());
    }

    public function testDisablingPreservesSettingsAndAcceptsAnAlreadyOpenProtectedFormWithoutProviderCalls(): void
    {
        $this->configure();
        $this->login('reader@example.test');
        $old = $this->postForm()->selectButton('Submit comment')->form();
        $plugins = self::getContainer()->get(PluginManager::class);
        $before = $plugins->get('captcha');
        $plugins->disable('captcha', $before->version);
        $this->browser->submit($old, ['comment[body]' => 'Submitted from a stale protected form.', 'comment[protection][captcha]' => 'obsolete-token']);
        self::assertResponseRedirects('/blog/captcha-story#comments', 303);
        self::assertSame(0, $this->http->getRequestsCount());
        self::assertCount(1, $this->pending());
        self::assertSame($before->settings, $plugins->settings('captcha'));
        self::assertSame(self::SECRET, $this->secret->value);
        $this->postForm();
        self::assertSelectorNotExists('[data-cms89-captcha], script[src*="cms89captcha"]');
    }

    public function testLostSecretWhileEnabledFailsClosedInsteadOfSilentlyDisablingVerification(): void
    {
        $this->configure();
        $this->secret->value = null;
        $this->login('reader@example.test');
        $this->postForm();
        self::assertSelectorExists('[data-cms89-captcha][data-unavailable="true"]');
        self::assertSelectorNotExists('script[src*="cms89captcha"]');
        $this->submit('Do not bypass unavailable verification.');
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('#comments [role="alert"]', 'temporarily unavailable');
        self::assertCount(0, $this->pending());
        self::assertSame(0, $this->http->getRequestsCount());
    }

    public function testSavedConfigurationCanBeTestedWhileDisabledWithoutCreatingAComment(): void
    {
        $this->configure(false);
        $this->reply['action'] = 'captcha_test';
        $this->login('admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/plugins/captcha/test');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('[data-cms89-captcha] [data-captcha-widget][data-action="captcha_test"]');
        self::assertSelectorTextContains('.settings-panel', 'works while the plugin is disabled');
        $this->browser->submit($crawler->selectButton('Test saved configuration')->form(), ['captcha_test[captcha]' => 'valid-test-token']);
        self::assertResponseRedirects('/admin/plugins/captcha/test', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('main > .notice[role="status"]', 'CAPTCHA test passed');
        self::assertFalse(self::getContainer()->get(PluginManager::class)->isEnabled('captcha'));
        self::assertCount(0, $this->pending());
        self::assertSame(1, $this->http->getRequestsCount());
        $this->reply = ['success' => false];
        $crawler = $this->browser->getCrawler();
        $this->browser->submit($crawler->selectButton('Test saved configuration')->form(), ['captcha_test[captcha]' => 'rejected-test-token']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('[role="alert"]', 'failed or expired');
    }

    public function testSecretOnlyRotationAndRemovalInvalidateOldSettingsAndTestForms(): void
    {
        $this->configure(false);
        $this->login('admin@example.test');
        $plugins = self::getContainer()->get(PluginManager::class);
        $before = $plugins->get('captcha');
        self::assertSame(0, $before->settings['secretVersion']);
        $oldSettings = $this->browser->request('GET', '/admin/plugins/captcha')->selectButton('Save CAPTCHA settings')->form();
        $oldTest = $this->browser->request('GET', '/admin/plugins/captcha/test')->selectButton('Test saved configuration')->form();

        $replacement = 'rotated-captcha-secret-456789';
        $this->browser->submit($oldSettings, ['settings[secret]' => $replacement]);
        self::assertResponseRedirects('/admin/plugins/captcha', 303);
        $rotated = $plugins->get('captcha');
        self::assertSame($before->version + 1, $rotated->version);
        self::assertSame(1, $rotated->settings['secretVersion']);
        self::assertSame($before->settings['siteKey'], $rotated->settings['siteKey']);
        self::assertSame($before->settings['hostnames'], $rotated->settings['hostnames']);
        self::assertSame($replacement, $this->secret->value);
        self::assertStringNotContainsString($replacement, json_encode($rotated->settings));

        $this->browser->submit($oldSettings, ['settings[secret]' => 'stale-overwrite-secret-987654']);
        self::assertResponseStatusCodeSame(409);
        self::assertSame($replacement, $this->secret->value);
        self::assertSame($rotated->version, $plugins->get('captcha')->version);
        $this->browser->submit($oldTest, ['captcha_test[captcha]' => 'token-for-the-old-secret']);
        self::assertResponseStatusCodeSame(409);
        self::assertSame(0, $this->http->getRequestsCount());

        $freshSettings = $this->browser->request('GET', '/admin/plugins/captcha')->selectButton('Save CAPTCHA settings')->form();
        $testBeforeRemoval = $this->browser->request('GET', '/admin/plugins/captcha/test')->selectButton('Test saved configuration')->form();
        $this->browser->submit($freshSettings, ['settings[removeSecret]' => true]);
        self::assertResponseRedirects('/admin/plugins/captcha', 303);
        $removed = $plugins->get('captcha');
        self::assertSame($rotated->version + 1, $removed->version);
        self::assertSame(2, $removed->settings['secretVersion']);
        self::assertFalse($removed->settings['secretConfigured']);
        self::assertNull($this->secret->value);
        $this->browser->submit($testBeforeRemoval, ['captcha_test[captcha]' => 'token-before-removal']);
        self::assertResponseStatusCodeSame(409);
        self::assertSame(0, $this->http->getRequestsCount());
        self::assertCount(0, $this->pending());
    }

    public function testConfigurationTestRejectsInvalidCsrfAndStaleVersionBeforeProviderCall(): void
    {
        $this->configure(false);
        $this->login('admin@example.test');
        $crawler = $this->browser->request('GET', '/admin/plugins/captcha/test');
        $old = $crawler->selectButton('Test saved configuration')->form();
        $this->browser->request('POST', '/admin/plugins/captcha/test', ['captcha_test' => ['captcha' => 'token', 'version' => '1', '_token' => 'invalid']]);
        self::assertResponseStatusCodeSame(422);
        self::assertSame(0, $this->http->getRequestsCount());
        $plugins = self::getContainer()->get(PluginManager::class);
        $current = $plugins->get('captcha');
        $plugins->configure('captcha', $current->version, [...$current->settings, 'hostnames' => ['example.test', 'other.test']]);
        $this->browser->submit($old, ['captcha_test[captcha]' => 'token']);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('[role="alert"]', 'Settings changed');
        self::assertSame(0, $this->http->getRequestsCount());
    }

    public function testTheContactFormAsksForVerificationWithItsOwnAction(): void
    {
        $this->configure();
        $plugins = self::getContainer()->get(PluginManager::class);
        $plugins->enable('contact-form', $plugins->get('contact-form')->version);
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Contact', 'contact', ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'dynamicBlock', 'attrs' => ['name' => 'contact.form', 'settings' => []]],
        ]]);
        $pages->publish($page->id, $page->version);
        $messages = self::getContainer()->get(SubmissionRepository::class);
        $crawler = $this->browser->request('GET', '/contact');
        self::assertSelectorExists('#contact-form [data-captcha-widget][data-action="contact"]');
        $html = $this->browser->getResponse()->getContent();
        self::assertLessThan(strpos($html, 'contact-form-privacy'), strpos($html, 'data-cms89-captcha'), 'The check sits above the submit button.');
        $message = ['contact[name]' => 'Reader', 'contact[email]' => 'reader@example.test', 'contact[message]' => 'Keep my question.'];
        $this->browser->submit($crawler->selectButton('Send message')->form(), [...$message, 'contact[protection][captcha]' => 'token-solved-on-a-comment-form']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('#contact-form', 'could not be matched to this form');
        self::assertSelectorTextContains('textarea[name="contact[message]"]', 'Keep my question.');
        self::assertSame(0, $messages->count());
        $this->reply['action'] = 'contact';
        $this->browser->submit($this->browser->getCrawler()->selectButton('Send message')->form(), [...$message, 'contact[protection][captcha]' => 'fresh-token']);
        self::assertResponseRedirects('/contact#contact-form', 303);
        self::assertSame(1, $messages->count());
        self::assertSame(2, $this->http->getRequestsCount());
    }

    public function testAccountFormsAskForVerificationWithTheirOwnActionButSignInNeverDoes(): void
    {
        $this->configure();
        self::getContainer()->get(VisitorRegistration::class)->choose(true, 0);
        $accounts = self::getContainer()->get(UserRepository::class);
        $crawler = $this->browser->request('GET', '/register');
        self::assertSelectorExists('[data-captcha-widget][data-action="register"]');
        $account = [
            'registration[username]' => 'new-reader', 'registration[displayName]' => 'New reader', 'registration[email]' => 'new@example.test',
            'registration[plainPassword][first]' => 'new-reader-password-123', 'registration[plainPassword][second]' => 'new-reader-password-123',
        ];
        $this->browser->submit($crawler->selectButton('Create account')->form(), [...$account, 'registration[protection][captcha]' => 'token-solved-on-a-comment-form']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-alert', 'could not be matched to this form');
        self::assertInputValueSame('registration[email]', 'new@example.test');
        self::assertNull($accounts->findByEmail('new@example.test'));
        $this->reply['action'] = 'register';
        $this->browser->submit($this->browser->getCrawler()->selectButton('Create account')->form(), [...$account, 'registration[protection][captcha]' => 'fresh-token']);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Check your email');
        self::assertNotNull($accounts->findByEmail('new@example.test'));

        foreach (['/forgot-password' => 'password_reset', '/verify-email/resend' => 'verification_email'] as $url => $action) {
            $form = $this->browser->request('GET', $url)->filter('form.account-form')->form();
            self::assertSelectorExists('[data-captcha-widget][data-action="'.$action.'"]');
            $this->browser->submit($form, ['account_email[email]' => 'reader@example.test']);
            self::assertResponseStatusCodeSame(422);
            self::assertSelectorTextContains('.form-alert', 'Complete the security verification');
            $this->reply['action'] = $action;
            $this->browser->submit($form, ['account_email[email]' => 'reader@example.test', 'account_email[protection][captcha]' => 'fresh-token']);
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('h1', 'Check your email');
        }
        self::assertSame(4, $this->http->getRequestsCount());

        $this->browser->request('GET', '/login');
        self::assertSelectorNotExists('[data-cms89-captcha]');
        $this->login('reader@example.test');
        self::assertSame(4, $this->http->getRequestsCount(), 'Signing in never calls the provider.');
    }

    public function testTheHiddenFieldIsCheckedBeforeAnyProviderRequest(): void
    {
        $this->configure();
        $form = $this->browser->request('GET', '/forgot-password')->filter('form.account-form')->form();
        $this->browser->submit($form, [
            'account_email[email]' => 'reader@example.test',
            'account_email[protection][reference]' => 'https://spam.example.test',
            'account_email[protection][captcha]' => 'junk-token',
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-alert', 'A hidden anti-spam field was filled in');
        self::assertSame(0, $this->http->getRequestsCount());
    }

    public function testVerificationRequestsAreLimitedPerNetwork(): void
    {
        $this->configure();
        $this->reply = ['success' => false];
        $form = $this->browser->request('GET', '/forgot-password')->filter('form.account-form')->form();
        for ($attempt = 1; $attempt <= 30; ++$attempt) {
            $this->browser->submit($form, ['account_email[email]' => 'reader@example.test', 'account_email[protection][captcha]' => 'junk-'.$attempt]);
            self::assertResponseStatusCodeSame(422);
        }
        self::assertSame(30, $this->http->getRequestsCount());
        $this->browser->submit($form, ['account_email[email]' => 'reader@example.test', 'account_email[protection][captcha]' => 'junk-31']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-alert', 'Too many failed verifications from your network');
        self::assertSame(30, $this->http->getRequestsCount(), 'The 31st attempt never reaches Cloudflare.');
    }

    public function testVisitorsSeeTheWidgetAndItsRefusalsInTheSiteLanguage(): void
    {
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Quartier', 'language' => 'fr']);
        $this->configure();
        $crawler = $this->browser->request('GET', '/forgot-password');
        self::assertSelectorExists('[data-captcha-widget][data-language="fr"][data-action="password_reset"]');
        self::assertSelectorTextContains('.captcha-label', 'Vérification de sécurité');
        $messages = json_decode((string) $crawler->filter('[data-captcha-widget]')->attr('data-messages'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Vérification terminée. Vous pouvez envoyer le formulaire.', $messages['complete']);
        $this->browser->submit($crawler->filter('form.account-form')->form(), ['account_email[email]' => 'reader@example.test']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-alert', 'Terminez la vérification de sécurité avant d’envoyer le formulaire.');
        self::assertSame(0, $this->http->getRequestsCount());
    }
}

final class CaptchaMemorySecret implements CaptchaSecret
{
    public ?string $value = null;

    public function get(): ?string
    {
        return $this->value;
    }

    public function has(): bool
    {
        return null !== $this->value;
    }

    public function set(string $secret): void
    {
        $this->value = $secret;
    }

    public function remove(): void
    {
        $this->value = null;
    }
}
