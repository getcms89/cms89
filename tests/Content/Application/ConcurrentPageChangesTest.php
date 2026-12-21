<?php

declare(strict_types=1);

namespace App\Tests\Content\Application;

use Cms89\Cms\Content\Application\DeletePage;
use Cms89\Cms\Content\Application\Editing\ContentPageEditor;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Contracts\EditConflict;
use Cms89\Cms\Content\Domain\DuplicateSlug;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\Content\Infrastructure\Persistence\DoctrinePageRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;

final class ConcurrentPageChangesTest extends KernelTestCase
{
    private string $database;
    private EntityManager $first;
    private EntityManager $second;
    private DoctrinePageRepository $firstPages;
    private DoctrinePageRepository $secondPages;
    private string $id;

    protected function setUp(): void
    {
        self::bootKernel();
        $database = tempnam(sys_get_temp_dir(), 'cms89-concurrency-');
        if (false === $database) {
            throw new \RuntimeException('Cannot create an isolated test database.');
        }
        $this->database = $database;
        $configuration = self::getContainer()->get(EntityManagerInterface::class)->getConfiguration();
        $parameters = ['driver' => 'pdo_sqlite', 'path' => $this->database];
        $this->first = new EntityManager(DriverManager::getConnection($parameters), $configuration);
        $this->second = new EntityManager(DriverManager::getConnection($parameters), $configuration);
        (new SchemaTool($this->first))->createSchema($this->first->getMetadataFactory()->getAllMetadata());
        $this->firstPages = new DoctrinePageRepository($this->first, new PageMediaReferences($this->first->getConnection()));
        $this->secondPages = new DoctrinePageRepository($this->second, new PageMediaReferences($this->second->getConnection()));
        $page = new Page('Original', 'concurrency', 'Original content');
        $this->firstPages->save($page);
        $this->id = $page->getId();
    }

    protected function tearDown(): void
    {
        foreach (['first', 'second'] as $property) {
            if (isset($this->$property)) {
                $this->$property->close();
                $this->$property->getConnection()->close();
            }
        }
        if (isset($this->database)) {
            unlink($this->database);
        }
        parent::tearDown();
    }

    public function testSaveRechecksAnAddressClaimedSinceTheInitialLookup(): void
    {
        self::assertNull($this->secondPages->findBySlug('claimed'));
        $owner = new Page('First', 'claimed', 'First story');
        $owner->publish();
        $owner->revise('First', 'future-address', 'New draft');
        $this->firstPages->save($owner);

        $this->expectException(DuplicateSlug::class);
        $this->secondPages->save(new Page('Second', 'claimed', 'Second story'));
    }

    public function testSaveLocksThePublishedAddressAsWellAsTheDraftAndReleasesBoth(): void
    {
        $locks = new LockFactory(new InMemoryStore());
        $pages = new DoctrinePageRepository($this->first, new PageMediaReferences($this->first->getConnection()), locks: $locks);
        $page = new Page('Story', 'online', 'Original content');
        $page->publish();
        $page->revise('Story', 'draft', 'Draft content');
        $competing = $locks->createLock('cms89.slug.content_pages.online');
        self::assertTrue($competing->acquire());
        try {
            $pages->save($page);
            self::fail('The published address is being claimed.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('address is being updated', $error->getMessage());
        } finally {
            $competing->release();
        }
        $pages->save($page);
        self::assertSame($page->getId(), $this->secondPages->findPublishedBySlug('online')?->getId());
        self::assertTrue($competing->acquire());
    }

    public function testOverlappingEditorsCannotCommitLostUpdates(): void
    {
        $firstEditor = new ContentPageEditor($this->firstPages, self::getContainer()->get(DocumentFormat::class));
        $secondEditor = new ContentPageEditor($this->secondPages, self::getContainer()->get(DocumentFormat::class));
        $version = $firstEditor->get($this->id)->version;
        self::assertSame($version, $secondEditor->get($this->id)->version);
        // Both units of work have read the same version before either commits.
        $firstEditor->save($this->id, $version, 'First writer', 'concurrency', $this->document('First content', 'a'));

        try {
            $secondEditor->save($this->id, $version, 'Second writer', 'concurrency', $this->document('Second content', 'b'));
            self::fail('The second writer must not overwrite an already committed version.');
        } catch (EditConflict) {
            $this->first->clear();
            self::assertSame('First writer', $this->firstPages->find($this->id)?->getTitle());
            self::assertSame(
                [str_repeat('a', 64).'.png'],
                $this->first->getConnection()->fetchFirstColumn('SELECT asset_id FROM content_media_references WHERE page_id = ?', [$this->id]),
            );
        }
    }

    public function testOverlappingDeleteCannotRemoveACommittedUpdate(): void
    {
        $editor = new ContentPageEditor($this->firstPages, self::getContainer()->get(DocumentFormat::class));
        $version = $editor->get($this->id)->version;
        self::assertSame($version, $this->secondPages->find($this->id)?->getVersion());
        $editor->save($this->id, $version, 'First writer', 'concurrency', $this->document('First content', 'a'));

        try {
            (new DeletePage($this->secondPages))($this->id, $version);
            self::fail('A deletion based on an older read must not remove a committed update.');
        } catch (EditConflict) {
            $this->first->clear();
            self::assertSame('First writer', $this->firstPages->find($this->id)?->getTitle());
            self::assertSame(
                [str_repeat('a', 64).'.png'],
                $this->first->getConnection()->fetchFirstColumn('SELECT asset_id FROM content_media_references WHERE page_id = ?', [$this->id]),
            );
        }

        $this->second->clear();
        $currentVersion = $this->secondPages->find($this->id)?->getVersion();
        self::assertNotNull($currentVersion);
        (new DeletePage($this->secondPages))($this->id, $currentVersion);
        $this->first->clear();
        self::assertNull($this->firstPages->find($this->id));
        self::assertSame(
            [],
            $this->first->getConnection()->fetchFirstColumn('SELECT asset_id FROM content_media_references WHERE page_id = ?', [$this->id]),
        );
    }

    private function document(string $text, string $image): array
    {
        return [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]],
                ['type' => 'image', 'attrs' => ['src' => '/media/images/'.str_repeat($image, 64).'.png']],
            ],
        ];
    }
}
