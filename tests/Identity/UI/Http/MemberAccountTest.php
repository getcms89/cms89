<?php

declare(strict_types=1);

namespace App\Tests\Identity\UI\Http;

use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Identity\Contracts\VisitorRegistration;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Mime\Email;

final class MemberAccountTest extends WebTestCase
{
    private KernelBrowser $browser;
    private string $database;
    private ?string $previousUrl;

    protected function setUp(): void
    {
        $database = tempnam(sys_get_temp_dir(), 'cms89-member-http-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated test database.');
        }
        $this->database = $database;
        $this->previousUrl = $_SERVER['DATABASE_URL'] ?? null;
        $_SERVER['DATABASE_URL'] = $_ENV['DATABASE_URL'] = 'sqlite:///'.$database;
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        self::assertSame($database, $em->getConnection()->getParams()['path']);
        (new SchemaTool($em))->createSchema($em->getMetadataFactory()->getAllMetadata());
        self::getContainer()->get(ManageUsers::class)->create('admin@example.test', 'admin-password-123', 'admin', 'Administrator');
        self::getContainer()->get(ManageUsers::class)->create('editor@example.test', 'editor-password-123', 'editor', 'Editor');
        self::getContainer()->get(ManageUsers::class)->create('reader@example.test', 'reader-password-123', 'user', 'Existing reader', 'existing-reader');
    }

    protected function tearDown(): void
    {
        self::ensureKernelShutdown();
        if (isset($this->database)) {
            unlink($this->database);
            if (null === $this->previousUrl) {
                unset($_SERVER['DATABASE_URL'], $_ENV['DATABASE_URL']);
            } else {
                $_SERVER['DATABASE_URL'] = $_ENV['DATABASE_URL'] = $this->previousUrl;
            }
        }
        parent::tearDown();
    }

    public function testRegistrationIsClosedUntilAnAdministratorOpensItInSiteSettings(): void
    {
        $this->browser->request('GET', '/register');
        self::assertResponseStatusCodeSame(403);
        self::assertSelectorNotExists('header a[href="/register"]');
        $this->signIn('editor');
        $this->browser->request('GET', '/admin/site/settings');
        self::assertResponseStatusCodeSame(403);
        $this->browser->restart();
        $this->signIn('admin');
        $dsn = $_SERVER['MAILER_DSN'];
        try {
            $_SERVER['MAILER_DSN'] = $_ENV['MAILER_DSN'] = 'null://null';
            $this->browser->request('GET', '/admin/site/settings');
        } finally {
            $_SERVER['MAILER_DSN'] = $_ENV['MAILER_DSN'] = $dsn;
        }
        self::assertSelectorTextContains('body', 'Visitor accounts');
        self::assertSelectorTextContains('body', 'Email delivery is disabled');
        self::assertSelectorNotExists('a[href="/admin/settings/accounts"]');
        $this->browser->submitForm('Save site settings', ['site_identity[registrationOpen]' => true]);
        self::assertResponseRedirects('/admin/site/settings', 303);
        $this->browser->request('GET', '/admin/settings/accounts');
        self::assertResponseStatusCodeSame(404);
        $this->browser->restart();
        $this->browser->request('GET', '/register');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('select[name*="role"]');
        self::assertSelectorExists('header a[href="/login"]');
        self::assertSelectorExists('header a.button[href="/register"]');
    }

    public function testSignInSignUpAndAccountPagesRenderInsideTheActiveTheme(): void
    {
        $this->enableRegistration();
        $themes = self::getContainer()->get(ThemeManager::class);
        $themes->activate('after-hours', $themes->state()->version);
        foreach (['/login', '/register', '/forgot-password', '/verify-email/resend', '/reset-password?token=unknown'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful($url);
            self::assertSelectorExists('body.public-layout[data-theme="after-hours"] .after-main .account-panel form.account-form', $url);
            self::assertSelectorExists('link[href*="account.css"]', $url);
            self::assertSelectorNotExists('link[href*="/cms.css"]', $url);
        }
        $this->signIn('reader');
        foreach (['/account', '/account/security', '/account/comments'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseIsSuccessful($url);
            self::assertSelectorExists('body[data-theme="after-hours"] .after-main .account-page', $url);
            self::assertSelectorNotExists('link[href*="/cms.css"]', $url);
        }
    }

    public function testRepeatRegistrationRequiresTheMailboxOwnerToChooseANewPassword(): void
    {
        $this->enableRegistration();
        foreach (['first-password-123', 'second-password-123'] as $password) {
            $this->browser->request('GET', '/register?_target_path=%2Fblog%2Fstory');
            $this->browser->submitForm('Create account', [
                'registration[username]' => 'new-reader', 'registration[displayName]' => 'New reader',
                'registration[email]' => 'new@example.test',
                'registration[plainPassword][first]' => $password, 'registration[plainPassword][second]' => $password,
            ]);
            self::assertResponseIsSuccessful();
        }
        $messages = self::getMailerMessages();
        $email = end($messages);
        self::assertInstanceOf(Email::class, $email);
        self::assertSame(1, preg_match('~https?://[^\s]+(/reset-password\?[^\s]+)~', $email->getTextBody(), $matches));
        $this->browser->request('GET', $matches[1]);
        $this->browser->submitForm('Reset password', [
            'reset_password[plainPassword][first]' => 'confirmed-password-123',
            'reset_password[plainPassword][second]' => 'confirmed-password-123',
        ]);
        self::assertResponseRedirects('/login?_target_path=/blog/story');
        $this->browser->followRedirect();
        $this->browser->submitForm('Sign in', ['_username' => 'new@example.test', '_password' => 'confirmed-password-123']);
        self::assertResponseRedirects('/blog/story');
    }

    public function testRegistrationVerificationAndSafeReturnToCommentPage(): void
    {
        $this->enableRegistration();
        $this->browser->request('GET', '/register?_target_path=%2Fblog%2Fstory%23comments');
        $this->browser->submitForm('Create account', [
            'registration[username]' => 'new-reader',
            'registration[displayName]' => 'New reader',
            'registration[email]' => 'new@example.test',
            'registration[plainPassword][first]' => 'new-reader-password-123',
            'registration[plainPassword][second]' => 'new-reader-password-123',
        ]);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Check your email');
        self::assertEmailCount(1);
        $email = self::getMailerMessage();
        self::assertInstanceOf(Email::class, $email);
        self::assertEmailAddressContains($email, 'to', 'new@example.test');
        $body = $email->getTextBody();
        self::assertStringNotContainsString('http://localhost/', $body);
        preg_match('~https?://[^\s]+/verify-email\?[^\s]+~', $body, $matches);
        self::assertNotEmpty($matches);
        $verificationPath = parse_url($matches[0], PHP_URL_PATH).'?'.parse_url($matches[0], PHP_URL_QUERY);
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'new@example.test', '_password' => 'new-reader-password-123']);
        self::assertResponseRedirects('/login');
        $this->browser->request('GET', $verificationPath);
        self::assertResponseRedirects('/login?_target_path=/blog/story%23comments');
        $this->browser->followRedirect();
        $this->browser->submitForm('Sign in', ['_username' => 'new@example.test', '_password' => 'new-reader-password-123']);
        self::assertResponseRedirects('/blog/story#comments');
        $this->browser->request('GET', '/account');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'New reader');
        $user = self::getContainer()->get(UserRepository::class)->findByEmail('new@example.test');
        self::assertSame('user', $user->getRole());
        self::assertTrue($user->isEmailVerified());
        $this->browser->request('GET', $verificationPath);
        self::assertResponseStatusCodeSame(422);
    }

    public function testPublicRegistrationRejectsCsrfAndClientSuppliedRole(): void
    {
        $this->enableRegistration();
        $crawler = $this->browser->request('GET', '/register');
        $data = [
            'username' => 'new-reader', 'displayName' => 'New reader', 'email' => 'new@example.test',
            'plainPassword' => ['first' => 'new-reader-password-123', 'second' => 'new-reader-password-123'],
        ];
        $this->browser->request('POST', '/register', ['registration' => $data]);
        self::assertResponseStatusCodeSame(422);
        $data['_token'] = $crawler->filter('input[name="registration[_token]"]')->attr('value');
        $data['role'] = 'admin';
        $this->browser->request('POST', '/register', ['registration' => $data]);
        self::assertResponseStatusCodeSame(422);
        self::assertNull(self::getContainer()->get(UserRepository::class)->findByEmail('new@example.test'));
        self::assertEmailCount(0);
    }

    public function testPasswordResetResponsesDoNotRevealAccountsAndLinkIsSingleUse(): void
    {
        $this->browser->request('GET', '/forgot-password');
        $this->browser->submitForm('Send reset link', ['account_email[email]' => 'missing@example.test']);
        self::assertResponseIsSuccessful();
        $unknownResponse = $this->browser->getResponse()->getContent();
        self::assertEmailCount(0);
        $this->browser->request('GET', '/forgot-password');
        $this->browser->submitForm('Send reset link', ['account_email[email]' => 'reader@example.test']);
        self::assertResponseIsSuccessful();
        self::assertSame($unknownResponse, $this->browser->getResponse()->getContent());
        self::assertEmailCount(1);
        $email = self::getMailerMessage();
        self::assertInstanceOf(Email::class, $email);
        preg_match('~https?://[^\s]+/reset-password\?[^\s]+~', $email->getTextBody(), $matches);
        self::assertNotEmpty($matches);
        $path = parse_url($matches[0], PHP_URL_PATH).'?'.parse_url($matches[0], PHP_URL_QUERY);
        $dsn = $_SERVER['MAILER_DSN'];
        try {
            $_SERVER['MAILER_DSN'] = $_ENV['MAILER_DSN'] = 'null://null';
            $this->browser->request('GET', '/forgot-password');
            $this->browser->submitForm('Send reset link', ['account_email[email]' => 'reader@example.test']);
            self::assertEmailCount(1);
        } finally {
            $_SERVER['MAILER_DSN'] = $_ENV['MAILER_DSN'] = $dsn;
        }

        $this->browser->request('GET', $path);
        $this->browser->submitForm('Reset password', [
            'reset_password[plainPassword][first]' => 'updated-password-123',
            'reset_password[plainPassword][second]' => 'updated-password-123',
        ]);
        self::assertResponseRedirects('/login');
        $this->browser->request('GET', $path);
        $this->browser->submitForm('Reset password', [
            'reset_password[plainPassword][first]' => 'different-password-123',
            'reset_password[plainPassword][second]' => 'different-password-123',
        ]);
        self::assertResponseStatusCodeSame(422);
        $this->signIn('reader', 'updated-password-123');
        self::assertResponseRedirects('/');
    }

    public function testSecurityRequiresCurrentPasswordAndSignsOutAfterSaving(): void
    {
        $this->signIn('reader');
        $this->browser->request('GET', '/account');
        self::assertSelectorTextContains('body', 'reader@example.test');
        self::assertSelectorNotExists('input[type="email"]');
        self::assertSelectorNotExists('input[type="password"]');
        $this->browser->clickLink('Security');
        self::assertSelectorExists('.account-sections a[aria-current="page"][href="/account/security"]');
        self::assertSelectorCount(2, 'input[autocomplete="new-password"]');
        $this->browser->submitForm('Change password', [
            'change_password[currentPassword]' => 'reader-password-123',
            'change_password[plainPassword][first]' => 'updated-password-123',
            'change_password[plainPassword][second]' => 'different-password-123',
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('#password[open]', 'The passwords must match.');
        $this->browser->submitForm('Change password', [
            'change_password[currentPassword]' => 'wrong-password',
            'change_password[plainPassword][first]' => 'updated-password-123', 'change_password[plainPassword][second]' => 'updated-password-123',
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('#password[open]', 'The current password is incorrect');
        $this->browser->submitForm('Change password', [
            'change_password[currentPassword]' => 'reader-password-123',
            'change_password[plainPassword][first]' => 'updated-password-123', 'change_password[plainPassword][second]' => 'updated-password-123',
        ]);
        self::assertResponseRedirects('/login', 303);
        $this->browser->request('GET', '/account');
        self::assertResponseRedirects('http://localhost/login');
        $this->signIn('reader', 'updated-password-123');
        $this->browser->request('GET', '/account');
        self::assertSelectorTextContains('h1', 'Existing reader');
    }

    public function testAccountMenuShowsOnlyAuthorizedLinksAndSignsOutEveryRole(): void
    {
        foreach (['reader', 'editor', 'admin'] as $role) {
            $this->browser->restart();
            $this->signIn($role);
            $this->browser->request('GET', '/');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('.site-account-menu summary', 'My account');
            self::assertSelectorTextContains('.site-account-identity', $role.'@example.test');
            foreach (['/account', '/account/security', '/account/comments'] as $path) {
                self::assertSelectorExists('.site-account-menu a[href="'.$path.'"]');
            }
            self::assertSelectorCount('reader' === $role ? 0 : 1, '.site-account-menu a[href="/admin"]');
            self::assertSelectorExists('.site-account-menu form[method="post"][action="/logout"] input[name="_csrf_token"]');
            $this->browser->submitForm('Sign out');
            self::assertResponseRedirects('/');
            $this->browser->followRedirect();
            self::assertSelectorNotExists('.site-account-menu');
            self::assertStringNotContainsString($role.'@example.test', (string) $this->browser->getResponse()->getContent());
            $this->browser->request('GET', '/account');
            self::assertResponseRedirects('http://localhost/login');
        }
    }

    public function testWorkspaceUsersCanReachTheirOwnAccountFromThePublicHeader(): void
    {
        foreach (['admin', 'editor'] as $role) {
            $this->browser->restart();
            $this->signIn($role);
            $this->browser->request('GET', '/account');
            self::assertSelectorExists('header a[href="/account"]');
            self::assertSelectorExists('header a[href="/admin"]');
            self::assertSelectorNotExists('.account-sections a[href="/account/classifieds"]');
            $this->browser->clickLink('Security');
            self::assertSelectorTextContains('#email summary', $role.'@example.test');
        }
    }

    public function testEmailChangeRequiresPasswordAndBothInboxes(): void
    {
        $this->signIn('reader');
        $this->browser->request('GET', '/account/security');
        $fields = ['change_email[email]' => 'next@example.test', 'change_email[currentPassword]' => 'reader-password-123'];
        $this->browser->submitForm('Send verification codes', ['change_email[currentPassword]' => 'wrong'] + $fields);
        self::assertResponseStatusCodeSame(422);
        self::assertEmailCount(0);
        $this->browser->submitForm('Send verification codes', ['change_email[email]' => 'ADMIN@example.test'] + $fields);
        self::assertResponseStatusCodeSame(422);
        self::assertEmailCount(0);
        $this->browser->submitForm('Send verification codes', $fields);
        self::assertResponseRedirects('/account/security#confirm-email', 303);
        self::assertEmailCount(2);
        $proof = $this->emailProofFromMessages();
        $this->browser->followRedirect();
        self::assertSelectorExists('#confirm-email[open]');
        $this->browser->submitForm('Confirm email change', ['confirm_email[currentCode]' => 'ffffffffff' === $proof['confirm_email[currentCode]'] ? '0000000000' : 'ffffffffff'] + $proof);
        self::assertResponseStatusCodeSame(422);
        self::assertNull(self::getContainer()->get(UserRepository::class)->findByEmail('next@example.test'));
        $this->browser->submitForm('Confirm email change', $proof);
        self::assertResponseRedirects('/login', 303);
        $this->signIn('next', 'reader-password-123');
        $this->browser->request('GET', '/account');
        self::assertSelectorTextContains('h1', 'Existing reader');
        self::assertNull(self::getContainer()->get(UserRepository::class)->findByEmail('reader@example.test'));
    }

    public function testNewEmailCodesHaveTheirOwnConfirmationLimit(): void
    {
        $this->signIn('reader');
        $this->browser->request('GET', '/account/security');
        $fields = ['change_email[email]' => 'next@example.test', 'change_email[currentPassword]' => 'reader-password-123'];
        $this->browser->submitForm('Send verification codes', $fields);
        $first = $this->emailProofFromMessages();
        $this->browser->followRedirect();
        $wrong = ['confirm_email[currentCode]' => 'ffffffffff' === $first['confirm_email[currentCode]'] ? '0000000000' : 'ffffffffff'] + $first;
        for ($i = 0; $i < 3; ++$i) {
            $this->browser->submitForm('Confirm email change', $wrong);
            self::assertResponseStatusCodeSame(422);
        }
        $this->browser->submitForm('Confirm email change', $first);
        self::assertResponseStatusCodeSame(429);
        $this->browser->submitForm('Send verification codes', $fields);
        self::assertResponseRedirects('/account/security#confirm-email', 303);
        $replacement = $this->emailProofFromMessages();
        $this->browser->followRedirect();
        $this->browser->submitForm('Confirm email change', $replacement);
        self::assertResponseRedirects('/login', 303);
    }

    private function emailProofFromMessages(): array
    {
        $codes = [];
        foreach (self::getMailerMessages() as $message) {
            self::assertInstanceOf(Email::class, $message);
            self::assertSame(1, preg_match('/^[a-f0-9]{10}$/m', $message->getTextBody(), $matches));
            $codes[$message->getTo()[0]->getAddress()] = $matches[0];
        }

        return ['confirm_email[currentCode]' => $codes['reader@example.test'], 'confirm_email[newCode]' => $codes['next@example.test']];
    }

    public function testNameOnlyProfileChangeKeepsPasswordAndLogsOut(): void
    {
        $this->signIn('reader');
        $this->browser->request('GET', '/account');
        $this->browser->submitForm('Save profile', [
            'profile[displayName]' => 'Public pen name',
        ]);
        self::assertResponseRedirects('/login', 303);
        $this->signIn('reader');
        $this->browser->request('GET', '/account');
        self::assertSelectorTextContains('h1', 'Public pen name');
    }

    public function testResetRequestsAreLimitedRegardlessOfWhetherAnAccountExists(): void
    {
        for ($attempt = 0; $attempt < 4; ++$attempt) {
            $this->browser->request('GET', '/forgot-password');
            $this->browser->submitForm('Send reset link', ['account_email[email]' => 'missing@example.test']);
            self::assertResponseStatusCodeSame($attempt < 3 ? 200 : 429);
        }
        self::assertEmailCount(0);
    }

    public function testResetRequestsForOneAddressAreLimitedAcrossAnIpv6Slash64(): void
    {
        $network = TestNetwork::prefix();
        for ($attempt = 1; $attempt <= 4; ++$attempt) {
            // A new source address for every request, all in one /64.
            $this->browser->setServerParameter('REMOTE_ADDR', $network.$attempt);
            $this->browser->request('GET', '/forgot-password');
            $this->browser->submitForm('Send reset link', ['account_email[email]' => 'missing@example.test']);
            self::assertResponseStatusCodeSame($attempt <= 3 ? 200 : 429);
        }
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $this->browser->request('GET', '/forgot-password');
        $this->browser->submitForm('Send reset link', ['account_email[email]' => 'missing@example.test']);
        self::assertResponseStatusCodeSame(200);
    }

    public function testCommentHistoryIsPrivatePaginatedAndUsesPublishedPostTitles(): void
    {
        $this->browser->request('GET', '/account/comments');
        self::assertResponseRedirects('http://localhost/login');
        $posts = self::getContainer()->get(PostEditor::class);
        $document = ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Story body.']]]]];
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Published title', 'history-story', $document);
        $post = $posts->publish($post->id, $post->version);
        $reader = self::getContainer()->get(UserRepository::class)->findByEmail('reader@example.test');
        $editor = self::getContainer()->get(UserRepository::class)->findByEmail('editor@example.test');
        $submit = self::getContainer()->get(SubmitComment::class);
        for ($i = 0; $i < 21; ++$i) {
            $submit($post->id, $reader->getId(), 'Reader', 'My own comment '.$i);
        }
        $submit($post->id, $editor->getId(), 'Other person', 'Someone else private comment');
        $posts->save($post->id, $post->version, 'Secret working title', 'history-story', $document);
        $this->signIn('reader');
        $this->browser->request('GET', '/account/comments?author='.$editor->getId());
        self::assertResponseIsSuccessful();
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('private'));
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertSelectorCount(20, '.account-comment');
        self::assertSelectorTextContains('body', 'Awaiting moderation');
        self::assertSelectorTextContains('body', 'Published title');
        self::assertSelectorTextNotContains('body', 'Secret working title');
        self::assertSelectorTextNotContains('body', 'Someone else private comment');
        self::assertSelectorExists('a[href="/account/comments?page=2"]');
        $this->browser->request('GET', '/account/comments?page=2');
        self::assertSelectorCount(1, '.account-comment');
        $this->browser->request('GET', '/account/comments?page=3');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/account/comments?page=0');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/blog/history-story');
        self::assertSelectorExists('input[name="comment[authorName]"][value="existing-reader"][disabled]');
    }

    public function testAccountPagesSpeakTheSiteLanguageWhileTheWorkspaceKeepsItsOwn(): void
    {
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Quartier', 'language' => 'fr']);
        $this->enableRegistration();

        $this->browser->request('GET', '/register');
        self::assertSelectorTextContains('label[for="registration_username"]', 'Nom d’utilisateur');
        self::assertSelectorTextContains('#registration_username_help', 'Votre nom public unique');
        self::assertSelectorTextContains('label[for="registration_displayName"]', 'Nom affiché');
        self::assertSelectorTextContains('label[for="registration_plainPassword_first"]', 'Mot de passe');
        self::assertSelectorTextContains('label[for="registration_plainPassword_second"]', 'Confirmez le mot de passe');
        // Symfony's validation messages, the form's own and the account rules' all read in French.
        $this->browser->submitForm('Créer mon compte', [
            'registration[username]' => '-reader', 'registration[displayName]' => '', 'registration[email]' => 'new@example.test',
            'registration[plainPassword][first]' => 'new-reader-password-123', 'registration[plainPassword][second]' => 'another-password-123',
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.account-form', 'Commencez votre nom d’utilisateur par une lettre ou un chiffre');
        self::assertSelectorTextContains('.account-form', 'Cette valeur ne doit pas être vide.');
        self::assertSelectorTextContains('.account-form', 'Les mots de passe ne correspondent pas.');
        $this->browser->submitForm('Créer mon compte', [
            'registration[username]' => 'existing-reader', 'registration[displayName]' => 'New reader', 'registration[email]' => 'new@example.test',
            'registration[plainPassword][first]' => 'new-reader-password-123', 'registration[plainPassword][second]' => 'new-reader-password-123',
        ]);
        self::assertSelectorTextContains('.form-alert', 'Ce nom d’utilisateur est déjà pris.');
        $this->browser->request('GET', '/reset-password?token=unknown');
        self::assertSelectorTextContains('label[for="reset_password_plainPassword_first"]', 'Nouveau mot de passe');

        $posts = self::getContainer()->get(PostEditor::class);
        $document = ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Texte.']]]]];
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Un article', 'un-article', $document);
        $post = $posts->publish($post->id, $post->version);
        $reader = self::getContainer()->get(UserRepository::class)->findByEmail('reader@example.test');
        $submit = self::getContainer()->get(SubmitComment::class);
        for ($i = 0; $i < 21; ++$i) {
            $submit($post->id, $reader->getId(), 'Reader', 'Mon commentaire '.$i);
        }
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Se connecter', ['_username' => 'reader@example.test', '_password' => 'reader-password-123']);
        $this->browser->request('GET', '/account/comments');
        self::assertSelectorTextContains('title', 'Mes commentaires · Quartier');
        self::assertSelectorTextContains('.account-heading .eyebrow', 'Votre compte');
        self::assertSelectorTextContains('.account-heading h1', 'Mes commentaires');
        self::assertSelectorTextContains('.account-sections a[href="/account"]', 'Profil');
        self::assertSelectorTextContains('.account-status', 'En attente de modération');
        self::assertSelectorTextContains('.account-comment .help-text', 'Publié en tant que existing-reader');
        self::assertSelectorTextContains('.account-pagination', 'Page 1 sur 2');
        self::assertSelectorTextContains('.account-pagination a', 'Suivant');

        $this->browser->request('GET', '/account');
        $this->browser->clickLink('Sécurité');
        self::assertSelectorTextContains('label[for="change_password_currentPassword"]', 'Mot de passe actuel');
        $this->browser->submitForm('Modifier le mot de passe', [
            'change_password[currentPassword]' => 'wrong-password',
            'change_password[plainPassword][first]' => 'updated-password-123', 'change_password[plainPassword][second]' => 'updated-password-123',
        ]);
        self::assertSelectorTextContains('.form-alert', 'Le mot de passe actuel est incorrect.');
        $this->browser->clickLink('Profil');
        $this->browser->submitForm('Enregistrer le profil', [
        ]);
        self::assertResponseRedirects('/login', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('.notice', 'Votre compte a été mis à jour.');

        // The workspace is not part of the public site: it stays in English.
        $this->browser->submitForm('Se connecter', ['_username' => 'admin@example.test', '_password' => 'admin-password-123']);
        $this->browser->request('GET', '/admin/site/settings');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('label[for="site_identity_registrationOpen"]', 'Let visitors create an account');
    }

    private function signIn(string $account, ?string $password = null): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $account.'@example.test', '_password' => $password ?? $account.'-password-123']);
    }

    private function enableRegistration(): void
    {
        self::getContainer()->get(VisitorRegistration::class)->choose(true, 0);
    }
}
