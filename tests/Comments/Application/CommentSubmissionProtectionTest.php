<?php

declare(strict_types=1);

namespace App\Tests\Comments\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Comments\Application\CommentConflict;
use Cms89\Cms\Comments\Application\CommentSubmissionProtection;
use Cms89\Cms\Comments\Application\CommentSubmissionRejected;
use Cms89\Cms\Comments\Application\CommentView;
use Cms89\Cms\Comments\Application\ManageCommentSettings;
use Cms89\Cms\Comments\Contracts\Event\CommentSubmitted;
use Cms89\Cms\Comments\Domain\Comment;
use Cms89\Cms\Comments\Domain\CommentSettings;
use Cms89\Cms\Comments\Infrastructure\Persistence\DoctrineCommentRepository;
use Cms89\Cms\Comments\Infrastructure\Persistence\DoctrineCommentSettingsRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\EventDispatcher\EventDispatcher;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\FlockStore;

final class CommentSubmissionProtectionTest extends KernelTestCase
{
    private string $directory;
    private EntityManager $em;
    private ManageCommentSettings $settings;
    private DoctrineCommentRepository $comments;
    private CommentSubmissionProtection $protection;
    private ArrayAdapter $cache;
    private LockFactory $locks;
    private Post $post;
    private string $author;
    private int $events = 0;

    protected function setUp(): void
    {
        $this->directory = sys_get_temp_dir().'/cms89-comment-protection-'.bin2hex(random_bytes(8));
        (new Filesystem())->mkdir($this->directory);
        $config = ORMSetup::createConfig(isDevMode: true);
        $config->setUseSchemaEditorApi(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([
            dirname(__DIR__, 3).'/packages/cms/src/Blog/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Blog\Domain',
            dirname(__DIR__, 3).'/packages/cms/src/Comments/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Comments\Domain',
        ]));
        $config->enableNativeLazyObjects(true);
        $this->em = new EntityManager(TestDatabase::isolatedSqlite($this->directory.'/comments.db'), $config);
        (new SchemaTool($this->em))->createSchema(array_map($this->em->getClassMetadata(...), [Comment::class, CommentSettings::class, Post::class]));
        $this->settings = new ManageCommentSettings(new DoctrineCommentSettingsRepository($this->em));
        $dispatcher = new EventDispatcher();
        $dispatcher->addListener(CommentSubmitted::class, function (): void { ++$this->events; });
        $this->comments = new DoctrineCommentRepository($this->em, $dispatcher);
        $this->cache = new ArrayAdapter();
        $this->locks = new LockFactory(new FlockStore($this->directory));
        $this->protection = new CommentSubmissionProtection($this->settings, $this->comments, $this->locks, $this->cache, 'test-comment-secret');
        $this->post = $this->post('first-story');
        $this->author = bin2hex(random_bytes(16));
    }

    protected function tearDown(): void
    {
        $this->em->close();
        $this->em->getConnection()->close();
        (new Filesystem())->remove($this->directory);
        parent::tearDown();
    }

    private function post(string $slug): Post
    {
        $post = new Post(bin2hex(random_bytes(16)), 'A story', $slug, ['type' => 'doc', 'content' => [['type' => 'paragraph']]], 'A published story.');
        $post->publish();
        $this->em->persist($post);
        $this->em->flush();

        return $post;
    }

    private function configure(array $options): void
    {
        $current = $this->settings->get();
        $this->settings->configure($current->requireApproval, $current->version, $options);
    }

    private function save(string $author, Post $post, string $body): CommentView
    {
        $comment = new Comment($post->getId(), $author, 'Reader', $body);
        $this->comments->save($comment);

        return new CommentView($comment->getId(), $post->getId(), $post->getTitle(), $post->getSlug(), $author, 'Reader', $comment->getBody(), 'pending', 1, $comment->getCreatedAt(), $comment->getUpdatedAt());
    }

    private function submit(string $body, ?string $author = null, ?Post $post = null, string $network = '192.0.2.1'): CommentView
    {
        $author ??= $this->author;
        $post ??= $this->post;

        return $this->protection->submit($author, $post->getId(), $body, $network, fn () => $this->save($author, $post, $body));
    }

