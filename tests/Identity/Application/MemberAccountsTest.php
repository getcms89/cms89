<?php

declare(strict_types=1);

namespace App\Tests\Identity\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Application\AccountMessages;
use Cms89\Cms\Identity\Application\MemberAccounts;
use Cms89\Cms\Identity\Application\PasswordHasher;
use Cms89\Cms\Identity\Application\PasswordVerifier;
use Cms89\Cms\Identity\Application\RegistrationSettings;
use Cms89\Cms\Identity\Application\UserConflict;
use Cms89\Cms\Identity\Contracts\RegistrationConflict;
use Cms89\Cms\Identity\Domain\AccountToken;
use Cms89\Cms\Identity\Infrastructure\Persistence\DoctrineAccountSettingsRepository;
use Cms89\Cms\Identity\Infrastructure\Persistence\DoctrineAccountTokenRepository;
use Cms89\Cms\Identity\Infrastructure\Persistence\DoctrineUserRepository;
use Cms89\Cms\Identity\Infrastructure\Security\SecurityUser;
use Cms89\Cms\Identity\Infrastructure\Security\UserProvider;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;
use Symfony\Component\Security\Core\Exception\UserNotFoundException;

final class MemberAccountsTest extends KernelTestCase
{
    private string $database;
    private EntityManager $em;
    private DoctrineUserRepository $users;
    private RegistrationSettings $settings;
    private MemberAccounts $accounts;
    private LockFactory $locks;
    private CapturedAccountMessages $messages;

