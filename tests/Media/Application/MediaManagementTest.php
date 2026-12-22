<?php

declare(strict_types=1);

namespace App\Tests\Media\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Backups\Domain\RetiredVersion;
use Cms89\Cms\Media\Application\SiteGalleryLibrary;
use Cms89\Cms\Media\Application\SiteMediaLibrary;
use Cms89\Cms\Media\Application\UploadScope;
use Cms89\Cms\Media\Contracts\Event\MediaCreated;
use Cms89\Cms\Media\Contracts\Event\MediaMoved;
use Cms89\Cms\Media\Contracts\ImageVariants;
use Cms89\Cms\Media\Contracts\MediaConflict;
use Cms89\Cms\Media\Contracts\MediaFile;
use Cms89\Cms\Media\Contracts\MediaMissing;
use Cms89\Cms\Media\Contracts\MediaUsageLookup;
use Cms89\Cms\Media\Contracts\MediaUse;
use Cms89\Cms\Media\Domain\Asset;
use Cms89\Cms\Media\Domain\Folder;
use Cms89\Cms\Media\Infrastructure\Persistence\DoctrineMediaRepository;
use Cms89\Cms\Media\Infrastructure\Storage\LocalDocumentStorage;
use Cms89\Cms\Media\Infrastructure\Storage\LocalImageStorage;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\EventDispatcher\EventDispatcher;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;

final class MediaManagementTest extends KernelTestCase
{
    private EntityManager $em;
    private SiteMediaLibrary $library;
    private string $directory;
    private string $image;
    private EventDispatcher $events;
    private LockFactory $locks;
    private UploadScope $uploads;
    /** @var list<MediaUse> */
    private array $uses = [];
    /** @var list<string> */
    private array $forgotten = [];

