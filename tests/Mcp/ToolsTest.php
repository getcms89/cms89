<?php

declare(strict_types=1);

namespace App\Tests\Mcp;

use App\Tests\Support\JsonValue;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Contracts\PublishedPages;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Identity\Application\UserView;
use Cms89\Cms\Identity\Infrastructure\Security\UserProvider;
use Cms89\Cms\Mcp\Application\ConnectionContext;
use Cms89\Cms\Mcp\Application\Connections;
use Cms89\Cms\Mcp\Domain\Action;
use Cms89\Cms\Mcp\UI\Resources\EditorResources;
use Cms89\Cms\Mcp\UI\Tools\ContentTools;
use Cms89\Cms\Mcp\UI\Tools\MediaTools;
use Cms89\Cms\Mcp\UI\Tools\PreviewTools;
use Cms89\Cms\Mcp\UI\Tools\ReferenceTools;
use Cms89\Cms\Mcp\UI\Tools\ReviewTools;
use Cms89\Cms\Media\Contracts\GalleryLibrary;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Event\PrePersistEventArgs;
use Doctrine\ORM\Events;
use Mcp\Exception\ToolCallException;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Clock\Clock;
use Symfony\Component\Clock\ClockInterface;
use Symfony\Component\Clock\MockClock;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\LockInterface;
use Symfony\Component\Routing\RouterInterface;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorageInterface;
use Symfony\Component\Security\Core\Authentication\Token\UsernamePasswordToken;

#[Group('database')]
final class ToolsTest extends KernelTestCase
{
    private UserView $editor;
    private ClockInterface $previous;
    private MockClock $clock;

    public function testRevisionComparisonIgnoresObjectOrderButPreservesTypesAndListOrder(): void
    {
        $draft = ['version' => 3, 'reading' => ['seriesId' => null, 'showToc' => true], 'taxonomyIds' => ['a', 'b'], 'showTitle' => true];
        $snapshot = ['reading' => array_reverse($draft['reading']), 'taxonomyIds' => ['b', 'a'], 'showTitle' => 1];
        self::assertSame(['taxonomyIds', 'showTitle'], \Cms89\Cms\Mcp\Application\Drafts::comparison($draft, $snapshot)['changedFields']);
    }

    protected function setUp(): void
    {
        $this->previous = Clock::get();
        $this->clock = new MockClock('2030-01-01 12:00:00 UTC');
        Clock::set($this->clock);
        self::bootKernel();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $this->editor = self::getContainer()->get(ManageUsers::class)->create('editor@mcp.test', 'test-password-123', 'editor', 'Editor', 'mcp-editor');
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        Clock::set($this->previous);
    }

    private static function assertSameJsonObject(array $expected, array $actual, string $message = ''): void
    {
        self::assertSame(JsonValue::canonical($expected), JsonValue::canonical($actual), $message);
    }