    protected function setUp(): void
    {
        self::bootKernel();
        $database = tempnam(sys_get_temp_dir(), 'cms89-members-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated test database.');
        }
        $this->database = $database;
        $this->em = new EntityManager(TestDatabase::isolatedSqlite($database), self::getContainer()->get(EntityManagerInterface::class)->getConfiguration());
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $this->users = new DoctrineUserRepository($this->em);
        $this->settings = new RegistrationSettings(new DoctrineAccountSettingsRepository($this->em));
        $this->messages = new CapturedAccountMessages();
        $this->accounts = new MemberAccounts($this->users, self::getContainer()->get(PasswordHasher::class), self::getContainer()->get(PasswordVerifier::class), $this->settings, new DoctrineAccountTokenRepository($this->em), $this->messages, $this->locks = new LockFactory(new InMemoryStore()));
    }

    protected function tearDown(): void
    {
        if (isset($this->em)) {
            $this->em->close();
            $this->em->getConnection()->close();
        }
        if (isset($this->database)) {
            unlink($this->database);
        }
        parent::tearDown();
    }

    public function testRegistrationDefaultsToClosedAndSettingsRejectStaleChanges(): void
    {
        self::assertFalse($this->settings->isOpen());
        try {
            $this->accounts->register('reader@example.test', 'Reader', 'reader-password-123');
            self::fail('Closed registration must reject account creation.');
        } catch (UserFacingError) {
            self::assertNull($this->users->findByEmail('reader@example.test'));
        }
        $this->settings->choose(true, 0);
        self::assertTrue($this->settings->isOpen());
        $this->expectException(RegistrationConflict::class);
        $this->settings->choose(false, 0);
    }

    public function testRegistrationCreatesOnlyUnverifiedReadersAndHashesSingleUseVerificationTokens(): void
    {
        $this->register();
        $reader = $this->users->findByEmail('reader@example.test');
        self::assertNotNull($reader);
        self::assertSame('user', $reader->getRole());
        self::assertSame('Reader', $reader->getDisplayName());
        self::assertSame('reader', $reader->getUsername());
        self::assertFalse($reader->isEmailVerified());
        try {
            (new UserProvider($this->users))->loadUserByIdentifier($reader->getEmail());
            self::fail('Unverified accounts must not sign in or comment.');
        } catch (UserNotFoundException) {
        }
        $token = $this->messages->verificationToken;
        [$id, $secret] = explode('.', $token);
        $row = $this->em->getConnection()->fetchAssociative('SELECT * FROM identity_account_tokens WHERE id = ?', [$id]);
        self::assertSame(hash('sha256', $secret), $row['token_hash']);
        self::assertStringNotContainsString($secret, json_encode($row, JSON_THROW_ON_ERROR));
        $this->accounts->verify($token);
        self::assertTrue($reader->isEmailVerified());
        self::assertSame($reader->getId(), (new UserProvider($this->users))->loadUserByIdentifier($reader->getEmail())->getId());
        $this->expectException(UserFacingError::class);
        $this->accounts->verify($token);
    }

    public function testReregisteringCannotReplaceCredentialsAndResendingInvalidatesOlderLink(): void
    {
        $this->register();
        $first = $this->messages->verificationToken;
        $reader = $this->users->findByEmail('reader@example.test');
        $hash = $reader->getPasswordHash();
        $this->accounts->register('reader@example.test', 'Attacker', 'different-password-123');
        self::assertSame($hash, $reader->getPasswordHash());
        self::assertSame('Reader', $reader->getDisplayName());
        self::assertSame('reader', $reader->getUsername());
        $second = $this->messages->resetToken;
        self::assertNotSame($first, $second);
        try {
            $this->accounts->verify($first);
            self::fail('A replaced verification token must fail.');
        } catch (UserFacingError) {
        }
        self::assertFalse($reader->isEmailVerified());
        $this->accounts->resetPassword($second, 'mailbox-owner-password');
        self::assertTrue(self::getContainer()->get(PasswordVerifier::class)->verify($reader->getPasswordHash(), 'mailbox-owner-password'));
        self::assertTrue($reader->isEmailVerified());
        $this->accounts->register('reader@example.test', 'Attacker', 'different-password-123');
        self::assertSame($second, $this->messages->resetToken);
    }

    public function testPendingAccountCanFinishSetupAfterARoleChange(): void
    {
        $this->register();
        $reader = $this->users->findByEmail('reader@example.test');
        $reader->revise($reader->getEmail(), 'editor', true);
        $this->users->save($reader);
        $this->accounts->requestVerification($reader->getEmail());
        $this->accounts->resetPassword($this->messages->resetToken, 'mailbox-confirmed-password');
        self::assertTrue($reader->isEmailVerified());
        self::assertSame('editor', $reader->getRole());
    }

    public function testResetDeliveryCannotRetireVerificationForANewerAccountRevision(): void
    {
        $this->register();
        $user = $this->users->findByEmail('reader@example.test');
        $tokens = new DoctrineAccountTokenRepository($this->em);
        $secret = bin2hex(random_bytes(32));
        $verificationId = bin2hex(random_bytes(16));
        $reset = new AccountToken(bin2hex(random_bytes(16)), hash('sha256', 'reset'), $user, 'reset', new \DateTimeImmutable('+1 hour'));

        $tokens->issue($reset, function () use ($user, $tokens, $verificationId, $secret): bool {
            // An invitation finishes updating the account while the older message is in flight.
            $user->setDisplayName('Invited reader');
            $this->users->save($user);
            $tokens->issue(new AccountToken($verificationId, hash('sha256', $secret), $user, 'verify', new \DateTimeImmutable('+1 hour')));

            return true;
        });

        $this->accounts->verify($verificationId.'.'.$secret);
        self::assertTrue($user->isEmailVerified());
    }

    public function testStaleResetRequestCannotReplaceANewerLink(): void
    {
        $this->register();
        $this->accounts->verify($this->messages->verificationToken);
        $email = 'reader@example.test';
        $stale = $this->users->findByEmail($email);
        $other = new EntityManager($this->em->getConnection(), $this->em->getConfiguration());
        $users = new DoctrineUserRepository($other);
        $current = $users->find($stale->getId());
        $current->setDisplayName('Updated');
        $users->save($current);

        $this->accounts->requestPasswordReset($email);
        self::assertSame('', $this->messages->resetToken);
        $this->accounts->requestPasswordReset($email);
        self::assertNotSame('', $this->messages->resetToken);
    }

    public function testFailedTokenWriteSendsNoResetLink(): void
    {
        $this->register();
        $this->accounts->verify($this->messages->verificationToken);
        $this->em->getEventManager()->addEventListener(['prePersist'], new class {
            public function prePersist(): void
            {
                throw new \RuntimeException('Token storage unavailable');
            }
        });

        try {
            $this->accounts->requestPasswordReset('reader@example.test');
            self::fail('Token persistence should fail.');
        } catch (\RuntimeException $error) {
            self::assertSame('Token storage unavailable', $error->getMessage());
        }
        self::assertSame('', $this->messages->resetToken);
    }

    public function testFailedDeliveryPreservesTheLastUsableLink(): void
    {
        $this->register();
        $first = $this->messages->verificationToken;
        $this->messages->delivered = false;
        $this->accounts->requestVerification('reader@example.test');
        $this->accounts->verify($first);
        $this->messages->delivered = true;
        $this->accounts->requestPasswordReset('reader@example.test');
        $reset = $this->messages->resetToken;
        $this->messages->delivered = false;
        $this->accounts->requestPasswordReset('reader@example.test');
        self::assertNotSame($reset, $this->messages->resetToken);
        self::assertSame([explode('.', $reset)[0]], $this->em->getConnection()->fetchFirstColumn('SELECT id FROM identity_account_tokens'));
        $this->accounts->resetPassword($reset, 'a-recovered-password');
        self::assertTrue($this->users->findByEmail('reader@example.test')->isEmailVerified());
    }

    public function testRegistrationRejectsAUsernameAlreadyUsedByAnotherEmail(): void
    {
        $this->register();
        $token = $this->messages->verificationToken;
        try {
            $this->accounts->register('other@example.test', 'Other reader', 'reader-password-123', username: ' READER ');
            self::fail('A username must belong to only one account.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('username', $error->getMessage());
        }
        self::assertNull($this->users->findByEmail('other@example.test'));
        self::assertSame($token, $this->messages->verificationToken);
    }

    public function testProfileUsernameUpdatesNormalizeAndInvalidateThePreviousSession(): void
    {
        $this->register();
        $this->accounts->verify($this->messages->verificationToken);
        $reader = $this->users->findByEmail('reader@example.test');
        $oldSession = unserialize(serialize(new SecurityUser($reader)));
        $this->accounts->updateProfile($reader->getId(), 'Reader', $reader->getVersion(), null, '', ' NEW-Reader_89 ');
        $this->em->clear();
        $profile = $this->accounts->profile($reader->getId());
        self::assertSame('new-reader_89', $profile->username);
        self::assertSame($profile->id, $this->users->findByUsername('NEW-READER_89')?->getId());
        self::assertFalse($oldSession->isEqualTo(new SecurityUser($this->users->find($profile->id))));
    }

    public function testProfileCannotClaimAnotherAccountsUsername(): void
    {
        $this->register();
        $this->accounts->verify($this->messages->verificationToken);
        $this->accounts->register('other@example.test', 'Other reader', 'reader-password-123', username: 'taken-name');
        $reader = $this->users->findByEmail('reader@example.test');
        try {
            $this->accounts->updateProfile($reader->getId(), 'Changed', $reader->getVersion(), null, '', ' TAKEN-NAME ');
            self::fail('Another account owns this username.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('username', $error->getMessage());
        }
        $this->em->clear();
        $profile = $this->accounts->profile($reader->getId());
        self::assertSame('Reader', $profile->displayName);
        self::assertSame('reader', $profile->username);
    }

    public function testRejectedProfileDoesNotChangeTheUsernameOnALaterUnrelatedSave(): void
    {
        $this->register();
        $this->accounts->verify($this->messages->verificationToken);
        $reader = $this->users->findByEmail('reader@example.test');
        $original = $this->accounts->profile($reader->getId());
        $originalHash = $reader->getPasswordHash();
        try {
            $this->accounts->updateProfile($reader->getId(), "Invalid\x01name", $reader->getVersion(), 'replacement-password-123', 'reader-password-123', 'changed-username');
            self::fail('An invalid name must not leave the username changed.');
        } catch (UserFacingError) {
        }
        $this->accounts->register('unrelated@example.test', 'Another reader', 'reader-password-123', username: 'unrelated-reader');
        $this->em->clear();
        self::assertEquals($original, $this->accounts->profile($reader->getId()));
        self::assertSame($originalHash, $this->users->find($reader->getId())?->getPasswordHash());
    }

    public function testExpiredVerificationLinkCannotActivateAccount(): void
    {
        $this->register();
        $this->em->getConnection()->executeStatement("UPDATE identity_account_tokens SET expires_at = '2000-01-01 00:00:00'");
        try {
            $this->accounts->verify($this->messages->verificationToken);
            self::fail('Expired links must fail.');
        } catch (UserFacingError) {
            self::assertFalse($this->users->findByEmail('reader@example.test')->isEmailVerified());
        }
    }

    public function testResetIsGenericForUnknownOrUnverifiedAccountsAndInvalidatesExistingSessions(): void
    {
        $this->accounts->requestPasswordReset('missing@example.test');
        self::assertSame('', $this->messages->resetToken);
        $this->register();
        $this->accounts->requestPasswordReset('reader@example.test');
        self::assertSame('', $this->messages->resetToken);
        $this->accounts->verify($this->messages->verificationToken);
        $reader = $this->users->findByEmail('reader@example.test');
        // Sessions serialize the account snapshot between HTTP requests.
        $oldSession = unserialize(serialize(new SecurityUser($reader)));
        $this->accounts->requestPasswordReset('reader@example.test');
        $token = $this->messages->resetToken;
        $this->accounts->resetPassword($token, 'changed-password-123');
        self::assertTrue(self::getContainer()->get(PasswordVerifier::class)->verify($reader->getPasswordHash(), 'changed-password-123'));
        self::assertFalse($oldSession->isEqualTo(new SecurityUser($reader)));
        $this->expectException(UserFacingError::class);
        $this->accounts->resetPassword($token, 'changed-again-password-123');
    }

    public function testAccountRevisionInvalidatesOutstandingPasswordReset(): void
    {
        $this->register();
        $this->accounts->verify($this->messages->verificationToken);
        $reader = $this->users->findByEmail('reader@example.test');
        $this->accounts->requestPasswordReset($reader->getEmail());
        $this->accounts->updateProfile($reader->getId(), 'New reader name', $reader->getVersion(), null, '');
        self::assertSame('New reader name', $this->accounts->profile($reader->getId())->displayName);
        $this->expectException(UserFacingError::class);
        $this->accounts->resetPassword($this->messages->resetToken, 'changed-password-123');
    }

    public function testProfilePasswordChangesRequireCurrentPasswordAndRejectStaleVersions(): void
    {
        $this->register();
        $this->accounts->verify($this->messages->verificationToken);
        $reader = $this->users->findByEmail('reader@example.test');
        $version = $reader->getVersion();
        try {
            $this->accounts->updateProfile($reader->getId(), 'Changed', $version, 'changed-password-123', 'wrong');
            self::fail('Password changes must prove the current password.');
        } catch (UserFacingError) {
            self::assertSame('Reader', $reader->getDisplayName());
        }
        $this->accounts->updateProfile($reader->getId(), 'Changed', $version, 'changed-password-123', 'reader-password-123');
        self::assertSame('Changed', $reader->getDisplayName());
        $this->expectException(UserConflict::class);
        $this->accounts->updateProfile($reader->getId(), 'Stale', $version, null, '');
    }

    public function testEmailCodesAreBoundToOneAddressAndOneRequest(): void
    {
        $this->register();
        $this->accounts->verify($this->messages->verificationToken);
        $user = $this->users->findByEmail('reader@example.test');
        $request = fn () => $this->accounts->requestEmailChange($user->getId(), 'new@example.test', $user->getVersion(), 'reader-password-123');
        $lock = $this->locks->createLock('member-email-change-'.$user->getId());
        self::assertTrue($lock->acquire());
        try {
            $request();
            self::fail('Concurrent requests must not send a second pair of codes.');
        } catch (UserConflict) {
            self::assertSame([], $this->messages->codes);
        } finally {
            $lock->release();
        }
        $first = $request();
        $old = $this->messages->codes;
        $second = $request();
        $codes = $this->messages->codes;
        $this->messages->delivered = false;
        try {
            $request();
            self::fail('Delivery to the new address should fail.');
        } catch (UserFacingError) {
            self::assertSame([$second['token']], $this->em->getConnection()->fetchFirstColumn("SELECT id FROM identity_account_tokens WHERE purpose = 'email'"));
        }
        foreach ([[$first, $old, 'new@example.test'], [$second, $codes, 'other@example.test']] as [$change, $pair, $target]) {
            try {
                $this->accounts->confirmEmailChange($user->getId(), $change['token'], $target, $pair['reader@example.test'], $pair['new@example.test']);
                self::fail('A replaced or redirected request must fail.');
            } catch (UserFacingError) {
                self::assertSame('reader@example.test', $user->getEmail());
            }
        }
        $confirm = fn () => $this->accounts->confirmEmailChange($user->getId(), $second['token'], $second['email'], $codes['reader@example.test'], $codes['new@example.test']);
        $confirm();
        self::assertSame('new@example.test', $user->getEmail());
        $this->expectException(UserFacingError::class);
        $confirm();
    }

    private function register(): void
    {
        $this->settings->choose(true, $this->settings->version());
        $this->accounts->register(' READER@example.test ', 'Reader', 'reader-password-123', '/blog/example#comments', ' READER ');
    }
}

final class CapturedAccountMessages implements AccountMessages
{
    public string $verificationToken = '';
    public string $resetToken = '';
    public bool $delivered = true;

    public function verification(string $email, string $name, string $token, ?string $returnPath = null): bool
    {
        $this->verificationToken = $token;

        return $this->delivered;
    }

    /** @var array<string, string> */
    public array $codes = [];

    public function emailChange(string $email, string $code, bool $current): void
    {
        if (!$current && !$this->delivered) {
            throw new UserFacingError('Delivery failed.');
        }
        $this->codes[$email] = $code;
    }

    public function passwordReset(string $email, string $name, string $token, bool $setup = false, ?string $returnPath = null): bool
    {
        $this->resetToken = $token;

        return $this->delivered;
    }
}
