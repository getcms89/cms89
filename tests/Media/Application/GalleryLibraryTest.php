<?php

declare(strict_types=1);

namespace App\Tests\Media\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Media\Application\SiteGalleryLibrary;
use Cms89\Cms\Media\Contracts\GalleryConflict;
use Cms89\Cms\Media\Contracts\MediaUsageProvider;
use Cms89\Cms\Media\Contracts\MediaUse;
use Cms89\Cms\Media\Domain\Asset;
use Cms89\Cms\Media\Domain\Folder;
use Cms89\Cms\Media\Domain\Gallery;
use Cms89\Cms\Media\Infrastructure\Persistence\DoctrineGalleryRepository;
use Cms89\Cms\Media\Infrastructure\Persistence\DoctrineMediaRepository;
use Cms89\Cms\Media\Infrastructure\Usage\GalleryMediaUsageProvider;
use Cms89\Cms\Media\Infrastructure\Usage\TaggedMediaUsageLookup;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;

final class GalleryLibraryTest extends KernelTestCase
{
    private EntityManager $em;
    private string $database;
    private SiteGalleryLibrary $library;
    private LockFactory $locks;
    private GalleryMediaUsageProvider $galleryUses;
    /** @var list<MediaUse> */
    private array $ownerUses = [];
    private array $images;

    protected function setUp(): void
    {
        $this->database = tempnam(sys_get_temp_dir(), 'cms-gallery-test-');
        $config = ORMSetup::createConfig(isDevMode: true);
        $config->setUseSchemaEditorApi(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([
            dirname(__DIR__, 3).'/packages/cms/src/Media/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Media\Domain',
        ]));
        $config->enableNativeLazyObjects(true);
        $this->em = new EntityManager(TestDatabase::isolatedSqlite($this->database), $config);
        (new SchemaTool($this->em))->createSchema([
            $this->em->getClassMetadata(Asset::class), $this->em->getClassMetadata(Folder::class), $this->em->getClassMetadata(Gallery::class),
        ]);
        $owner = $this->createStub(MediaUsageProvider::class);
        $owner->method('all')->willReturnCallback(fn (): array => $this->ownerUses);
        $owner->method('forAssets')->willReturnCallback(fn (array $ids): array => array_values(array_filter($this->ownerUses, static fn (MediaUse $use): bool => in_array($use->assetId, $ids, true))));
        $owner->method('forContent')->willReturnCallback(fn (string $type, string $id): array => array_values(array_filter($this->ownerUses, static fn (MediaUse $use): bool => $use->type === $type && $use->id === $id)));
        $owner->method('isPublished')->willReturn(false);
        $repository = new DoctrineGalleryRepository($this->em);
        $this->galleryUses = new GalleryMediaUsageProvider($repository, [$owner]);
        $this->locks = new LockFactory(new InMemoryStore());
        $this->library = new SiteGalleryLibrary($repository, new DoctrineMediaRepository($this->em, new RetiredVersions($this->em->getConnection())), new TaggedMediaUsageLookup([$owner, $this->galleryUses]), $this->locks);
        $this->images = [];
        foreach ([str_repeat('a', 64), str_repeat('b', 64)] as $hash) {
            $asset = new Asset($hash.'.png', $hash.'.png', 'Fixture.png', 'image/png', 1, 1, 100);
            $this->em->persist($asset);
            $this->images[] = ['src' => '/media/images/'.$asset->getId(), 'alt' => 'An image', 'caption' => ''];
        }
        $this->em->flush();
    }

    protected function tearDown(): void
    {
        $this->em->close();
        $this->em->getConnection()->close();
        foreach ([$this->database, $this->database.'-wal', $this->database.'-shm'] as $file) {
            if (is_file($file)) {
                unlink($file);
            }
        }
        parent::tearDown();
    }