    private function doc(string $text): array
    {
        return ['type' => 'doc', 'version' => 1, 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }

    private function connect(array $scopes = ['read', 'draft', 'preview']): array
    {
        $created = self::getContainer()->get(Connections::class)->create($this->editor->id, 'Test assistant', $scopes, 1, 'https://cms.example.test');
        $user = self::getContainer()->get(UserProvider::class)->loadUserByIdentifier($this->editor->email);
        self::getContainer()->get(TokenStorageInterface::class)->setToken(new UsernamePasswordToken($user, 'cms_mcp', $user->getRoles()));
        self::getContainer()->get(ConnectionContext::class)->bind($created['connection']->id);
        // As the stdio server does on start: links point at the site the connection was made on.
        self::getContainer()->get(RouterInterface::class)->getContext()->setHost('cms.example.test')->setScheme('https');

        return $created;
    }

    private function tools(): ContentTools
    {
        return self::getContainer()->get(ContentTools::class);
    }

    public function testDraftToolsReuseValidationVersionsHistoryAndIdempotentReceiptsWithoutChangingLiveContent(): void
    {
        $connection = $this->connect();
        $tools = $this->tools();
        $created = $tools->create('page', 'Original title', $this->doc('Initial body'), 'mcp-original', requestId: 'create-one');
        self::assertSameJsonObject($created, $tools->create('page', 'Original title', $this->doc('Initial body'), 'mcp-original', requestId: 'create-one'));
        self::assertSame(1, $tools->search(type: 'page')['total']);
        $pages = self::getContainer()->get(PageEditor::class);
        $live = $pages->publish($created['id'], $created['version']);
        $before = $tools->get('page', $created['id']);
        $updated = $tools->update('page', $created['id'], $before['version'], ['title' => 'Private new title'], requestId: 'update-one');
        self::assertSameJsonObject($updated, $tools->update('page', $created['id'], $before['version'], ['title' => 'Private new title'], requestId: 'update-one'));
        self::assertSame($before['document'], $tools->get('page', $created['id'])['document']);
        self::assertSame('Original title', self::getContainer()->get(PublishedPages::class)->bySlug('mcp-original')->title);
        try {
            $tools->update('page', $created['id'], $before['version'], ['title' => 'Stale overwrite'], requestId: 'update-two');
            self::fail('Stale edits must fail.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('Content changed', $e->getMessage());
        }
        try {
            $tools->create('page', 'Different title', $this->doc('Other'), 'different-slug', requestId: 'create-one');
            self::fail('A receipt cannot be reused for different data.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('different arguments', $e->getMessage());
        }
        $db = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        self::assertSame($this->editor->id, $db->fetchOne('SELECT actor_id FROM history_revisions WHERE content_id=? AND content_version=?', [$created['id'], $updated['version']]));
        self::assertSame(2, (int) $db->fetchOne('SELECT COUNT(*) FROM mcp_actions'));
        self::assertSame($connection['connection']->id, $db->fetchOne('SELECT connection_id FROM mcp_actions WHERE request_id=?', ['update-one']));
        self::assertStringNotContainsString($connection['token'], json_encode($db->fetchAllAssociative('SELECT * FROM mcp_connections'), JSON_THROW_ON_ERROR));
    }

    public function testFailedUploadReceiptRollsBackMetadataAndNewFile(): void
    {
        $this->connect(['read', 'upload']);
        $media = self::getContainer()->get(MediaTools::class);
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $bytes = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAA8AAAARCAIAAACNaGH2AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAEElEQVQokWNgGAWjYBRAAAADDgABldX1DAAAAABJRU5ErkJggg==').random_bytes(8);
        $path = self::getContainer()->getParameter('kernel.project_dir').'/var/images_test/'.hash('sha256', $bytes).'.png';
        $listener = new class {
            public function prePersist(PrePersistEventArgs $event): void
            {
                if ($event->getObject() instanceof Action) {
                    throw new \RuntimeException('Receipt unavailable');
                }
            }
        };
        $em->getEventManager()->addEventListener([Events::prePersist], $listener);
        try {
            $media->upload('Chart.png', base64_encode($bytes), 'New metadata', requestId: 'fail-receipt');
            self::fail('A failed receipt must roll back the upload.');
        } catch (\RuntimeException $error) {
            self::assertSame('Receipt unavailable', $error->getMessage());
        } finally {
            $em->getEventManager()->removeEventListener([Events::prePersist], $listener);
        }
        self::assertSame(0, (int) $em->getConnection()->fetchOne('SELECT COUNT(*) FROM media_assets'));
        self::assertFileDoesNotExist($path);
    }

    public function testCompleteDraftWithImagesAndTaxonomyIsReadyForReviewInOneVersion(): void
    {
        $this->connect(['read', 'draft', 'upload', 'organize', 'taxonomy']);
        $media = self::getContainer()->get(MediaTools::class);
        $refs = self::getContainer()->get(ReferenceTools::class);
        $review = self::getContainer()->get(ReviewTools::class);
        $folder = $media->collection('Energy');
        self::assertSame($folder['id'], $media->collection(' energy ')['id']);
        $data = 'iVBORw0KGgoAAAANSUhEUgAAAA8AAAARCAIAAACNaGH2AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAEElEQVQokWNgGAWjYBRAAAADDgABldX1DAAAAABJRU5ErkJggg==';
        $image = $media->upload('Chart.png', $data, 'Capacity by year', 'Source table', $folder['id'], 'chart');
        self::assertFalse($image['reused']);
        self::assertSameJsonObject($image, $media->upload('Chart.png', $data, 'Capacity by year', 'Source table', $folder['id'], 'chart'));
        $copy = $media->upload('Alias.png', $data, 'Different use');
        self::assertTrue($copy['reused']);
        self::assertSame('Different use', $copy['block']['attrs']['alt']);
        self::assertSame('Source table', $copy['block']['attrs']['caption']);
        self::assertSame($image['block'], $media->upload('Alias.png', $data)['block']);
        self::assertSame($image['id'], $copy['id']);
        self::assertSame('Capacity by year', $media->get($copy['id'])['block']['attrs']['alt']);
        self::assertSame(1, $media->search(collectionId: $folder['id'])['total']);
        self::assertSame(1, $media->collections()['items'][0]['count']);
        $moved = $media->move($image['id'], $image['version']);
        self::assertNull($moved['collectionId']);
        self::assertSame(1, $media->search(collectionId: 'unfiled')['total']);
        $deletion = self::getContainer()->get(LockFactory::class)->createLock('cms89.media.gallery-membership');
        $listener = new class($deletion) {
            public ?bool $couldDelete = null;

            public function __construct(private LockInterface $lock)
            {
            }

            public function prePersist(PrePersistEventArgs $event): void
            {
                if ($event->getObject() instanceof Action) {
                    $this->couldDelete = $this->lock->acquire();
                }
            }
        };
        $events = self::getContainer()->get(EntityManagerInterface::class)->getEventManager();
        $events->addEventListener([Events::prePersist], $listener);
        try {
            $gallery = $media->createGallery('Charts', [$image['id']], requestId: 'charts');
            self::assertFalse($listener->couldDelete, 'Protect images until the receipt transaction commits.');
        } finally {
            $events->removeEventListener([Events::prePersist], $listener);
        }
        self::assertTrue($deletion->acquire());
        $deletion->release();
        self::assertSameJsonObject($gallery, $media->createGallery('Charts', [$image['id']], requestId: 'charts'));
        $doc = $this->doc('Research findings');
        $doc['content'][] = $image['block'];
        $doc['content'][] = $media->gallery($gallery['id'])['block'];
        foreach (['category', 'tag', 'series'] as $kind) {
            $item = $refs->createTerm($kind, 'Storage');
            self::assertSame($item, $refs->createTerm($kind, '  STORAGE  '));
            $ids[$kind] = $item['id'];
        }
        $metadata = [
            'featuredImage' => $image['featuredImage'], 'excerpt' => 'A summary',
            'reading' => ['seriesId' => $ids['series'], 'showToc' => true],
            'seo' => ['description' => 'A description'], 'taxonomyIds' => [$ids['category'], $ids['tag']],
        ];
        $post = $this->tools()->create('post', 'Storage matters', $doc, metadata: $metadata);
        self::assertSame(1, $post['version']);
        $read = $this->tools()->get('post', $post['id']);
        self::assertSame('draft', $read['status']);
        self::assertSame($image['featuredImage']['src'], $read['featuredImage']['src']);
        self::assertSame($ids['series'], $read['reading']['seriesId']);
        self::assertEqualsCanonicalizing($metadata['taxonomyIds'], $read['taxonomyIds']);
        $check = $review->check('post', $post['id']);
        self::assertSame([], $check['issues']);
        self::assertSame($post['editUrl'], $check['editUrl']);
        $db = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        self::assertStringNotContainsString($data, json_encode($db->fetchAllAssociative('SELECT * FROM mcp_actions'), JSON_THROW_ON_ERROR));
    }

    public function testOldConnectionsCannotUseAdditionalWritesAndImagePermissionRejectsOtherData(): void
    {
        $this->connect();
        $media = self::getContainer()->get(MediaTools::class);
        $refs = self::getContainer()->get(ReferenceTools::class);
        foreach ([
            'upload' => fn () => $media->upload('Chart.png', 'bad'),
            'organize' => fn () => $media->collection('Energy'),
            'taxonomy' => fn () => $refs->createTerm('category', 'Energy'),
        ] as $permission => $call) {
            try {
                $call();
                self::fail('An explicit scope must be required.');
            } catch (ToolCallException $e) {
                self::assertStringContainsString($permission.' access', $e->getMessage());
            }
        }
        $this->connect(['read', 'upload']);
        $truncated = substr('iVBORw0KGgoAAAANSUhEUgAAAA8AAAARCAIAAACNaGH2AAAACXBIWXMAAA7EAAAOxAGVKw4bAAAAEElEQVQokWNgGAWjYBRAAAADDgABldX1DAAAAABJRU5ErkJggg==', 0, 60);
        foreach ([$truncated, 'not base64!', base64_encode('%PDF-1.6'), str_repeat('x', 2666668), str_repeat('x', 2666672)] as $data) {
            try {
                $media->upload('Chart.png', $data);
                self::fail('Only bounded images may be uploaded.');
            } catch (ToolCallException $e) {
                self::assertSame(0, $media->search()['total']);
            }
        }
        self::assertSame(['read', 'upload'], self::getContainer()->get(EditorResources::class)->editorContext()['scopes']);
        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage('draft access');
        $this->tools()->create('page', 'Only a draft', $this->doc('Body'));
    }

    public function testMcpCannotChangeScheduledContentEvenWithDraftAccess(): void
    {
        $this->connect();
        $workflow = self::getContainer()->get(PublicationWorkflow::class);
        $review = self::getContainer()->get(ReviewTools::class);
        foreach (['page', 'post'] as $type) {
            $item = $this->tools()->create($type, 'Scheduled '.$type, $this->doc('Original'));
            $id = $item['id'];
            $edit = [$type, $id, $item['version'], ['title' => 'Approved title'], 'before-'.$type];
            $item = $this->tools()->update(...$edit);
            $state = $workflow->schedule($type, $id, $item['version'], $this->clock->now()->modify('+1 day'));
            self::assertTrue($review->check($type, $id)['scheduled']);
            self::assertSameJsonObject($item, $this->tools()->update(...$edit), 'Replaying a committed edit does not touch the scheduled draft.');
            try {
                $this->tools()->update($type, $id, $item['version'], ['title' => 'Unreviewed change']);
                self::fail('Scheduled draft edits must be blocked.');
            } catch (ToolCallException $error) {
                self::assertStringContainsString('schedule', $error->getMessage());
            }
            self::assertSame($item['title'], $this->tools()->get($type, $id)['title']);
            $workflow->cancel($type, $id, $state['schedule']['revision']);
            self::assertSame('Edited', $this->tools()->update($type, $id, $item['version'], ['title' => 'Edited'])['title']);
        }
    }

    public function testPublicSearchAndHistoryReturnTheRightSnapshotAndCheckLinks(): void
    {
        $this->connect();
        $review = self::getContainer()->get(ReviewTools::class);
        foreach (['page' => PageEditor::class, 'post' => PostEditor::class] as $type => $editor) {
            $item = $this->tools()->create($type, 'Energy '.$type, $this->doc('Windless November'));
            $id = $item['id'];
            self::getContainer()->get($editor)->publish($id, $item['version']);
            $live = $review->published($type, $id);
            self::assertSame([], $live['changedFields']);
            $this->tools()->update($type, $id, $live['draftVersion'], ['title' => 'Private title', 'document' => $this->doc('Secret body')]);
            self::assertSame(0, $review->search('Secret body')['total']);
            $hit = $review->search('Windless', $type)['items'][0];
            self::assertSame($id, $hit['id']);
            $urls[] = $hit['url'];
            $live = $review->published($type, $id);
            self::assertSame('Energy '.$type, $live['title']);
            self::assertEqualsCanonicalizing(['document', 'title'], $live['changedFields']);
            $revisions = $review->revisions($type, $id)['items'];
            self::assertArrayNotHasKey('actorId', $revisions[0]);
            self::assertSame([], $review->revision($type, $id, $revisions[0]['revisionId'])['changedFields']);
            $first = $review->revision($type, $id, $revisions[array_key_last($revisions)]['revisionId']);
            self::assertSame('Energy '.$type, $first['snapshot']['title']);
            self::assertContains('title', $first['changedFields']);
        }
        $doc = $this->doc('Body');
        $doc['content'][] = ['type' => 'file', 'attrs' => ['src' => '/media/files/'.str_repeat('a', 64).'.pdf', 'name' => 'Study.pdf']];
        $doc['content'][] = ['type' => 'image', 'attrs' => ['src' => '/media/images/'.str_repeat('b', 64).'.png', 'alt' => '']];
        $doc['content'][] = ['type' => 'heading', 'attrs' => ['level' => 4], 'content' => [['type' => 'text', 'text' => 'Deep']]];
        foreach ([...$urls, '/missing-link', 'https://example.net/outside'] as $url) {
            $doc['content'][] = ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Link', 'marks' => [['type' => 'link', 'attrs' => ['href' => $url]]]]]];
        }
        $item = $this->tools()->create('post', 'Review', $doc);
        $warnings = implode("\n", $review->check('post', $item['id'])['issues']);
        self::assertStringContainsString('missing PDF file', $warnings);
        self::assertStringContainsString('empty alt text', $warnings);
        self::assertStringContainsString('missing image file', $warnings);
        self::assertStringContainsString('heading level', $warnings);
        self::assertStringContainsString('featured image', $warnings);
        self::assertStringContainsString('/missing-link', $warnings);
        self::assertStringNotContainsString('outside', $warnings);
        foreach ($urls as $url) {
            self::assertStringNotContainsString($url, $warnings);
        }
    }

    public function testTheShortestCallsWorkAndPointToTheEditor(): void
    {
        $this->connect();
        $tools = $this->tools();
        $content = [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Only the blocks']]]];

        $first = $tools->create('page', 'Opening hours & prices', ['content' => $content]);
        self::assertSame('opening-hours-prices', $first['slug']);
        self::assertSame('https://cms.example.test/admin/editor/pages/'.$first['id'], $first['editUrl']);
        $second = $tools->create('page', 'Opening hours & prices', $content);
        self::assertSame('opening-hours-prices-2', $second['slug'], 'A generated slug never collides.');
        $post = $tools->create('post', 'Opening night', ['content' => $content]);
        self::assertSame('https://cms.example.test/admin/editor/posts/'.$post['id'], $post['editUrl']);

        $both = $tools->search('Opening');
        self::assertNull($both['type']);
        self::assertSame(3, $both['total']);
        self::assertEqualsCanonicalizing(['page', 'page', 'post'], array_column($both['items'], 'type'));
        self::assertSame([$post['editUrl']], array_column($tools->search('night')['items'], 'editUrl'));
        self::assertSame('post', $tools->search(type: 'post')['items'][0]['type']);

        $updated = $tools->update('page', $first['id'], $first['version'], ['document' => ['content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Revised']]]]]]);
        self::assertSame($first['editUrl'], $updated['editUrl']);
        self::assertSame(['type' => 'doc', 'version' => 1], array_intersect_key($tools->get('page', $first['id'])['document'], ['type' => 0, 'version' => 0]));
        self::assertSame('doc', $tools->validate(['content' => $content])['document']['type']);
        try {
            $tools->validate(['content' => [['type' => 'paragraph'], ['type' => 'script']]]);
            self::fail('Unknown blocks are rejected.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('"script" inside "doc". Allowed here: paragraph', $e->getMessage());
        }
        try {
            $tools->search(offset: 990, limit: 20);
            self::fail('Combined searches stop at a fixed depth.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('Set type to page or post', $e->getMessage());
        }
    }

    public function testPostPartialUpdatePreservesDisplaySeoAndReadingSettingsAndRejectsPublicationFields(): void
    {
        $this->connect();
        $post = $this->tools()->create('post', 'A post', $this->doc('A post body'), 'mcp-post', requestId: 'create-post');
        $posts = self::getContainer()->get(PostEditor::class);
        $p = $posts->get($post['id']);
        $series = self::getContainer()->get(\Cms89\Cms\Blog\Application\ManageSeries::class)->save(null, 0, 'A preserved series', 'preserved-series', '');
        $p = $posts->save($p->id, $p->version, $p->title, $p->slug, $p->document, false, false, 'An intentional excerpt', seo: ['title' => 'Search title', 'description' => 'Keep this description'], reading: ['seriesId' => $series['id'], 'showToc' => true]);
        $result = $this->tools()->update('post', $p->id, $p->version, ['document' => $this->doc('Edited body')], requestId: 'edit-post');
        $read = $this->tools()->get('post', $p->id);
        self::assertFalse($read['showTitle']);
        self::assertFalse($read['showDate']);
        self::assertSame('An intentional excerpt', $read['excerpt']);
        self::assertTrue($read['reading']['showToc']);
        self::assertSameJsonObject($p->seo, $read['seo']);
        $result = $this->tools()->update('post', $p->id, $result['version'], ['seo' => ['title' => 'A better search title'], 'reading' => ['showToc' => false]], requestId: 'nested-post-edit');
        $nested = $this->tools()->get('post', $p->id);
        self::assertSame('Keep this description', $nested['seo']['description']);
        self::assertSame($series['id'], $nested['reading']['seriesId']);
        self::assertFalse($nested['reading']['showToc']);
        try {
            $this->tools()->update('post', $p->id, $result['version'], ['status' => 'published'], requestId: 'illegal-publication');
            self::fail('Publication must not be writable.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('status', $e->getMessage());
        }
        self::assertSame('draft', $this->tools()->get('post', $p->id)['status']);
    }

    public function testReadOnlyConnectionsCannotWriteOrShareAndRevocationIsCheckedOnEveryCall(): void
    {
        $c = $this->connect(['read']);
        self::assertSame(0, $this->tools()->search(type: 'post')['total']);
        try {
            $this->tools()->create('post', 'Forbidden', $this->doc('No'), 'forbidden', requestId: 'not-allowed');
            self::fail('Read only cannot edit.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('draft access', $e->getMessage());
        }
        self::getContainer()->get(Connections::class)->revoke($this->editor->id, $c['connection']->id);
        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage('revoked');
        $this->tools()->search(type: 'page');
    }

    public function testExpiredAndChangedAccountsCannotContinueUsingALongRunningConnection(): void
    {
        $this->connect();
        $this->clock->sleep(86401);
        try {
            $this->tools()->search(type: 'page');
            self::fail('Expired token must fail.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('expired', $e->getMessage());
        }
        $this->connect();
        $users = self::getContainer()->get(ManageUsers::class);
        $admin = $users->create('admin@mcp.test', 'test-password-123', 'admin');
        $fresh = $users->get($this->editor->id);
        $users->update($fresh->id, $fresh->email, 'user', true, null, $admin->email, $fresh->version);
        $this->expectException(ToolCallException::class);
        $this->tools()->search(type: 'page');
    }

    public function testNewEditorStateIsReadBetweenCallsRatherThanFromAnOrmIdentityMap(): void
    {
        $this->connect();
        $p = $this->tools()->create('page', 'Before', $this->doc('Before'), 'mcp-refresh', requestId: 'create-refresh');
        self::assertSame('Before', $this->tools()->get('page', $p['id'])['title']);
        // Another entity manager represents an independent editor tab.
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $other = new \Doctrine\ORM\EntityManager($em->getConnection(), $em->getConfiguration());
        $page = $other->find(\Cms89\Cms\Content\Domain\Page::class, $p['id']);
        $page->reviseDocument('External editor', 'mcp-refresh', \Cms89\Cms\Content\Domain\Document::fromPlainText('External edit'));
        $other->flush();
        $other->clear();
        self::assertSame('External editor', $this->tools()->get('page', $p['id'])['title']);
    }

    public function testPreviewScopeCreatesAnIdempotentSignedSnapshotAndCanRevokeIt(): void
    {
        $this->connect(['read', 'draft']);
        $p = $this->tools()->create('post', 'Preview post', $this->doc('Saved preview body'), 'mcp-preview', requestId: 'create-preview');
        $previews = self::getContainer()->get(PreviewTools::class);
        try {
            $previews->share('post', $p['id'], $p['version'], requestId: 'missing-scope');
            self::fail('Preview scope is required.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('preview access', $e->getMessage());
        }
        $this->connect();
        $one = $previews->share('post', $p['id'], $p['version'], requestId: 'share-one');
        $two = $previews->share('post', $p['id'], $p['version'], requestId: 'share-one');
        self::assertSameJsonObject($one, $two);
        self::assertStringContainsString('/preview/', $one['preview']['url']);
        self::assertSame($p['version'], $this->tools()->get('post', $p['id'])['version']);
        $replacement = $previews->share('post', $p['id'], $p['version'], previewId: $one['preview']['id'], requestId: 'replace');
        try {
            $previews->revoke('post', $p['id'], $one['preview']['id'], requestId: 'stale-revoke');
            self::fail('The stale preview must not revoke its replacement.');
        } catch (ToolCallException $e) {
            self::assertStringContainsString('preview link changed', $e->getMessage());
        }
        $previews->revoke('post', $p['id'], $replacement['preview']['id'], requestId: 'revoke-one');
        self::assertSame(1, (int) self::getContainer()->get(EntityManagerInterface::class)->getConnection()->fetchOne('SELECT COUNT(*) FROM blog_posts'));
        self::assertSame(0, (int) self::getContainer()->get(EntityManagerInterface::class)->getConnection()->fetchOne('SELECT COUNT(*) FROM publishing_previews'));
    }

    public function testMediaAndGalleryToolsReturnValidReusableBlocksAndPluginContextReflectsEnablement(): void
    {
        $this->connect();
        $path = tempnam(sys_get_temp_dir(), 'mcp-media-');
        $image = imagecreatetruecolor(19, 17);
        imagepng($image, $path);
        imagedestroy($image);
        try {
            $asset = self::getContainer()->get(MediaLibrary::class)->upload($path, 'Example.png');
        } finally {
            unlink($path);
        }
        $media = self::getContainer()->get(MediaTools::class);
        $found = $media->search('Example', 'image');
        self::assertSame($asset->id, $found['items'][0]['id']);
        $node = $media->get($asset->id)['block'];
        $post = $this->tools()->create('post', 'An illustrated draft', $this->doc('Illustration body'), 'illustrated-draft', requestId: 'featured-create');
        $post = $this->tools()->update('post', $post['id'], $post['version'], ['featuredImage' => ['src' => $node['attrs']['src'], 'alt' => 'Original alt']], requestId: 'featured-set');
        $post = $this->tools()->update('post', $post['id'], $post['version'], ['featuredImage' => ['alt' => 'Improved alt']], requestId: 'featured-alt');
        $featured = $this->tools()->get('post', $post['id'])['featuredImage'];
        self::assertSame($node['attrs']['src'], $featured['src']);
        self::assertSame('Improved alt', $featured['alt']);
        $this->tools()->update('post', $post['id'], $post['version'], ['featuredImage' => null], requestId: 'featured-clear');
        self::assertNull($this->tools()->get('post', $post['id'])['featuredImage']);

        self::assertSame($asset->id, basename($node['attrs']['src']));
        $gallery = self::getContainer()->get(GalleryLibrary::class)->create('A shared gallery', [['src' => $node['attrs']['src'], 'alt' => 'A photograph']]);
        $block = $media->gallery($gallery->id)['block'];
        self::assertSame($gallery->id, $block['attrs']['galleryId']);
        $document = ['version' => 1, 'type' => 'doc', 'content' => [$node, $block]];
        self::assertSame('doc', $this->tools()->validate($document)['document']['type']);
        $resources = self::getContainer()->get(EditorResources::class);
        $plugins = self::getContainer()->get(PluginManager::class);
        self::assertNotContains('contact.form', array_column($resources->editorContext()['dynamicBlocks'], 'name'));
        $state = $plugins->get('contact-form');
        $plugins->enable('contact-form', $state->version);
        self::assertContains('contact.form', array_column($resources->editorContext()['dynamicBlocks'], 'name'));
        $state = $plugins->get('contact-form');
        $plugins->disable('contact-form', $state->version);
        self::assertNotContains('contact.form', array_column($resources->editorContext()['dynamicBlocks'], 'name'));
        self::assertStringContainsString('expectedVersion', $resources->guide());
    }
}