    protected function setUp(): void
    {
        $this->directory = sys_get_temp_dir().'/cms89-media-management-'.bin2hex(random_bytes(8));
        $filesystem = new Filesystem();
        $filesystem->mkdir($this->directory);
        $this->image = $this->directory.'/fixture.png';
        file_put_contents($this->image, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
        $config = ORMSetup::createConfig(isDevMode: true);
        $config->setUseSchemaEditorApi(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([
            dirname(__DIR__, 3).'/packages/cms/src/Backups/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Backups\Domain',
            dirname(__DIR__, 3).'/packages/cms/src/Media/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Media\Domain',
        ]));
        $config->enableNativeLazyObjects(true);
        $this->em = new EntityManager(TestDatabase::isolatedSqlite($this->directory.'/media.db'), $config);
        (new SchemaTool($this->em))->createSchema([$this->em->getClassMetadata(Asset::class), $this->em->getClassMetadata(Folder::class), $this->em->getClassMetadata(RetiredVersion::class)]);
        $usage = $this->createStub(MediaUsageLookup::class);
        $usage->method('all')->willReturnCallback(fn (): array => $this->uses);
        $usage->method('forAssets')->willReturnCallback(fn (array $ids): array => array_values(array_filter($this->uses, static fn (MediaUse $use): bool => in_array($use->assetId, $ids, true))));
        $usage->method('forContent')->willReturnCallback(fn (string $type, string $id): array => array_values(array_filter($this->uses, static fn (MediaUse $use): bool => $use->type === $type && $use->id === $id)));
        $this->events = new EventDispatcher();
        $forgotten = &$this->forgotten;
        $variants = new class($forgotten) implements ImageVariants {
            /** @param list<string> $forgotten */
            public function __construct(private array &$forgotten)
            {
            }

            public function get(MediaFile $source, int $width): MediaFile
            {
                throw new \LogicException('Not used here.');
            }

            public function forget(string $id): void
            {
                $this->forgotten[] = $id;
            }
        };
        $this->locks = new LockFactory(new InMemoryStore());
        $this->uploads = new UploadScope($this->locks);
        $this->library = new SiteMediaLibrary(new DoctrineMediaRepository($this->em, new RetiredVersions($this->em->getConnection()), $this->events), new LocalImageStorage($filesystem, $this->directory.'/images'), $usage, new LocalDocumentStorage($filesystem, $this->directory.'/files'), $this->locks, $this->uploads, $variants);
    }

    protected function tearDown(): void
    {
        $this->em->close();
        $this->em->getConnection()->close();
        (new Filesystem())->remove($this->directory);
        parent::tearDown();
    }

    public function testLibraryDetailsAreVersionedSearchableAndPreserveOriginalDownloadNames(): void
    {
        $image = $this->library->upload($this->image, 'original_100%.png');
        self::assertSame(1, $image->version);
        $edited = $this->library->update($image->id, $image->version, 'Sunny coast', 'Waves on the shore', 'Summer holiday');
        self::assertSame(2, $edited->version);
        $this->em->clear();
        $loaded = $this->library->find($image->id);
        self::assertSame('Sunny coast', $loaded?->name);
        self::assertSame('original_100%.png', $loaded?->filename);
        self::assertSame('Waves on the shore', $loaded?->alt);
        self::assertSame('Summer holiday', $loaded?->caption);
        self::assertSame('original_100%.png', $this->library->binary($image->id)?->filename);
        foreach (['SUNNY', 'shore', 'holiday', 'original_100%', '_', '%'] as $query) {
            self::assertSame([$image->id], array_column($this->library->list(search: $query)->items, 'id'));
        }
        try {
            $this->library->update($image->id, 1, 'Lost edit');
            self::fail('Stale metadata must not overwrite saved details.');
        } catch (MediaConflict) {
            self::assertSame('Sunny coast', $this->library->find($image->id)?->name);
        }
    }

    public function testArchivingHidesPickersAndKeepsExistingSourcesAvailableUntilRestored(): void
    {
        $image = $this->library->upload($this->image, 'Picture.png');
        $path = $this->library->binary($image->id)?->path;
        $archived = $this->library->archive($image->id, $image->version);
        self::assertTrue($archived->archived);
        self::assertSame(2, $archived->version);
        self::assertSame(0, $this->library->list()->total);
        self::assertSame([$image->id], array_column($this->library->list(status: 'archived')->items, 'id'));
        self::assertSame(1, $this->library->list(status: 'all')->total);
        self::assertSame($path, $this->library->binary($image->id)?->path);
        self::assertNotNull($this->library->find($image->id));
        try {
            $this->library->update($image->id, $archived->version, 'Hidden edit');
            self::fail('Restore before changing archived metadata.');
        } catch (UserFacingError) {
            self::assertSame('Picture.png', $this->library->find($image->id)?->name);
        }
        try {
            $this->library->restore($image->id, $image->version);
            self::fail('Restore must reject stale versions.');
        } catch (MediaConflict) {
            self::assertSame(0, $this->library->list()->total);
        }
        $restored = $this->library->restore($image->id, $archived->version);
        self::assertSame(3, $restored->version);
        self::assertFalse($restored->archived);
        self::assertSame(1, $this->library->list()->total);
    }

    public function testGlobalSortingAppliesBeforePaginationAcrossAllMediaTypes(): void
    {
        $this->fixture('a', 'Zulu.png', 'image/png', 300, '2025-01-01');
        $this->fixture('b', 'alpha.pdf', 'application/pdf', 500, '2025-02-01');
        $video = $this->library->addVideo('https://vimeo.com/76979871', 'Middle video');
        $this->em->clear();
        self::assertSame(['Zulu.png', 'alpha.pdf', 'Middle video'], array_column($this->library->list(sort: 'oldest')->items, 'name'));
        self::assertSame(['Middle video', 'alpha.pdf', 'Zulu.png'], array_column($this->library->list(sort: 'newest')->items, 'name'));
        self::assertSame(['alpha.pdf', 'Middle video', 'Zulu.png'], array_column($this->library->list(sort: 'name')->items, 'name'));
        $second = $this->library->list(offset: 1, limit: 1, sort: 'name');
        self::assertSame(3, $second->total);
        self::assertSame([$video->id], array_column($second->items, 'id'));
        self::assertSame(['alpha.pdf', 'Zulu.png', 'Middle video'], array_column($this->library->list(sort: 'size')->items, 'name'));
    }

    public function testUsageFilteringIncludesUnplacedGalleryMembershipAndLivePublishedOwners(): void
    {
        $gallery = $this->library->upload($this->image, 'Gallery only.png');
        $unused = $this->library->upload($this->image, 'Unused.png');
        file_put_contents($this->image, "%PDF-1.7\ntrailer\n<<>>\n%%EOF\n");
        $draft = $this->library->upload($this->image, 'Draft PDF.pdf');
        $live = $this->library->addVideo('https://vimeo.com/76979871', 'Live');
        $owner = str_repeat('d', 32);
        $this->uses = [
            new MediaUse($gallery->id, 'gallery', str_repeat('a', 32), 'Unplaced gallery', false, false),
            new MediaUse($draft->id, 'page', $owner, 'Draft page', true, false),
            new MediaUse($live->id, 'page', $owner, 'Published page', true, true),
        ];
        self::assertSame([$unused->id], array_column($this->library->list(usage: 'unused')->items, 'id'));
        self::assertSame([$live->id], array_column($this->library->list(usage: 'live')->items, 'id'));
        self::assertSame(0, $this->library->list(contentType: 'gallery', contentId: str_repeat('a', 32), usage: 'unused')->total);
        self::assertSame([$live->id], array_column($this->library->list(contentType: 'page', contentId: $owner, usage: 'live')->items, 'id'));
    }

    public function testBatchChecksEveryVersionAndRollsBackAllWritesOnListenerFailure(): void
    {
        $first = $this->library->upload($this->image, 'One.png');
        $second = $this->library->upload($this->image, 'Two.png');
        $collection = $this->library->createFolder('Shared');
        $items = [['id' => $first->id, 'version' => 1], ['id' => $second->id, 'version' => 1]];
        $this->library->update($second->id, 1, 'Updated');
        try {
            $this->library->batch($items, 'move', $collection->id);
            self::fail('A stale batch must not partially move files.');
        } catch (MediaConflict) {
            self::assertNull($this->library->find($first->id)?->folderId);
        }
        $items[1]['version'] = 2;
        $writes = 0;
        $this->events->addListener(MediaMoved::class, static function () use (&$writes): void {
            if (2 === ++$writes) {
                throw new \RuntimeException('Listener failed');
            }
        });
        try {
            $this->library->batch($items, 'move', $collection->id);
            self::fail('A failed write must roll back the complete batch.');
        } catch (\RuntimeException $error) {
            self::assertSame('Listener failed', $error->getMessage());
            self::assertNull($this->library->find($first->id)?->folderId);
            self::assertNull($this->library->find($second->id)?->folderId);
            self::assertSame(1, $this->library->find($first->id)?->version);
            self::assertSame(2, $this->library->find($second->id)?->version);
        }
        $this->events->removeListener(MediaMoved::class, $this->events->getListeners(MediaMoved::class)[0]);
        $moved = $this->library->batch($items, 'move', $collection->id);
        self::assertSame([$collection->id, $collection->id], array_column($moved, 'folderId'));
        self::assertSame([2, 3], array_column($moved, 'version'));
        $archived = $this->library->batch(array_map(static fn ($item): array => ['id' => $item->id, 'version' => $item->version], $moved), 'archive');
        self::assertSame(0, $this->library->list()->total);
        self::assertSame(0, $this->library->folders()[0]->itemCount);
        self::assertSame(2, $this->library->folders()[0]->archivedItemCount);
        $renamed = $this->library->renameFolder($collection->id, 'Updated collection');
        self::assertSame(0, $renamed->itemCount);
        self::assertSame(2, $renamed->archivedItemCount);
        $this->library->batch(array_map(static fn ($item): array => ['id' => $item->id, 'version' => $item->version], $archived), 'restore');
        self::assertSame(2, $this->library->list()->total);
    }

    public function testAnOldTabCannotDeleteRecreatedVideosOrRetriedUploads(): void
    {
        foreach ([
            fn () => $this->library->addVideo('https://vimeo.com/76979871'),
            fn () => $this->library->upload($this->image, 'Photo.png', uploadKey: str_repeat('b', 32)),
        ] as $create) {
            $first = $create();
            $old = $this->library->update($first->id, $first->version, 'Old name');
            $this->library->delete($old->id, $old->version);
            $this->em->clear();
            $replacement = $create();
            self::assertSame($old->id, $replacement->id);
            self::assertGreaterThan($old->version, $replacement->version);
            $this->em->clear();
            try {
                $this->library->delete($old->id, $old->version);
                self::fail('An old version must never delete its replacement.');
            } catch (MediaConflict) {
                self::assertSame($replacement->version, $this->library->find($old->id)?->version);
            }
        }
    }

    public function testRepeatedUploadInOneTransactionKeepsTheFileLockedUntilCommit(): void
    {
        $other = $this->locks->createLock('cms89.media.'.hash_file('sha256', $this->image));
        $this->uploads->run(fn () => $this->em->getConnection()->transactional(function () use ($other): void {
            $key = str_repeat('b', 32);
            $first = $this->library->upload($this->image, 'First.png', uploadKey: $key);
            $retry = $this->library->upload($this->image, 'Retry.png', uploadKey: $key);
            self::assertSame($first->id, $retry->id);
            self::assertFalse($other->acquire());
        }));

        self::assertTrue($other->acquire());
        $other->release();
        self::assertSame(1, $this->library->list()->total);
    }

    public function testRepeatedUploadKeyRecoversTheSameItemWithoutResettingSavedMetadata(): void
    {
        $key = str_repeat('a', 32);
        $first = $this->library->upload($this->image, 'Original.png', uploadKey: $key);
        $folder = $this->library->createFolder('Saved');
        $moved = $this->library->move($first->id, $folder->id, $first->version);
        $updated = $this->library->update($first->id, $moved->version, 'Edited title', 'Alt', 'Caption');
        $this->em->clear();
        $retry = $this->library->upload($this->image, 'Retry.png', uploadKey: $key);
        self::assertSame($first->id, $retry->id);
        self::assertSame('Edited title', $retry->name);
        self::assertSame('Original.png', $retry->filename);
        self::assertSame($folder->id, $retry->folderId);
        self::assertSame($updated->version, $retry->version);
        self::assertSame(1, $this->library->list()->total);
        file_put_contents($this->image, file_get_contents($this->image).'different');
        try {
            $this->library->upload($this->image, 'Different.png', uploadKey: $key);
            self::fail('A retry key cannot be reused for different bytes.');
        } catch (UserFacingError) {
            self::assertSame(1, $this->library->list()->total);
            self::assertFileDoesNotExist($this->directory.'/images/'.hash_file('sha256', $this->image).'.png');
        }
    }

    public function testFailedUploadsDiscardOnlyNewUnreferencedFiles(): void
    {
        $saved = $this->library->upload($this->image, 'Shared.png');
        $this->events->addListener(MediaCreated::class, static fn () => throw new \RuntimeException('Failed after insert'));
        $pdf = $this->directory.'/fixture.pdf';
        file_put_contents($pdf, "%PDF-1.4\n%%EOF\n");
        foreach ([$this->image, $pdf] as $path) {
            try {
                $this->library->upload($path, basename($path));
                self::fail('The failed insert must propagate.');
            } catch (\RuntimeException $error) {
                self::assertSame('Failed after insert', $error->getMessage());
            }
        }
        self::assertNotNull($this->library->binary($saved->id));
        self::assertFileDoesNotExist($this->directory.'/files/'.hash_file('sha256', $pdf).'.pdf');
        self::assertSame(1, $this->library->list()->total);
    }

    public function testUploadLocksAndCleanupFollowTheOuterTransaction(): void
    {
        $digest = hash_file('sha256', $this->image);
        $path = $this->directory.'/images/'.$digest.'.png';
        $competingUpload = $this->locks->createLock('cms89.media.'.$digest);
        $backup = $this->locks->createLock('cms89.content-backup');
        try {
            $this->uploads->run(fn () => $this->em->getConnection()->transactional(function () use ($competingUpload, $backup, $path): void {
                $saved = $this->library->upload($this->image, 'Shared.png');
                $this->library->update($saved->id, $saved->version, 'Changed');
                self::assertFileExists($path);
                self::assertFalse($competingUpload->acquire());
                self::assertFalse($backup->acquire());
                throw new \RuntimeException('Receipt failed');
            }));
            self::fail('The failed receipt must roll back the file and its record.');
        } catch (\RuntimeException $error) {
            self::assertSame('Receipt failed', $error->getMessage());
        }
        self::assertFileDoesNotExist($path);
        self::assertSame(0, $this->library->list()->total);
        self::assertTrue($competingUpload->acquire());
        self::assertTrue($backup->acquire());
        $competingUpload->release();
        $backup->release();
    }

    public function testSelectingExistingMediaExcludesDeletionUntilCommit(): void
    {
        $asset = $this->library->upload($this->image, 'Cover.png');
        $this->uploads->run(function () use ($asset): void {
            self::assertNotNull($this->library->find($asset->id));
            try {
                $this->library->delete($asset->id, $asset->version);
                self::fail('An in-flight attachment must prevent deletion.');
            } catch (UserFacingError) {
                self::assertNotNull($this->library->binary($asset->id));
            }
        });
        $this->library->delete($asset->id, $asset->version);
        self::assertSame($asset->version, (new RetiredVersions($this->em->getConnection()))->highest('media_assets'));
        self::assertNull($this->library->find($asset->id));
    }

    public function testBackupExcludesFileCreationAndRemoval(): void
    {
        $saved = $this->library->upload($this->image, 'Shared.png');
        $lock = $this->locks->createLock('cms89.content-backup');
        self::assertTrue($lock->acquire());
        foreach ([fn () => $this->library->importLegacy(), fn () => $this->library->upload($this->image, 'Second.png'), fn () => $this->library->delete($saved->id, $saved->version)] as $write) {
            try {
                $write();
                self::fail('Do not mutate files while a backup is running.');
            } catch (UserFacingError $error) {
                self::assertStringContainsString('backup', $error->getMessage());
            }
        }
        $lock->release();
        self::assertNotNull($this->library->binary($saved->id));
        self::assertSame(1, $this->library->list()->total);
    }

    public function testImageCannotBeDeletedDuringGallerySave(): void
    {
        $image = $this->library->upload($this->image, 'Gallery.png');
        $lock = $this->locks->createLock(SiteGalleryLibrary::MEMBERSHIP_LOCK);
        self::assertTrue($lock->acquireRead());
        try {
            $this->library->delete($image->id, $image->version);
            self::fail('A gallery is still validating its images.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('gallery', $error->getMessage());
        }
        self::assertNotNull($this->library->binary($image->id));
        $lock->release();
        $this->library->delete($image->id, $image->version);
        self::assertNull($this->library->find($image->id));
    }

    public function testABusyFileStopsTheWholeBatchBeforeAnythingIsDeleted(): void
    {
        $first = $this->library->upload($this->image, 'First.png');
        file_put_contents($this->image, 'different', FILE_APPEND);
        $second = $this->library->upload($this->image, 'Second.png');
        $lock = $this->locks->createLock('cms89.media.'.hash_file('sha256', $this->image));
        self::assertTrue($lock->acquire());
        try {
            $this->library->batch([['id' => $first->id, 'version' => 1], ['id' => $second->id, 'version' => 1]], 'delete');
            self::fail('A busy blob must abort the deletion.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('being updated', $error->getMessage());
        }
        $lock->release();
        self::assertSame(2, $this->library->list()->total);
        self::assertNotNull($this->library->binary($first->id));
        self::assertNotNull($this->library->binary($second->id));
    }

    public function testStaleDeletionCannotDiscardAConcurrentEdit(): void
    {
        $image = $this->library->upload($this->image, 'Original.png');
        $this->em->getConnection()->update('media_assets', ['version' => 2, 'title' => 'Concurrent edit'], ['id' => $image->id]);
        try {
            $this->library->delete($image->id, 1);
            self::fail('The deletion must verify the persisted version.');
        } catch (MediaConflict) {
            self::assertSame('Concurrent edit', $this->library->find($image->id)?->name);
            self::assertNotNull($this->library->binary($image->id));
        }
    }

    public function testConcurrentWritesRejectEvenAnExplicitNoOpWithoutOverwritingSavedDetails(): void
    {
        $image = $this->library->upload($this->image, 'Original.png');
        // This manager keeps the original version in its identity map.
        self::assertSame(1, $this->library->find($image->id)?->version);
        $other = new EntityManager(TestDatabase::isolatedSqlite($this->directory.'/media.db'), $this->em->getConfiguration());
        try {
            $asset = $other->find(Asset::class, $image->id);
            self::assertNotNull($asset);
            $asset->update('Concurrent edit', 'Saved alt', '');
            (new DoctrineMediaRepository($other, new RetiredVersions($other->getConnection())))->save($asset);
            try {
                $this->library->restore($image->id, 1);
                self::fail('An explicit no-op must still check the database version.');
            } catch (MediaConflict) {
                $this->em->clear();
                $saved = $this->library->find($image->id);
                self::assertSame('Concurrent edit', $saved?->name);
                self::assertSame(2, $saved?->version);
                self::assertFalse($saved?->archived);
            }
        } finally {
            $other->close();
            $other->getConnection()->close();
        }
    }

    public function testDeletingAnUnusedItemRemovesItsRecordSizesAndFileButKeepsFilesStillNeeded(): void
    {
        $first = $this->library->upload($this->image, 'First.png');
        $copy = $this->library->upload($this->image, 'Same bytes.png');
        $file = $this->library->binary($first->id)?->path;
        self::assertIsString($file);
        self::assertSame($file, $this->library->binary($copy->id)?->path, 'Identical uploads share one stored file.');
        try {
            $this->library->delete($first->id, 2);
            self::fail('A stale delete must not remove a changed item.');
        } catch (MediaConflict) {
            self::assertNotNull($this->library->find($first->id));
        }

        $this->library->delete($first->id, 1);
        self::assertNull($this->library->find($first->id));
        self::assertSame([$first->id], $this->forgotten);
        self::assertFileExists($file, 'Another library item still uses this file.');
        self::assertSame($file, $this->library->binary($copy->id)?->path);

        $blob = basename($file);
        $this->uses = [new MediaUse($blob, 'page', str_repeat('d', 32), 'Old page', false, true)];
        $this->library->delete($copy->id, 1);
        self::assertNull($this->library->find($copy->id));
        self::assertFileExists($file, 'Content that links the stored file by name keeps it.');

        $this->uses = [];
        $last = $this->library->upload($this->image, 'Last.png');
        $this->library->delete($last->id, 1);
        self::assertFileDoesNotExist($file);
        self::assertSame(0, $this->library->list(status: 'all')->total);
        try {
            $this->library->delete($last->id, 1);
            self::fail('A deleted item is gone.');
        } catch (MediaMissing) {
            self::assertSame([$first->id, $copy->id, $last->id], $this->forgotten);
        }

        file_put_contents($this->image, "%PDF-1.7\ntrailer\n<<>>\n%%EOF\n");
        $pdf = $this->library->upload($this->image, 'Guide.pdf');
        $document = $this->library->binary($pdf->id)?->path;
        self::assertIsString($document);
        $this->library->delete($pdf->id, 1);
        self::assertFileDoesNotExist($document);
    }

    public function testItemsStillInUseAreNeverDeletedAloneOrAsPartOfABatch(): void
    {
        $used = $this->library->upload($this->image, 'Used.png');
        $unused = $this->library->upload($this->image, 'Unused.png');
        $file = $this->library->binary($used->id)?->path;
        $owner = str_repeat('d', 32);
        $this->uses = [
            new MediaUse($used->id, 'post', $owner, 'Draft post', true, false),
            new MediaUse($used->id, 'post', $owner, 'Draft post', true, false),
        ];
        try {
            $this->library->delete($used->id, 1);
            self::fail('Deleting an item in use would break content.');
        } catch (UserFacingError $error) {
            self::assertSame('This item is still used in 1 place. Remove it from there first, or archive it instead.', $error->getMessage());
            self::assertNotNull($this->library->find($used->id));
        }
        $items = [['id' => $used->id, 'version' => 1], ['id' => $unused->id, 'version' => 1]];
        try {
            $this->library->batch($items, 'delete');
            self::fail('A batch with an item in use must not delete anything.');
        } catch (UserFacingError $error) {
            self::assertStringStartsWith('1 of the selected files is still used, so nothing was deleted.', $error->getMessage());
            self::assertSame(2, $this->library->list()->total);
        }
        try {
            $this->library->batch($items, 'delete', str_repeat('e', 32));
            self::fail('Deleting does not take a collection.');
        } catch (UserFacingError) {
            self::assertSame(2, $this->library->list()->total);
        }
        self::assertSame([], $this->forgotten);
        self::assertFileExists((string) $file);

        $this->uses = [];
        self::assertSame([], $this->library->batch($items, 'delete'));
        self::assertSame(0, $this->library->list(status: 'all')->total);
        self::assertSame([$used->id, $unused->id], $this->forgotten);
        self::assertFileDoesNotExist((string) $file);
    }

    public function testDeletingACollectionKeepsItsItemsInTheLibraryWithoutACollection(): void
    {
        $collection = $this->library->createFolder('Holiday');
        $kept = $this->library->upload($this->image, 'Beach.png', $collection->id);
        $archived = $this->library->archive($this->library->upload($this->image, 'Old beach.png', $collection->id)->id, 1);
        $moves = [];
        $this->events->addListener(MediaMoved::class, static function (MediaMoved $event) use (&$moves): void {
            $moves[] = $event;
        });
        $this->library->deleteFolder($collection->id);
        self::assertSame([], $this->library->folders());
        $this->em->clear();
        self::assertNull($this->library->find($kept->id)?->folderId);
        self::assertNull($this->library->find($archived->id)?->folderId);
        self::assertTrue($this->library->find($archived->id)?->archived);
        self::assertSame(2, $this->library->list(status: 'all')->total);
        self::assertCount(2, $moves);
        try {
            $this->library->deleteFolder($collection->id);
            self::fail('A deleted collection is gone.');
        } catch (UserFacingError) {
            self::assertSame([], $this->forgotten, 'Deleting a collection never deletes files.');
        }
    }

    private function fixture(string $letter, string $name, string $mime, int $bytes, string $created): void
    {
        $extension = 'application/pdf' === $mime ? '.pdf' : '.png';
        $id = str_repeat($letter, 64).$extension;
        $asset = new Asset($id, $id, $name, $mime, '.pdf' === $extension ? 0 : 1, '.pdf' === $extension ? 0 : 1, $bytes, createdAt: new \DateTimeImmutable($created));
        $this->em->persist($asset);
        $this->em->flush();
    }
}
