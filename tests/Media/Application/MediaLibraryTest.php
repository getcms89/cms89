<?php

declare(strict_types=1);

namespace App\Tests\Media\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Application\ReadImage;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Media\Contracts\MediaUsageLookup;
use Cms89\Cms\Media\Contracts\MediaUse;
use Cms89\Cms\Publishing\Domain\DraftPreview;
use Cms89\Cms\Publishing\Domain\PublicationRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

#[Group('database')]
final class MediaLibraryTest extends KernelTestCase
{
    private MediaLibrary $library;
    private string $image;

    protected function setUp(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $this->library = self::getContainer()->get(MediaLibrary::class);
        $this->image = tempnam(sys_get_temp_dir(), 'cms-media-test-');
        file_put_contents($this->image, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
    }

    protected function tearDown(): void
    {
        if (isset($this->image) && is_file($this->image)) {
            unlink($this->image);
        }
        parent::tearDown();
    }

    public function testUploadPersistsReusableMetadataAndReadingItDoesNotDuplicateTheAsset(): void
    {
        $asset = $this->library->upload($this->image, 'Landscape.png');
        self::assertMatchesRegularExpression('/^[a-f0-9]{64}\.png$/D', $asset->id);
        self::assertSame('Landscape.png', $asset->name);
        self::assertSame('site', $asset->scope);
        self::assertNull($asset->folderId);
        self::assertSame('image/png', $asset->mimeType);
        self::assertSame(1, $asset->width);
        self::assertSame(1, $asset->height);
        self::assertSame(filesize($this->image), $asset->bytes);
        self::assertSame([], $asset->usages);

        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->clear();
        self::assertSame($asset->id, $this->library->find($asset->id)?->id);
        self::assertSame($asset->name, $this->library->find($asset->id)?->name);
        $file = $this->library->binary($asset->id);
        self::assertNotNull($file);
        self::assertFileExists($file->path);
        self::assertSame(file_get_contents($this->image), file_get_contents($file->path));
        self::assertSame('image/png', $file->mimeType);
        $page = $this->library->list();
        self::assertSame(1, $page->total);
        self::assertSame($asset->id, $page->items[0]->id);
        $this->library->find($asset->id);
        self::assertSame(1, $this->library->list()->total);
    }

    public function testPdfUploadsRemainReusableUnfiledDocumentsWithDownloadMetadata(): void
    {
        $pdf = "%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n";
        file_put_contents($this->image, $pdf);
        $item = $this->library->upload($this->image, 'Guide.pdf');
        self::assertMatchesRegularExpression('/^[a-f0-9]{64}\.pdf$/D', $item->id);
        self::assertSame('document', $item->kind);
        self::assertNull($item->folderId);
        self::assertSame('application/pdf', $item->mimeType);
        self::assertSame(0, $item->width);
        self::assertSame(0, $item->height);
        self::assertNull($item->sourceUrl);
        self::getContainer()->get(EntityManagerInterface::class)->clear();
        $loaded = $this->library->find($item->id);
        self::assertSame($item->id, $loaded?->id);
        self::assertSame('document', $loaded?->kind);
        $file = $this->library->binary($item->id);
        self::assertNotNull($file);
        self::assertSame('Guide.pdf', $file->filename);
        self::assertSame(strlen($pdf), $file->bytes);
        self::assertSame($pdf, file_get_contents($file->path));
        self::assertSame([$item->id], array_column($this->library->list(kind: 'document')->items, 'id'));
        self::assertSame(0, $this->library->list(kind: 'image')->total);
        self::assertNull($this->library->binary(str_repeat('0', 64).'.pdf'));
    }

    public function testVideoLinksPersistAndDeduplicateWithoutMovingOrRenamingExistingMedia(): void
    {
        $collection = $this->library->createFolder('Tutorials');
        $video = $this->library->addVideo('https://youtu.be/dQw4w9WgXcQ?si=tracking', 'A useful tutorial', $collection->id);
        self::assertMatchesRegularExpression('/^[a-f0-9]{64}\.vid$/D', $video->id);
        self::assertSame('video', $video->kind);
        self::assertSame('youtube', $video->provider);
        self::assertSame('https://www.youtube.com/watch?v=dQw4w9WgXcQ', $video->sourceUrl);
        self::assertSame('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ', $video->embedUrl);
        self::assertSame(0, $video->bytes);
        self::assertNull($this->library->binary($video->id));
        self::getContainer()->get(EntityManagerInterface::class)->clear();
        $same = $this->library->addVideo('https://www.youtube.com/embed/dQw4w9WgXcQ', 'Ignored duplicate title');
        self::assertSame($video->id, $same->id);
        self::assertSame($collection->id, $same->folderId);
        self::assertSame('A useful tutorial', $same->name);
        self::assertSame(1, $this->library->list()->total);
        self::assertSame(1, $this->library->list($collection->id, kind: 'video')->total);
        self::assertSame(0, $this->library->list(kind: 'document')->total);
        self::assertSame(0, $this->library->list(kind: 'image')->total);
        $vimeo = $this->library->addVideo('https://player.vimeo.com/video/76979871?h=abcdef1234');
        self::assertSame('https://vimeo.com/76979871/abcdef1234', $vimeo->sourceUrl);
        self::assertSame('vimeo', $vimeo->provider);
        self::assertSame(2, $this->library->list(kind: 'video')->total);
        self::assertSame([$video->id], array_column($this->library->list(search: 'tutorial', kind: 'video')->items, 'id'));
        $moved = $this->library->move($video->id, null);
        self::assertNull($moved->folderId);
        self::assertSame($video->sourceUrl, $moved->sourceUrl);
    }

    public function testMediaKindFilteringIsIndependentOfCollectionsAndPagination(): void
    {
        $collection = $this->library->createFolder('Mixed media');
        $image = $this->library->upload($this->image, 'An image.png', $collection->id);
        $video = $this->library->addVideo('https://vimeo.com/76979871', folderId: $collection->id);
        file_put_contents($this->image, "%PDF-1.7\ntrailer\n<<>>\n%%EOF\n");
        $document = $this->library->upload($this->image, 'A guide.pdf', $collection->id);
        self::assertSame(3, $this->library->list($collection->id)->total);
        foreach (['image' => $image, 'video' => $video, 'document' => $document] as $kind => $item) {
            $page = $this->library->list($collection->id, limit: 1, kind: $kind);
            self::assertSame(1, $page->total);
            self::assertSame([$item->id], array_column($page->items, 'id'));
        }
        self::assertSame(3, $this->library->folders()[0]->itemCount);
        self::assertSame(0, $this->library->list('unsorted', kind: 'video')->total);
        $this->expectException(UserFacingError::class);
        $this->library->list(kind: 'unknown');
    }

    public function testInvalidAndOversizedPdfsDoNotCreateLibraryMetadata(): void
    {
        foreach ([
            '<html><script>alert(1)</script></html>',
            "%PDF-1.7\ntruncated file",
            "%PDF-1.7\n".str_repeat('x', 10000000)."\n%%EOF",
        ] as $bytes) {
            file_put_contents($this->image, $bytes);
            try {
                $this->library->upload($this->image, 'Not a valid document.pdf');
                self::fail('Invalid PDF data must be rejected.');
            } catch (UserFacingError) {
                self::assertSame(0, $this->library->list()->total);
            }
        }
    }

    public function testVirtualFoldersMoveAndRenameWithoutChangingImageIdentityOrFile(): void
    {
        $first = $this->library->createFolder('  Brand assets  ');
        $second = $this->library->createFolder('Blog pictures');
        self::assertSame('Brand assets', $first->name);
        self::assertSame('site', $first->scope);
        $asset = $this->library->upload($this->image, 'Header.png', $first->id);
        $file = $this->library->binary($asset->id);
        self::assertSame(1, $this->library->list($first->id)->total);
        self::assertSame(0, $this->library->list('unsorted')->total);

        $moved = $this->library->move($asset->id, $second->id);
        self::assertSame($asset->id, $moved->id);
        self::assertSame($second->id, $moved->folderId);
        self::assertSame($file?->path, $this->library->binary($asset->id)?->path);
        self::assertSame(0, $this->library->list($first->id)->total);
        self::assertSame(1, $this->library->list($second->id)->total);
        $renamed = $this->library->renameFolder($second->id, 'Shared editorial');
        self::assertSame($second->id, $renamed->id);
        self::assertSame('Shared editorial', $renamed->name);
        $folders = [];
        foreach ($this->library->folders() as $folder) {
            $folders[$folder->id] = $folder;
        }
        self::assertSame(0, $folders[$first->id]->itemCount);
        self::assertSame(1, $folders[$second->id]->itemCount);
        self::assertSame('Shared editorial', $folders[$second->id]->name);
        $unsorted = $this->library->move($asset->id, null);
        self::assertNull($unsorted->folderId);
        self::assertSame(1, $this->library->list('unsorted')->total);
    }

    public function testSearchIsLiteralAndPaginationReturnsDistinctAssets(): void
    {
        $special = $this->library->upload($this->image, 'summer_100%.png');
        $this->library->upload($this->image, 'summerX100Z.png');
        $this->library->upload($this->image, 'winter.png');
        self::assertSame([$special->id], array_map(static fn ($item): string => $item->id, $this->library->list(search: '_')->items));
        self::assertSame([$special->id], array_map(static fn ($item): string => $item->id, $this->library->list(search: '%')->items));
        self::assertSame(2, $this->library->list(search: 'summer')->total);

        $first = $this->library->list(offset: 0, limit: 2);
        $second = $this->library->list(offset: 2, limit: 2);
        self::assertSame(3, $first->total);
        self::assertSame(2, $first->limit);
        self::assertCount(2, $first->items);
        self::assertCount(1, $second->items);
        self::assertSame([], array_intersect(array_map(static fn ($item): string => $item->id, $first->items), array_map(static fn ($item): string => $item->id, $second->items)));
    }

    public function testInvalidFolderReferencesAndNamesCannotCreateOrMoveMetadata(): void
    {
        $asset = $this->library->upload($this->image, 'Image.png');
        foreach ([
            fn () => $this->library->createFolder('   '),
            fn () => $this->library->createFolder(str_repeat('x', 300)),
            fn () => $this->library->upload($this->image, 'Image.png', str_repeat('0', 32)),
            fn () => $this->library->move($asset->id, str_repeat('0', 32)),
            fn () => $this->library->renameFolder(str_repeat('0', 32), 'Missing'),
        ] as $operation) {
            try {
                $operation();
                self::fail('Invalid media metadata must be rejected.');
            } catch (UserFacingError) {
            }
        }
        self::assertSame(1, $this->library->list()->total);
        self::assertNull($this->library->find($asset->id)?->folderId);
        self::assertNull($this->library->find(str_repeat('0', 64).'.png'));
        self::assertNull($this->library->binary('../../outside.png'));
    }

    public function testInvalidImageBytesAreRejectedBeforeMetadataIsCreated(): void
    {
        file_put_contents($this->image, '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
        $this->expectException(UserFacingError::class);
        $this->library->upload($this->image, 'not-really.png');
    }

    public function testLegacyImportDoesNotDuplicateModernUploadMetadata(): void
    {
        $asset = $this->library->upload($this->image, 'Modern upload.png');
        $this->library->importLegacy();
        $matches = $this->library->list(search: 'Modern upload.png');
        self::assertSame(1, $matches->total);
        self::assertSame($asset->id, $matches->items[0]->id);
        $file = $this->library->binary($asset->id);
        self::assertNotNull($file);
        $blobId = basename($file->path);
        if ($asset->id !== $blobId) {
            self::assertNull($this->library->find($blobId));
        }
        self::assertSame(0, $this->library->importLegacy());
    }

    public function testLegacyPageReferenceIsImportedEvenWhenANewerAssetUsesTheSameBlob(): void
    {
        file_put_contents($this->image, file_get_contents($this->image).random_bytes(12));
        $modern = $this->library->upload($this->image, 'Reusable modern image.png');
        $file = $this->library->binary($modern->id);
        self::assertNotNull($file);
        $legacyId = basename($file->path);
        $document = Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$legacyId, 'alt' => 'Existing image']],
        ]]);
        $page = new Page('Legacy page', 'legacy-page', '', document: $document);
        self::getContainer()->get(PageRepository::class)->save($page);

        $this->library->importLegacy();
        self::assertNotNull($this->library->find($modern->id));
        self::assertNotNull($this->library->find($legacyId));
        $used = $this->library->list(contentType: 'page', contentId: $page->getId());
        self::assertSame([$legacyId], array_map(static fn ($item): string => $item->id, $used->items));
        self::assertSame(0, $this->library->importLegacy());
    }

    public function testLegacyImportPreservesOldImageReferencesAndIsIdempotent(): void
    {
        $content = file_get_contents($this->image).random_bytes(12);
        $id = hash('sha256', $content).'.png';
        $directory = self::getContainer()->getParameter('kernel.project_dir').'/var/images_test';
        if (!is_dir($directory)) {
            mkdir($directory, 0775, true);
        }
        $path = $directory.'/'.$id;
        file_put_contents($path, $content);
        try {
            $this->library->importLegacy();
            $asset = $this->library->find($id);
            self::assertNotNull($asset);
            self::assertSame($id, $asset->id);
            self::assertSame('site', $asset->scope);
            self::assertSame($path, $this->library->binary($id)?->path);
            self::assertSame(0, $this->library->importLegacy());
        } finally {
            unlink($path);
        }
    }

    public function testPageUsageKeepsDraftAndPublishedReferencesSeparateAndSupportsReuse(): void
    {
        $first = $this->library->upload($this->image, 'First.png');
        $second = $this->library->upload($this->image, 'Second.png');
        $document = static fn (string $id): Document => Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$id, 'alt' => 'Picture']],
        ]]);
        $page = new Page('First page', 'first-page', '', document: $document($first->id));
        $page->publish();
        $page->reviseDocument('First page', 'first-page', $document($second->id));
        $other = new Page('Another page', 'another-page', '', document: $document($first->id));
        $repository = self::getContainer()->get(PageRepository::class);
        $repository->save($page);
        $repository->save($other);

        $uses = $this->library->find($first->id)?->usages;
        self::assertCount(2, $uses);
        $byContent = [];
        foreach ($uses as $use) {
            self::assertInstanceOf(MediaUse::class, $use);
            $byContent[$use->id] = $use;
        }
        self::assertFalse($byContent[$page->getId()]->draft);
        self::assertTrue($byContent[$page->getId()]->published);
        self::assertTrue($byContent[$other->getId()]->draft);
        self::assertFalse($byContent[$other->getId()]->published);
        self::assertSame('page', $byContent[$page->getId()]->type);
        $pageItems = $this->library->list(contentType: 'page', contentId: $page->getId());
        self::assertSame(2, $pageItems->total);
        self::assertEqualsCanonicalizing([$first->id, $second->id], array_map(static fn ($item): string => $item->id, $pageItems->items));
        self::assertSame(0, $this->library->list(contentType: 'blog', contentId: $page->getId())->total);
        $page->unpublish();
        $repository->save($page);
        $remaining = $this->library->find($first->id)?->usages;
        self::assertCount(1, $remaining);
        self::assertSame($other->getId(), $remaining[0]->id);
    }

    public function testOlderDraftProtectsFilesUntilItsHistoryIsRemovedWithoutMakingThemPublic(): void
    {
        $asset = $this->library->upload($this->image, 'Retained.png');
        $unused = $this->library->upload($this->image, 'Unused.png');
        $archive = $this->library->upload($this->image, 'Archived.png');
        $this->library->archive($archive->id, $archive->version);
        $collection = $this->library->createFolder('Images');
        $this->library->move($asset->id, $collection->id);
        $page = new Page('First draft', 'first-draft', '', document: Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$asset->id, 'alt' => 'Picture']],
        ]]));
        $repository = self::getContainer()->get(PageRepository::class);
        $repository->save($page);
        self::assertSame('page', $this->library->find($asset->id)->usages[0]->type);
        self::assertSame(0, $this->library->list(usage: 'history')->total);
        $page->revise('Next draft', 'first-draft', 'Text only');
        $repository->save($page);
        $history = $this->library->list(usage: 'history', withSummary: true);
        self::assertSame([$asset->id], array_column($history->items, 'id'));
        self::assertSame('revision', $history->items[0]->usages[0]->type);
        self::assertSame('Next draft', $history->items[0]->usages[0]->title);
        self::assertSame(['active' => 2, 'unfiled' => 1, 'unused' => 1, 'history' => 1, 'archived' => 1, 'bytes' => $asset->bytes], $history->summary);
        self::assertSame([$unused->id], array_column($this->library->list(usage: 'unused')->items, 'id'));
        self::assertSame(0, $this->library->list(contentType: 'page', contentId: $page->getId())->total);
        self::assertNull(self::getContainer()->get(ReadImage::class)($asset->id, false));
        $current = $history->items[0];
        try {
            $this->library->delete($current->id, $current->version);
            self::fail('History must prevent permanent deletion.');
        } catch (UserFacingError $e) {
            self::assertStringContainsString('revision', $e->getMessage());
        }
        try {
            $this->library->batch([['id' => $unused->id, 'version' => $unused->version], ['id' => $current->id, 'version' => $current->version]], 'delete');
            self::fail('History must protect the whole batch.');
        } catch (UserFacingError $e) {
            self::assertStringContainsString('nothing was deleted', $e->getMessage());
            self::assertNotNull($this->library->find($unused->id));
        }
        $repository->remove($repository->find($page->getId()));
        self::assertSame(0, $this->library->list(usage: 'history')->total);
        self::assertSame(2, $this->library->list(usage: 'unused')->total);
    }

    public function testActivePreviewKeepsFilesWithoutLeakingThePreviewUrlOrGrantingPublicAccess(): void
    {
        $asset = $this->library->upload($this->image, 'Private.png');
        $snapshot = ['document' => Document::fromPlainText('Private')->toArray(), 'featuredImage' => ['src' => '/media/images/'.$asset->id]];
        $previews = self::getContainer()->get(PublicationRepository::class);
        $active = new DraftPreview('post', bin2hex(random_bytes(16)), 'Private preview', 1, $snapshot, new \DateTimeImmutable('+1 day'));
        $previews->savePreview($active);
        $use = $this->library->list(usage: 'history')->items[0]->usages[0];
        self::assertSame('revision', $use->type);
        self::assertNotSame($active->id, $use->id);
        self::assertSame('Saved version', $use->title);
        self::assertNull(self::getContainer()->get(ReadImage::class)($asset->id, false));
        $previews->removePreview($active);
        $previews->savePreview(new DraftPreview('post', $active->contentId, 'Expired', 1, $snapshot, new \DateTimeImmutable('-1 day')));
        self::assertSame(1, $this->library->list(usage: 'unused')->total);
    }

    public function testHistoricalHeaderAndShareImageAreRetainedButLinkedGalleryPreviewsAreNot(): void
    {
        $header = $this->library->upload($this->image, 'Header.png');
        $share = $this->library->upload($this->image, 'Share.png');
        $preview = $this->library->upload($this->image, 'Stale preview.png');
        $local = $this->library->upload($this->image, 'Local gallery.png');
        $image = static fn (string $id): array => ['src' => '/media/images/'.$id, 'alt' => 'Image'];
        $gallery = static fn (string $id, array $extra): array => ['type' => 'gallery', 'attrs' => [
            'layout' => 'grid', 'columns' => 2, 'lightbox' => true, 'images' => [$image($id) + ['caption' => '']], ...$extra,
        ]];
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            $gallery($local->id, []),
            $gallery($preview->id, ['galleryId' => str_repeat('c', 32)]),
        ]];
        $editor = self::getContainer()->get(PostEditor::class);
        $post = $editor->save(bin2hex(random_bytes(16)), 0, 'Post', 'post', $document, featuredImage: $image($header->id), seo: ['socialImage' => $image($share->id)]);
        $editor->save($post->id, $post->version, $post->title, $post->slug, Document::fromPlainText('New draft')->toArray(), seo: []);
        self::assertEqualsCanonicalizing([$header->id, $share->id, $local->id], array_column($this->library->list(usage: 'history')->items, 'id'));
        self::assertSame([$preview->id], array_column($this->library->list(usage: 'unused')->items, 'id'));
    }

    public function testHistoricalLinksByStorageNameSurviveDeletionOfTheLastModernCopy(): void
    {
        file_put_contents($this->image, random_bytes(12), FILE_APPEND);
        $modern = $this->library->upload($this->image, 'Shared.png');
        $legacy = hash_file('sha256', $this->image).'.png';
        $document = Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$legacy, 'alt' => 'Legacy usage']],
        ]]);
        $repository = self::getContainer()->get(PageRepository::class);
        $page = new Page('Legacy page', 'legacy', '', document: $document);
        $repository->save($page);
        $page->revise('Legacy page', 'legacy', 'Updated');
        $repository->save($page);
        $this->library->delete($modern->id, $modern->version);
        self::assertNotNull($this->library->binary($legacy));
        self::assertNull(self::getContainer()->get(ReadImage::class)($legacy, false));
        $this->library->importLegacy();
        $imported = $this->library->find($legacy);
        self::assertSame('revision', $imported->usages[0]->type);
        self::assertGreaterThan($modern->version, $imported->version);
        $repository->remove($page);
        $this->library->delete($legacy, $imported->version);
        self::assertNull($this->library->binary($legacy));
    }

    public function testTargetedUsageQueriesDoNotHydratePagesAndTrackDeletion(): void
    {
        $asset = $this->library->upload($this->image, 'Indexed image.png');
        $unused = $this->library->upload($this->image, 'Unused image.png');
        $document = Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'image', 'attrs' => ['src' => '/media/images/'.$asset->id, 'alt' => 'Picture']],
        ]]);
        $page = new Page('Indexed page', 'indexed-page', '', document: $document);
        $page->publish();
        $repository = self::getContainer()->get(PageRepository::class);
        $repository->save($page);
        $id = $page->getId();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $em->clear();
        $usage = self::getContainer()->get(MediaUsageLookup::class);
        $read = self::getContainer()->get(ReadImage::class);

        self::assertTrue($usage->isPublished($asset->id));
        self::assertFalse($usage->isPublished($unused->id));
        self::assertCount(1, $usage->forAssets([$asset->id]));
        self::assertSame([], $usage->forAssets([$unused->id]));
        self::assertSame([], $usage->forContent('blog', $id));
        self::assertSame($asset->id, $this->library->list(contentType: 'page', contentId: $id, limit: 1)->items[0]->id);
        self::assertNotNull($read($asset->id, false));
        self::assertNull($read($unused->id, false));
        self::assertSame([], $em->getUnitOfWork()->getIdentityMap()[Page::class] ?? [], 'Media reads must not load page documents.');

        $stored = $repository->find($id);
        self::assertNotNull($stored);
        $stored->unpublish();
        $repository->save($stored);
        self::assertFalse($usage->isPublished($asset->id));
        self::assertNull($read($asset->id, false));
        self::assertTrue($usage->forContent('page', $id)[0]->draft);
        $repository->remove($stored);
        self::assertSame([], $usage->forAssets([$asset->id]));
        self::assertSame([], $usage->forContent('page', $id));
    }
}
