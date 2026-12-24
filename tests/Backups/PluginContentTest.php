<?php

declare(strict_types=1);

namespace App\Tests\Backups;

use App\Tests\Support\TestDatabase;
use Cms89\Classifieds\Application\PhotoStorage;
use Cms89\Classifieds\Domain\Category;
use Cms89\Classifieds\Domain\Listing;
use Cms89\Classifieds\Domain\ListingContent;
use Cms89\Classifieds\Domain\ListingStatus;
use Cms89\Classifieds\Domain\Topic;
use Cms89\Cms\Backups\Application\BackupData;
use Cms89\Cms\Backups\Application\SiteBackups;
use Cms89\Cms\Backups\Contracts\BackupReviewChanged;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Directory\Domain\Category as DirectoryCategory;
use Cms89\Directory\Domain\Entry;
use Cms89\Directory\Domain\EntryData;
use Cms89\Events\Domain\Event;
use Cms89\Events\Domain\EventDetails;
use Cms89\Events\Domain\EventStatus;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Filesystem\Filesystem;

#[Group('database')]
final class PluginContentTest extends KernelTestCase
{
    private EntityManagerInterface $em;
    private array $cleanup = [];

    protected function setUp(): void
    {
        self::bootKernel();
        $this->em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($this->em);
    }

    protected function tearDown(): void
    {
        (new Filesystem())->remove($this->cleanup);
        parent::tearDown();
    }

    public function testArchiveTransfersPublicPluginContentWithoutAccountsOrModerationData(): void
    {
        $now = new \DateTimeImmutable();
        $owner = bin2hex(random_bytes(16));
        $category = new DirectoryCategory('Food');
        $entry = new Entry('market', new EntryData('Market', 'Food', 'Here', 'Open daily.'), $category);
        $entry->administer($owner, true);
        $topic = new Topic('bikes', 'Bikes');
        $content = new ListingContent('Bike', 'Blue', 'Public name');
        $listing = new Listing($owner, Category::General, 'EUR', $now, $content, $topic);
        $key = bin2hex(random_bytes(16));
        $photo = self::getContainer()->get(PhotoStorage::class)->path($key);
        $this->cleanup[] = $photo;
        (new Filesystem())->mkdir(dirname($photo));
        imagewebp(imagecreatetruecolor(8, 8), $photo);
        $listing->revise($content, [$key], $now, $topic);
        $listing->moderate(ListingStatus::Published, $now, 30);
        $topic->revise('Bikes', '', false);
        $expired = new Listing($owner, Category::General, 'EUR', $now, $content);
        $expired->moderate(ListingStatus::Published, $now->modify('-2 months'), 1);
        $details = new EventDetails('Market day', 'Fresh food', 'Square', $now);
        $event = new Event($details, $owner, 'Market', EventStatus::Published);
        foreach ([$category, $entry, $topic, $listing, $expired, $event,
            new Entry('hidden', new EntryData('Hidden', 'Food', 'Here', 'Private'), $category),
            new Listing($owner, Category::General, 'EUR', $now, $content),
            new Event($details, $owner, 'Private', EventStatus::Pending),
        ] as $entity) {
            $this->em->persist($entity);
        }
        $this->em->flush();
        $backups = self::getContainer()->get(SiteBackups::class);
        $this->cleanup[] = $archive = $backups->export();
        $zip = new \ZipArchive();
        self::assertTrue($zip->open($archive));
        foreach (['directory_entries', 'classifieds_listings', 'events'] as $name) {
            $rows = $zip->getFromName('tables/plugin_'.$name.'.ndjson');
            self::assertIsString($rows);
            self::assertSame(1, substr_count($rows, "\n"));
            self::assertStringNotContainsString($owner, $rows);
        }
        self::assertFalse($zip->locateName('tables/plugin_directory_ownership_invitations.ndjson'));
        self::assertFalse($zip->locateName('tables/plugin_contact_submissions.ndjson'));
        self::assertSame(file_get_contents($photo), $zip->getFromName('classifieds/'.$key.'.webp'));
        $zip->close();
        unlink($photo);
        TestDatabase::reset($this->em);
        $review = $backups->review($archive);
        $this->cleanup[] = $backups->restore($archive, $review['fingerprint']);
        $db = $this->em->getConnection();
        self::assertNull($db->fetchOne("SELECT owner_id FROM plugin_directory_entries WHERE slug = 'market'"));
        self::assertNull($db->fetchOne('SELECT organizer_reference FROM plugin_events'));
        self::assertSame('', $db->fetchOne('SELECT owner_id FROM plugin_classifieds_listings'));
        self::assertSame('bikes', $db->fetchOne('SELECT topic_slug FROM plugin_classifieds_listings'));
        self::assertFalse((bool) $db->fetchOne('SELECT active FROM plugin_classifieds_topics'));
        self::assertFileExists($photo);
    }

    public function testReviewRejectsAnUnrelatedCategoryWithTheSameName(): void
    {
        $this->em->persist(new DirectoryCategory('Food'));
        $this->em->flush();
        $backups = self::getContainer()->get(SiteBackups::class);
        $this->cleanup[] = $archive = $backups->export();

        TestDatabase::reset($this->em);
        $this->em->persist(new DirectoryCategory('Food'));
        $this->em->flush();
        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('directory category');
        $backups->review($archive);
    }

    public function testReviewRejectsAConflictingNavigationTargetEvenForAnUnpublishedEntry(): void
    {
        $category = new DirectoryCategory('Food');
        $data = new EntryData('Market', 'Food', 'Here', 'Open daily.');
        $entry = new Entry('market', $data, $category);
        $entry->administer(null, true);
        $this->em->persist($category);
        $this->em->persist($entry);
        $this->em->flush();
        $backups = self::getContainer()->get(SiteBackups::class);
        $this->cleanup[] = $archive = $backups->export();

        $this->em->remove($entry);
        $this->em->flush();
        $this->em->persist(new Entry('market', $data, $category));
        $this->em->flush();
        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('navigation');
        $backups->review($archive);
    }

    public function testStaleReviewAndUntrustedOwnershipAreRejected(): void
    {
        $data = self::getContainer()->get(BackupData::class);
        $event = new Event(new EventDetails('One', 'Details', 'Here', new \DateTimeImmutable()), null, 'Club', EventStatus::Published);
        $this->em->persist($event);
        $this->em->flush();
        $tables = $data->export(static fn (string $table, iterable $rows): array => iterator_to_array($rows, false));
        $before = $data->fingerprint();
        $event->setStatus(EventStatus::Cancelled);
        $this->em->flush();
        try {
            $data->restore($tables, $before);
            self::fail('A plugin change must invalidate the review.');
        } catch (BackupReviewChanged) {
        }
        $data->restore($tables, $data->fingerprint());
        self::assertSame('cancelled', $this->em->getConnection()->fetchOne('SELECT status FROM plugin_events'));
        $tables['plugin_events'][0]['organizer_reference'] = 'another-account';
        $this->expectException(UserFacingError::class);
        $data->validate($tables);
    }
}