    private function rejected(callable $operation, string $reason): CommentSubmissionRejected
    {
        try {
            $operation();
            self::fail('This submission must be rejected before its save callback.');
        } catch (CommentSubmissionRejected $error) {
            self::assertSame($reason, $error->reason);
            self::assertGreaterThan(0, $error->retrySeconds);

            return $error;
        }
    }

    public function testSettingsPersistValidateAndRejectStaleChangesWithoutResettingUnchangedVersions(): void
    {
        $defaults = $this->settings->get();
        self::assertSame(0, $defaults->version);
        self::assertTrue($defaults->requireApproval);
        self::assertSame([10, 5, 30, 60, 300, 600], array_values($defaults->protection()));
        $this->configure(['cooldownSeconds' => 0, 'minuteLimit' => 3, 'hourlyLimit' => 6, 'ipMinuteLimit' => 20, 'ipHourlyLimit' => 60, 'duplicateWindowSeconds' => 180]);
        $this->em->clear();
        $loaded = $this->settings->get();
        self::assertSame([0, 3, 6, 20, 60, 180], array_values($loaded->protection()));
        $this->settings->configure($loaded->requireApproval, $loaded->version, $loaded->protection());
        self::assertSame($loaded->version, $this->settings->get()->version);
        try {
            $this->settings->configure(false, 0);
            self::fail('A stale settings form must not overwrite current settings.');
        } catch (CommentConflict) {
            self::assertTrue($this->settings->get()->requireApproval);
        }
        foreach ([['minuteLimit' => 0], ['cooldownSeconds' => -1], ['hourlyLimit' => 2], ['ipMinuteLimit' => 1], ['ipHourlyLimit' => 19], ['duplicateWindowSeconds' => 3601], ['unknown' => 1]] as $invalid) {
            try {
                $this->configure($invalid);
                self::fail('Invalid protection settings must not be persisted.');
            } catch (UserFacingError) {
                self::assertSame($loaded->protection(), $this->settings->get()->protection());
            }
        }
    }

    public function testSavedCooldownAppliesAcrossPostsAndOtherAccountsRemainIndependent(): void
    {
        $first = $this->submit('The first response.');
        self::assertNotNull($first);
        $other = $this->post('second-story');
        $error = $this->rejected(fn () => $this->submit('A different response.', post: $other), 'cooldown');
        self::assertLessThanOrEqual(10, $error->retrySeconds);
        self::assertStringContainsString('too quickly', $error->getMessage());
        self::assertSame(1, $this->events);
        self::assertNotNull($this->submit('The first response.', bin2hex(random_bytes(16))));
        self::assertSame(2, $this->events);
    }

    public function testDuplicatesAreScopedToAuthorAndPostAndExpireWithoutLosingTheOriginal(): void
    {
        $this->configure(['cooldownSeconds' => 0]);
        $first = $this->submit('  The same response.  ');
        self::assertNotNull($first);
        $this->rejected(fn () => $this->submit('The same response.'), 'duplicate');
        self::assertSame(1, $this->events);
        self::assertNotNull($this->submit('The same response.', post: $this->post('different-story')));
        self::assertNotNull($this->submit('The same response.', author: bin2hex(random_bytes(16))));
        $original = $this->em->find(Comment::class, $first->id);
        (new \ReflectionProperty(Comment::class, 'createdAt'))->setValue($original, new \DateTimeImmutable('-601 seconds'));
        $this->em->flush();
        self::assertNotNull($this->submit('The same response.'));
        self::assertSame(4, $this->events);
    }

    public function testMinuteQuotaIsSharedAcrossPostsAndPreventsTheRejectedCallback(): void
    {
        $this->configure(['cooldownSeconds' => 0, 'minuteLimit' => 2, 'hourlyLimit' => 5, 'duplicateWindowSeconds' => 0]);
        $this->submit('One.');
        $this->submit('Two.', post: $this->post('another-story'));
        $error = $this->rejected(fn () => $this->submit('Three.'), 'account');
        self::assertLessThanOrEqual(61, $error->retrySeconds);
        self::assertSame(2, $this->events);
    }

