<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use Cms89\AiModeration\Application\ReviewQueue;
use Cms89\AiModeration\Domain\Assessment;
use Cms89\AiModeration\Infrastructure\Admin\StalledChecksAttention;
use Cms89\AiModeration\Infrastructure\CommentReviewQueue;
use Cms89\AiModeration\Infrastructure\Persistence\DoctrineAssessmentRepository;
use Cms89\Cms\Comments\Contracts\CommentReviewAvailability;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\ContactForm\Domain\Submission;
use Cms89\ContactForm\Infrastructure\DoctrineSubmissionRepository;
use Cms89\ContactForm\Infrastructure\InboxAttention;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Clock\MockClock;

final class PluginAttentionProvidersTest extends KernelTestCase
{
    private EntityManager $em;

    protected function setUp(): void
    {
        $root = dirname(__DIR__, 2);
        $config = ORMSetup::createConfig(isDevMode: true);
        $config->setUseSchemaEditorApi(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([
            $root.'/packages/ai-moderation/config/doctrine' => 'Cms89\\AiModeration\\Domain',
            $root.'/packages/contact-form/config/doctrine' => 'Cms89\\ContactForm\\Domain',
        ]));
        $config->enableNativeLazyObjects(true);
        $this->em = new EntityManager(DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]), $config);
        (new SchemaTool($this->em))->createSchema([
            $this->em->getClassMetadata(Assessment::class),
            $this->em->getClassMetadata(Submission::class),
        ]);
    }

    protected function tearDown(): void
    {
        $this->em->close();
        $this->em->getConnection()->close();
        parent::tearDown();
    }

    public function testAiContributesFlagsAndFailuresToTheSharedCommentQueueEvenWhenDisabled(): void
    {
        $repository = new DoctrineAssessmentRepository($this->em);

        foreach (['flagged', 'flagged', 'failed', 'failed', 'clear', 'dismissed'] as $index => $state) {
            $assessment = $this->assessment($index);
            if ('failed' === $state) {
                $assessment->fail('Provider unavailable.');
            } else {
                $assessment->complete('clear' !== $state, 'clear' === $state ? [] : ['spam'], 'A saved assessment.');
                if ('dismissed' === $state) {
                    $assessment->dismiss();
                }
            }
            $repository->save($assessment);
        }
        $provider = new CommentReviewQueue($repository);
        $expected = array_map(static fn (int $index): string => str_pad(dechex($index), 32, '0', STR_PAD_LEFT), [0, 1, 2, 3]);
        self::assertEqualsCanonicalizing($expected, iterator_to_array($provider->commentIds(), false));

        $flag = $repository->find($expected[0]);
        $flag->dismiss();
        $repository->save($flag);
        self::assertEqualsCanonicalizing(array_slice($expected, 1), iterator_to_array($provider->commentIds(), false));
    }

    public function testAiQueueUsesBoundedAvailabilityBatchesWithoutLoadingAssessmentEntities(): void
    {
        for ($index = 0; $index < 501; ++$index) {
            $assessment = $this->assessment($index);
            $assessment->complete(true, ['spam'], 'A saved flag.');
            $this->em->persist($assessment);
        }
        $this->em->flush();
        $this->em->clear();
        $batchSizes = [];
        $availability = $this->createStub(CommentReviewAvailability::class);
        $availability->method('reviewableIds')->willReturnCallback(static function (array $ids) use (&$batchSizes): array {
            $batchSizes[] = count($ids);

            return [$ids[0]];
        });
        $queue = new ReviewQueue(new DoctrineAssessmentRepository($this->em), $availability);
        $counts = $queue->counts();

        self::assertSame([500, 1], $batchSizes);
        self::assertSame(2, $counts['flagged']);
        self::assertSame(0, $this->em->getUnitOfWork()->size());
    }

    public function testContactAttentionCountsUnreadMessagesAndClearsAfterTheyAreRead(): void
    {
        $repository = new DoctrineSubmissionRepository($this->em);
        $read = new Submission('A reader', 'read@example.test', 'Already handled private message.');
        $read->markRead();
        $unread = new Submission('Another reader', 'private@example.test', 'An unread private message.');
        $repository->save($read);
        $repository->save($unread);
        $provider = new InboxAttention($repository, $this->plugins(false));

        self::assertSame(2, $repository->count());
        self::assertSame(1, $repository->count(unreadOnly: true));
        self::assertSame([$unread->getId()], array_map(static fn (Submission $item): string => $item->getId(), $repository->latest(0, 20, unreadOnly: true)));
        $items = $provider->items();
        self::assertCount(1, $items);
        self::assertSame('contact-form.unread', $items[0]->id);
        self::assertSame(1, $items[0]->count);
        self::assertSame('admin_contact_form_inbox', $items[0]->route);
        self::assertSame(['status' => 'unread'], $items[0]->parameters);
        self::assertSame('admin_contact_form', $items[0]->navigationRoute);
        self::assertStringContainsString('Plugin disabled', $items[0]->description);
        self::assertStringNotContainsString('private@example.test', json_encode($items, JSON_THROW_ON_ERROR));
        self::assertStringNotContainsString('An unread private message.', json_encode($items, JSON_THROW_ON_ERROR));

        $unread->markRead();
        $repository->save($unread);
        self::assertSame([], $provider->items());
    }

    public function testChecksWaitingPastTheGracePeriodAreReportedAsStalled(): void
    {
        $repository = new DoctrineAssessmentRepository($this->em);
        $clock = new MockClock('2030-01-01 12:00:00 UTC');
        $provider = new StalledChecksAttention($repository, $this->plugins(true), $clock);
        $queued = $this->assessment(0);
        $checking = $this->assessment(1);
        $checking->start();
        $recent = $this->assessment(2);
        $finished = $this->assessment(3);
        $finished->complete(false, [], 'Clear.');
        foreach ([$queued, $checking, $recent, $finished] as $assessment) {
            $repository->save($assessment);
        }
        $age = fn (Assessment $assessment, string $updatedAt) => $this->em->getConnection()->update(
            'plugin_ai_comment_reviews', ['updated_at' => $updatedAt], ['comment_id' => $assessment->getCommentId()],
        );
        $age($queued, '2030-01-01 11:00:00');
        $age($checking, '2030-01-01 11:40:00');
        $age($recent, '2030-01-01 11:50:00');
        $age($finished, '2030-01-01 10:00:00');

        $items = $provider->items();
        self::assertCount(1, $items);
        self::assertSame('ai-moderation.stalled', $items[0]->id);
        self::assertSame(2, $items[0]->count, 'Queued and in-progress checks older than 15 minutes; not recent or finished ones.');
        self::assertSame(['filter' => 'queued'], $items[0]->parameters);
        self::assertSame('ai-moderation', $items[0]->pluginId);
        self::assertStringContainsString('messenger:consume ai_moderation', $items[0]->description);

        self::assertSame([], (new StalledChecksAttention($repository, $this->plugins(false), $clock))->items(), 'A disabled plugin leaves its queue alone.');

        $clock->modify('2030-01-01 11:10:00');
        self::assertSame([], $provider->items(), 'Nothing has waited 15 minutes yet.');
    }

    private function assessment(int $index): Assessment
    {
        return new Assessment(
            str_pad(dechex($index), 32, '0', STR_PAD_LEFT), 1, 1,
            'openai', 'gpt-4o-mini', hash('sha256', 'Fixture comment '.$index),
        );
    }

    private function plugins(bool $enabled): PluginManager
    {
        $plugins = $this->createStub(PluginManager::class);
        $plugins->method('isEnabled')->willReturn($enabled);

        return $plugins;
    }
}