    public function testNamedGalleriesReuseImagesPreserveOrderAndExposeOnlyContentToPublicResolution(): void
    {
        $images = [$this->images[1], [...$this->images[0], 'caption' => '<script>Plain text caption</script>']];
        $gallery = $this->library->create('  Autumn trip  ', $images, 'slideshow', 4, false);
        self::assertSame('Autumn trip', $gallery->name);
        self::assertSame(1, $gallery->version);
        self::assertSame($images, $gallery->images);
        self::assertFalse($gallery->archived);
        self::assertSame(2, $this->em->getRepository(Asset::class)->count([]));
        $this->em->clear();
        $loaded = $this->library->find($gallery->id);
        self::assertSame($images, $loaded?->images);
        $contents = $this->library->resolve($gallery->id);
        self::assertSame($images, $contents?->images);
        self::assertSame('slideshow', $contents?->layout);
        self::assertSame(4, $contents?->columns);
        self::assertFalse($contents?->lightbox);
        self::assertFalse(property_exists($contents, 'usages'));
        self::assertFalse(property_exists($contents, 'name'));

        $updated = $this->library->update($gallery->id, 1, 'Trip highlights', [$images[1]], 'grid', 2, true);
        self::assertSame(2, $updated->version);
        self::assertSame('Trip highlights', $updated->name);
        self::assertSame([$images[1]], $this->library->resolve($gallery->id)?->images);
        self::assertNull($this->library->find(str_repeat('0', 32)));
        self::assertNull($this->library->resolve('../outside'));
    }

    public function testDeletionExcludesBothGalleryWritesAndInvalidatesCachedAssets(): void
    {
        $original = $this->library->create('First', [$this->images[0]]);
        $lock = $this->locks->createLock(SiteGalleryLibrary::MEMBERSHIP_LOCK);
        self::assertTrue($lock->acquire());
        foreach ([
            fn () => $this->library->create('New', $this->images),
            fn () => $this->library->update($original->id, 1, 'Updated', $this->images),
        ] as $save) {
            try {
                $save();
                self::fail('Cannot save a gallery during deletion.');
            } catch (UserFacingError $error) {
                self::assertStringContainsString('deleted', $error->getMessage());
            }
        }
        $this->em->getConnection()->delete('media_assets', ['id' => basename($this->images[1]['src'])]);
        $lock->release();
        self::assertSame('First', $this->library->find($original->id)->name);
        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('already saved');
        $this->library->update($original->id, 1, 'Updated', $this->images);
    }

    public function testOnlyUniqueLibraryImagesAndBoundedTextCanBeSaved(): void
    {
        $invalid = [
            fn () => $this->library->create('  ', $this->images),
            fn () => $this->library->create('Gallery', []),
            fn () => $this->library->create('Gallery', [$this->images[0], $this->images[0]]),
            fn () => $this->library->create('Gallery', array_fill(0, 21, $this->images[0])),
            fn () => $this->library->create('Gallery', [['src' => 'https://example.test/image.png']]),
            fn () => $this->library->create('Gallery', [['src' => '/media/images/'.str_repeat('c', 64).'.png']]),
            fn () => $this->library->create('Gallery', [[...$this->images[0], 'alt' => str_repeat('x', 501)]]),
            fn () => $this->library->create('Gallery', [[...$this->images[0], 'caption' => str_repeat('x', 1001)]]),
            fn () => $this->library->create('Gallery', [[...$this->images[0], 'onclick' => 'alert(1)']]),
            fn () => $this->library->create('Gallery', $this->images, 'unknown'),
            fn () => $this->library->create('Gallery', $this->images, columns: 9),
        ];
        foreach ($invalid as $operation) {
            try {
                $operation();
                self::fail('Invalid gallery data must be rejected.');
            } catch (UserFacingError) {
                self::assertSame(0, $this->library->list()->total);
            }
        }
    }

    public function testArchiveKeepsExistingContentAndRestoreRequiresTheExpectedVersion(): void
    {
        $gallery = $this->library->create('Reusable album', $this->images);
        $archived = $this->library->archive($gallery->id, $gallery->version);
        self::assertSame(2, $archived->version);
        self::assertTrue($archived->archived);
        self::assertSame(0, $this->library->list()->total);
        self::assertSame(1, $this->library->list(status: 'archived')->total);
        self::assertSame(1, $this->library->list(status: 'all')->total);
        self::assertSame($this->images, $this->library->resolve($gallery->id)?->images);
        try {
            $this->library->update($gallery->id, $archived->version, 'Hidden edit', $this->images);
            self::fail('Archived galleries must be restored before editing.');
        } catch (UserFacingError) {
            self::assertSame('Reusable album', $this->library->find($gallery->id)?->name);
        }
        try {
            $this->library->restore($gallery->id, 1);
            self::fail('A stale restore must fail.');
        } catch (GalleryConflict) {
            self::assertTrue($this->library->find($gallery->id)?->archived);
        }
        $restored = $this->library->restore($gallery->id, 2);
        self::assertFalse($restored->archived);
        self::assertSame(3, $restored->version);
        self::assertSame($this->images, $restored->images);
    }