    public function testHourQuotaUsesTheLongestApplicableWaitAndApprovalChangesDoNotResetIt(): void
    {
        $this->configure(['cooldownSeconds' => 0, 'minuteLimit' => 2, 'hourlyLimit' => 2, 'duplicateWindowSeconds' => 0]);
        $this->submit('One.');
        $this->submit('Two.');
        $current = $this->settings->get();
        $this->settings->configure(false, $current->version);
        $error = $this->rejected(fn () => $this->submit('Three.'), 'account');
        self::assertGreaterThan(3500, $error->retrySeconds);
        self::assertStringContainsString('hour', $error->getMessage());
        self::assertSame(2, $this->events);
    }

    public function testNetworkMinuteQuotaLimitsMultipleAccountsWithoutStoringTheNetwork(): void
    {
        $this->configure(['cooldownSeconds' => 0, 'minuteLimit' => 1, 'hourlyLimit' => 2, 'ipMinuteLimit' => 10, 'ipHourlyLimit' => 20, 'duplicateWindowSeconds' => 0]);
        for ($index = 0; $index < 10; ++$index) {
            self::assertNotNull($this->submit('A response '.$index, author: bin2hex(random_bytes(16))));
        }
        $error = $this->rejected(fn () => $this->submit('Network flood.', author: bin2hex(random_bytes(16))), 'network');
        self::assertLessThanOrEqual(61, $error->retrySeconds);
        self::assertSame(10, $this->events);
        self::assertNotNull($this->submit('Another network.', author: bin2hex(random_bytes(16)), network: '2001:db8:1:2::'));
        $stored = serialize($this->cache->getValues());
        self::assertStringNotContainsString('192.0.2.1', $stored);
        self::assertStringNotContainsString('2001:db8', $stored);
    }

    public function testNetworkHourQuotaComplementsTheMinuteQuota(): void
    {
        $this->configure(['cooldownSeconds' => 0, 'minuteLimit' => 1, 'hourlyLimit' => 2, 'ipMinuteLimit' => 10, 'ipHourlyLimit' => 10, 'duplicateWindowSeconds' => 0]);
        for ($index = 0; $index < 10; ++$index) {
            $this->submit('A response '.$index, author: bin2hex(random_bytes(16)));
        }
        $error = $this->rejected(fn () => $this->submit('Network flood.', author: bin2hex(random_bytes(16))), 'network');
        self::assertGreaterThan(3500, $error->retrySeconds);
        self::assertSame(10, $this->events);
    }

    public function testConcurrentSubmissionRejectsBeforeCaptchaAndOnlyOneSubmissionEventIsEmitted(): void
    {
        $this->configure(['cooldownSeconds' => 0]);
        $otherEm = new EntityManager(TestDatabase::isolatedSqlite($this->directory.'/comments.db'), $this->em->getConfiguration());
        try {
            $other = new CommentSubmissionProtection(
                new ManageCommentSettings(new DoctrineCommentSettingsRepository($otherEm)),
                new DoctrineCommentRepository($otherEm),
                new LockFactory(new FlockStore($this->directory)), $this->cache, 'test-comment-secret',
            );
            $first = $this->protection->submit($this->author, $this->post->getId(), 'Only once.', '192.0.2.1', function () use ($other): CommentView {
                $this->rejected(fn () => $other->submit($this->author, $this->post->getId(), 'Only once.', '192.0.2.1', function () { self::fail('A concurrent request must not verify or save.'); }), 'busy');

                return $this->save($this->author, $this->post, 'Only once.');
            });
            self::assertNotNull($first);
            $this->rejected(fn () => $other->submit($this->author, $this->post->getId(), 'Only once.', '192.0.2.1', function () { self::fail('A duplicate must not verify or save.'); }), 'duplicate');
            self::assertSame(1, $this->events);
            self::assertSame(1, $this->comments->counts()['all']);
        } finally {
            $otherEm->close();
            $otherEm->getConnection()->close();
        }
    }
}
