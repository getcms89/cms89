<?php

declare(strict_types=1);

namespace App\Tests\Backups;

use Cms89\Cms\Backups\Application\SiteBackups;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Directory\Domain\Category;
use Cms89\Directory\Domain\Entry;
use Cms89\Directory\Domain\EntryData;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Filesystem\Filesystem;

final class DirectoryMediaRestoreTest extends KernelTestCase
{
    public function testRestoringAnOlderContentArchivePreservesMediaAttachedToDirectoryRecords(): void
    {
        $filesystem = new Filesystem();
        $database = $filesystem->tempnam(sys_get_temp_dir(), 'cms89-directory-restore-');
        $png = $filesystem->tempnam(sys_get_temp_dir(), 'cms89-directory-photo-');
        $environment = [$_SERVER['DATABASE_URL'] ?? null, $_ENV['DATABASE_URL'] ?? null];
        $_SERVER['DATABASE_URL'] = $_ENV['DATABASE_URL'] = 'sqlite:///'.$database;
        $cleanup = [$database, $png];

        try {
            self::bootKernel();
            $services = self::getContainer();
            $em = $services->get(EntityManagerInterface::class);
            (new SchemaTool($em))->createSchema($em->getMetadataFactory()->getAllMetadata());
            $backups = $services->get(SiteBackups::class);
            $backup = $backups->export();
            $cleanup[] = $backup;

            $image = imagecreatetruecolor(21, 17);
            self::assertNotFalse($image);
            imagefill($image, 0, 0, random_int(0, 0xFFFFFF));
            imagesetpixel($image, 10, 8, random_int(0, 0xFFFFFF));
            imagesetpixel($image, 4, 6, random_int(0, 0xFFFFFF));
            imagepng($image, $png);

            $media = $services->get(MediaLibrary::class);
            $folder = $media->createFolder('Directory photos');
            $photo = $media->upload($png, 'local-shop.png', $folder->id);
            $binary = $media->binary($photo->id);
            self::assertNotNull($binary);
            $cleanup[] = $binary->path;

            $category = new Category('Food');
            $em->persist($category);
            $entry = new Entry('local-shop', new EntryData('Local shop', 'Food', '1 Market Street', 'Text.'), $category);
            $entry->addPhoto($photo->id, 'A shop sign');
            $entry->administer(null, true);
            $em->persist($entry);
            $em->flush();

            $plugins = $services->get(PluginManager::class);
            self::assertFalse($plugins->isEnabled('directory'));
            $review = $backups->review($backup, uploaded: false);
            $cleanup[] = $backups->restore($backup, $review['fingerprint'], uploaded: false);

            $restored = $media->find($photo->id);
            self::assertNotNull($restored);
            self::assertNull($restored->folderId);
            self::assertGreaterThan($photo->version, $restored->version);
            self::assertSame($binary->path, $media->binary($photo->id)?->path);
            self::assertSame($photo->id, $em->find(Entry::class, 'local-shop')?->photos()[0]->assetId());

            $cleanup[] = $withPhoto = $backups->export();
            $local = $em->find(Entry::class, 'local-shop');
            self::assertNotNull($local);
            $local->removePhoto($local->photos()[0]->id());
            $em->flush();
            $cleanup[] = $backups->restore($withPhoto, $backups->review($withPhoto)['fingerprint']);
            $local = $em->find(Entry::class, 'local-shop');
            self::assertNotNull($local);
            self::assertSame([], $local->photos(), 'A matching slug must not attach photos to an existing entry.');

            $em->remove($local);
            $em->flush();
            $cleanup[] = $backups->restore($withPhoto, $backups->review($withPhoto)['fingerprint']);
            self::assertSame($photo->id, $em->find(Entry::class, 'local-shop')?->photos()[0]->assetId());
        } finally {
            self::ensureKernelShutdown();
            unset($_SERVER['DATABASE_URL'], $_ENV['DATABASE_URL']);
            if (null !== $environment[0]) {
                $_SERVER['DATABASE_URL'] = $environment[0];
            }
            if (null !== $environment[1]) {
                $_ENV['DATABASE_URL'] = $environment[1];
            }
            $filesystem->remove($cleanup);
        }
    }
}