    public function testSearchIsLiteralAndPaginationIsBoundedWithoutRepeatingGalleries(): void
    {
        $special = $this->library->create('Summer_100%', [$this->images[0]]);
        $this->library->create('SummerX100Z', [$this->images[1]]);
        $this->library->create('Winter', $this->images);
        self::assertSame([$special->id], array_column($this->library->list(search: '_')->items, 'id'));
        self::assertSame([$special->id], array_column($this->library->list(search: '%')->items, 'id'));
        self::assertSame(2, $this->library->list(search: 'summer')->total);
        $first = $this->library->list(limit: 2);
        $second = $this->library->list(offset: 2, limit: 2);
        self::assertSame(3, $first->total);
        self::assertCount(2, $first->items);
        self::assertCount(1, $second->items);
        self::assertSame([], array_intersect(array_column($first->items, 'id'), array_column($second->items, 'id')));
        $this->expectException(UserFacingError::class);
        $this->library->list(limit: 101);
    }

    public function testCurrentGalleryMembershipKeepsNewPublishedImagesPublicAndRemovesOldReferences(): void
    {
        $gallery = $this->library->create('A shared gallery', [$this->images[0]]);
        $marker = 'gallery:'.$gallery->id;
        $ownerId = str_repeat('d', 32);
        $this->ownerUses = [new MediaUse($marker, 'page', $ownerId, 'Published owner', true, true)];
        $firstId = basename($this->images[0]['src']);
        $secondId = basename($this->images[1]['src']);
        self::assertTrue($this->galleryUses->isPublished($firstId));
        self::assertFalse($this->galleryUses->isPublished($secondId));
        self::assertSame('Published owner', $this->library->find($gallery->id)?->usages[0]->title);
        self::assertSame([], $this->galleryUses->forAssets([$marker]), 'Marker requests must never recurse through gallery expansion.');

        $updated = $this->library->update($gallery->id, 1, 'A shared gallery', [$this->images[1]]);
        self::assertFalse($this->galleryUses->isPublished($firstId));
        self::assertTrue($this->galleryUses->isPublished($secondId));
        $uses = $this->galleryUses->forAssets([$secondId]);
        self::assertCount(2, $uses);
        self::assertSame(['page', 'gallery'], array_column($uses, 'type'));
        self::assertFalse($uses[1]->draft, 'Library galleries do not have a draft/publication state of their own.');
        self::assertFalse($uses[1]->published);
        self::assertSame([$secondId], array_column($this->galleryUses->forContent('page', $ownerId), 'assetId'));
        self::assertSame([$secondId], array_column($this->galleryUses->forContent('gallery', $gallery->id), 'assetId'));
        $this->library->archive($gallery->id, $updated->version);
        self::assertTrue($this->galleryUses->isPublished($secondId), 'Archiving must preserve existing public embeds.');
    }

    public function testAnApparentlyUnchangedAvailabilityCommandStillRejectsAConcurrentDecision(): void
    {
        $gallery = $this->library->create('Original', $this->images);
        $other = new EntityManager(TestDatabase::isolatedSqlite($this->database), $this->em->getConfiguration());
        try {
            $changed = $other->find(Gallery::class, $gallery->id);
            $changed->setArchived(true);
            $other->flush();
            try {
                $this->library->restore($gallery->id, 1);
                self::fail('A stale no-op in memory must not skip the persisted version check.');
            } catch (GalleryConflict) {
                self::assertTrue($this->library->find($gallery->id)?->archived);
                self::assertSame(2, $this->library->find($gallery->id)?->version);
            }
        } finally {
            $other->close();
            $other->getConnection()->close();
        }
    }

    public function testActualConcurrentWritesRejectStaleEditsInsteadOfOverwritingThem(): void
    {
        $gallery = $this->library->create('Original', $this->images);
        $other = new EntityManager(TestDatabase::isolatedSqlite($this->database), $this->em->getConfiguration());
        try {
            $changed = $other->find(Gallery::class, $gallery->id);
            $changed->replace('Another editor saved', $this->images, 'grid', 3, true);
            $other->flush();
            try {
                $this->library->update($gallery->id, 1, 'A stale edit', $this->images);
                self::fail('An optimistic lock must reject the stale write.');
            } catch (GalleryConflict) {
                self::assertSame('Another editor saved', $this->library->find($gallery->id)?->name);
                self::assertSame(2, $this->library->find($gallery->id)?->version);
            }
        } finally {
            $other->close();
            $other->getConnection()->close();
        }
    }
}
