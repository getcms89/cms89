<?php

declare(strict_types=1);

namespace App\Tests\History\UI\Http;

use App\Tests\Support\CreatesAdminBrowser;
use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\LogsIn;
use Cms89\Cms\Blog\Application\ManageSeries;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Application\PageQueries;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\History\Application\RevisionQueries;
use Cms89\Cms\History\Contracts\RevisionRecorder;
use Cms89\Cms\History\Domain\RevisionRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class RevisionHistoryTest extends WebTestCase
{
    use CreatesDocuments;

    use CreatesAdminBrowser;

    use LogsIn;

    public function testHistoryIsPrivateToStaffAndNotRegularMembers(): void
    {
        $page = $this->page();
        self::getContainer()->get(ManageUsers::class)->create('reader@example.test', 'test-password-123', 'user');
        $url = $this->url($page->id);
        $this->browser->request('GET', $url);
        self::assertResponseRedirects('http://localhost/login');
        $this->login('reader@example.test');
        $this->browser->request('GET', $url);
        self::assertResponseStatusCodeSame(403);
        self::assertSelectorNotExists('.history-detail');
        $this->browser->restart();
        self::getContainer()->get(ManageUsers::class)->create('writer@example.test', 'test-password-123', 'editor');
        $this->login('writer@example.test');
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('h1', 'Revision history');
    }

    public function testComparisonIsReadableEscapedAndNeverCached(): void
    {
        $this->login();
        $page = $this->page();
        $revision = self::getContainer()->get(RevisionQueries::class)->list('page', $page->id)[0];
        self::getContainer()->get(PageEditor::class)->save($page->id, $page->version, 'Current title', 'current-url', $this->document('Current body'));
        $this->browser->request('GET', $this->url($page->id).'?compare=&revision='.$revision->id);
        self::assertResponseIsSuccessful();
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertSelectorTextContains('.history-values', 'Current title');
        self::assertSelectorTextContains('.history-detail', 'Private original body');
        self::assertSelectorTextContains('.history-detail', '<script>alert("literal text")</script>');
        self::assertSelectorNotExists('.history-detail script');
        self::assertSelectorTextContains('.history-field.changed', 'Changed');
        self::assertSelectorNotExists('.history-detail iframe');
        self::assertInputValueSame('restore_revision[version]', '2');
    }

    public function testPostHistoryRendersFiftyLargeFormattedDocuments(): void
    {
        $this->login();
        $id = bin2hex(random_bytes(16));
        $nodes = [];
        foreach (range(1, 1300) as $index) {
            $nodes[] = ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => "Sample paragraph $index.", 'marks' => [['type' => 'bold']]],
            ]];
        }
        self::getContainer()->get(PostEditor::class)->save($id, 0, 'Post', 'post', ['version' => 1, 'type' => 'doc', 'content' => $nodes]);
        $snapshot = self::getContainer()->get(RevisionQueries::class)->current('post', $id)->snapshot;
        $recorder = self::getContainer()->get(RevisionRecorder::class);
        foreach (range(2, 50) as $version) {
            $snapshot['title'] = "Post $version";
            $recorder->capture('post', $id, $version, $snapshot);
        }

        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(50, '.history-version');
        self::assertSelectorTextContains('.history-values', 'Post 50');
    }

    public function testPostHistoryFindsTheLastDifferentSaveAndKeepsTheComparisonTarget(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $url = '/admin/history/post/'.$id;
        $intro = str_repeat('A quiet morning. ', 50);
        $posts->save($id, 0, 'Garden notes', 'garden', $this->document($intro.'The roses bloom.'));
        $this->browser->request('GET', $url);
        self::assertSelectorTextContains('.history-key', 'First save');
        self::assertSelectorNotExists('.history-restore');

        $posts = self::getContainer()->get(PostEditor::class);
        foreach (['lilies', 'tulips', 'tulips'] as $index => $flower) {
            $posts->save($id, $index + 1, 'Garden notes', 'garden', $this->document($intro."The $flower bloom."));
        }
        [, , $previous, $first] = self::getContainer()->get(RevisionQueries::class)->list('post', $id);
        $this->browser->request('GET', $url);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.history-version[aria-current]', 'Version 2');
        self::assertSelectorTextSame('.history-values del', 'lilies');
        self::assertSelectorTextSame('.history-values ins', 'tulips');
        self::assertSelectorCount(1, '.history-field.changed');
        self::assertSelectorTextContains('.history-context:not([open])', 'A quiet morning.');
        self::assertSelectorExists('.history-more:not([open])');
        self::assertSelectorTextContains('.history-restore', 'Replace draft v4 with version 2');

        $crawler = $this->browser->request('GET', $url.'?revision='.$first->id.'&compare='.$previous->id);
        self::assertSelectorTextSame('.history-values del', 'roses');
        self::assertSelectorTextSame('.history-values ins', 'lilies');
        self::assertSelectorTextSame('.history-result del', 'tulips');
        self::assertSelectorTextSame('.history-result ins', 'roses');
        $this->browser->click($crawler->filter('.history-version')->first()->link());
        self::assertSelectorTextSame('.history-values del', 'tulips');
        self::assertSelectorTextSame('.history-values ins', 'lilies');
    }

    public function testComparisonSwapsOnTargetAndKeepsOneOptionSelected(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        foreach (['One', 'Two', 'Three', 'Four'] as $index => $text) {
            $posts->save($id, $index, 'Notes', 'notes', $this->document($text));
        }
        [$four, $three, $two] = self::getContainer()->get(RevisionQueries::class)->list('post', $id);
        $url = '/admin/history/post/'.$id;
        $crawler = $this->browser->request('GET', $url.'?revision='.$three->id.'&compare='.$two->id);
        $crawler = $this->browser->click($crawler->filter('[rel="prev"]')->link());
        self::assertSelectorTextSame('.history-values del', 'Two');
        self::assertSelectorTextSame('.history-values ins', 'Three');
        self::assertSelectorExists('input[checked][value="'.$three->id.'"]');
        $crawler = $this->browser->click($crawler->filter('[rel="next"]')->link());
        self::assertSelectorExists('input[checked][value="'.$two->id.'"]');
        $this->browser->click($crawler->filter('.history-version')->eq(2)->link());
        self::assertSelectorExists('input[checked][value="'.$three->id.'"]');
        $crawler = $this->browser->request('GET', $url.'?revision='.$three->id);
        $this->browser->click($crawler->filter('[rel="next"]')->link());
        self::assertSelectorTextContains('.history-version.active', 'Version 4');
        self::assertSelectorExists('input[checked][value="'.$three->id.'"]');
        self::assertSelectorNotExists('.history-options input[value=""]');
        $this->browser->request('GET', $url.'?revision='.$four->id.'&compare='.$four->id);
        self::assertSelectorCount(1, '.history-options input[checked]');
    }

    public function testTimelineDistinguishesPublicationFromTheCurrentSave(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'Notes', 'notes', $this->document('Text'));
        $posts->publish($id, 1);
        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertSelectorTextContains('.history-version.active', 'Version 1');
        self::assertSelectorCount(1, '.history-options input[checked]');
        self::assertSelectorTextContains('.history-version:first-child', 'Current');
        self::assertSelectorTextSame('.history-version:first-child .history-status', 'Post was live at save');
        self::assertSelectorTextSame('.history-version:last-child .history-status', 'Post was unpublished at save');
    }

    public function testEquivalentSeoDefaultsDoNotMaskAnEarlierContentChange(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'Notes', 'notes', $this->document('Before'));
        $posts->save($id, 1, 'Notes', 'notes', $this->document('After'));
        $posts->save($id, 2, 'Notes', 'notes', $this->document('After'), seo: []);
        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertSelectorTextContains('.history-version.active', 'Version 1');
        self::assertSelectorTextSame('.history-version:first-child b', 'No content edits');
        self::assertSelectorCount(1, '.history-field.changed');
        self::assertSelectorTextSame('.history-values del', 'Before');
    }

    public function testSameNameCategoryChangeIsVisibleAndRestoresTheCorrectId(): void
    {
        $this->login();
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $old = $terms->save(null, 'category', 'News', 'local');
        $new = $terms->save(null, 'category', 'News', 'world');
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'Notes', 'notes', $this->document('Text'), taxonomyIds: [$old->id]);
        $posts->save($id, 1, 'Notes', 'notes', $this->document('Text'), taxonomyIds: [$new->id]);
        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertSelectorTextContains('.history-version.active', 'Version 1');
        self::assertSelectorTextSame('.history-values del', 'local');
        self::assertSelectorTextSame('.history-values ins', 'world');
        self::assertSelectorTextSame('.history-result del', 'world');
        self::assertSelectorTextSame('.history-result ins', 'local');
        $this->browser->submitForm('Restore to draft');
        self::assertResponseRedirects();
        self::assertSame([$old->id], self::getContainer()->get(PostEditor::class)->get($id)->taxonomyIds);
    }

    public function testRestoreRequiresReviewOfRenamedTopicsAndSeriesOnlyForTheAffectedPost(): void
    {
        $this->login();
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $topic = $terms->save(null, 'category', 'Garden', 'garden');
        $series = self::getContainer()->get(ManageSeries::class)->save(null, 0, 'Summer', 'summer', '');
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'Notes', 'notes', $this->document('Text'), taxonomyIds: [$topic->id], reading: ['seriesId' => $series['id']]);
        $posts->save($id, 1, 'Notes', 'notes', $this->document('Text'), reading: []);
        $crawler = $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertSelectorTextContains('.history-restore', 'Garden');
        self::getContainer()->get(ManageTaxonomy::class)->save($topic->id, 'category', 'Finance', 'finance', $topic->version);
        $crawler = $this->browser->submit($crawler->selectButton('Restore to draft')->form());
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('.history-restore', 'Finance');
        self::getContainer()->get(ManageSeries::class)->save($series['id'], $series['version'], 'Winter', 'winter', '');
        $crawler = $this->browser->submit($crawler->selectButton('Restore to draft')->form());
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('.history-restore', 'Winter');
        self::assertSame(2, self::getContainer()->get(PostEditor::class)->get($id)->version);
        self::getContainer()->get(ManageTaxonomy::class)->save(null, 'category', 'Unrelated', 'unrelated');
        $this->browser->submit($crawler->selectButton('Restore to draft')->form());
        self::assertResponseRedirects();
        self::assertSame(3, self::getContainer()->get(PostEditor::class)->get($id)->version);
    }

    public function testRestoreFromUnassignedDraftIdentifiesDuplicateNames(): void
    {
        $this->login();
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $local = $terms->save(null, 'category', 'News', 'local');
        $terms->save(null, 'category', 'News', 'world');
        $series = self::getContainer()->get(ManageSeries::class);
        $summer = $series->save(null, 0, 'Newsletter', 'summer', '');
        $series->save(null, 0, 'Newsletter', 'winter', '');
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'Notes', 'notes', $this->document('Text'), taxonomyIds: [$local->id], reading: ['seriesId' => $summer['id']]);
        $posts->save($id, 1, 'Notes', 'notes', $this->document('Text'), taxonomyIds: [], reading: []);
        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertResponseIsSuccessful();
        foreach (['.history-values del', '.history-result ins'] as $selector) {
            $labels = $this->browser->getCrawler()->filter($selector)->extract(['_text']);
            self::assertContains('Newsletter (summer)', $labels);
            self::assertContains('Category: News (local)', $labels);
        }
    }

    public function testSameTitleSeriesReassignmentAppearsInComparisonAndRestore(): void
    {
        $this->login();
        $series = self::getContainer()->get(ManageSeries::class);
        $old = $series->save(null, 0, 'Newsletter', 'summer', '');
        $new = $series->save(null, 0, 'Newsletter', 'winter', '');
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'News', 'news', $this->document('Story'), reading: ['seriesId' => $old['id']]);
        $posts->save($id, 1, 'News', 'news', $this->document('Story'), reading: ['seriesId' => $new['id']]);

        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.history-version.active', 'Version 1');
        self::assertSelectorTextSame('.history-values del', 'summer');
        self::assertSelectorTextSame('.history-values ins', 'winter');
        self::assertSelectorTextSame('.history-result del', 'winter');
        self::assertSelectorTextSame('.history-result ins', 'summer');
        $this->browser->submitForm('Restore to draft');
        self::assertResponseRedirects();
        self::assertSame($old['id'], self::getContainer()->get(PostEditor::class)->get($id)->reading['seriesId']);
    }

    public function testPostPreviewRendersSavedFormattingAndKeepsNavigationInPreviewMode(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $document = $this->document('Original <script>text</script>');
        $document['content'][0]['content'][0]['marks'] = [['type' => 'bold']];
        foreach (['Flowers', 'Trees'] as $heading) {
            $document['content'][] = ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => $heading]]];
        }
        $file = tempnam(sys_get_temp_dir(), 'cms89-history-');
        try {
            file_put_contents($file, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));
            $asset = self::getContainer()->get(MediaLibrary::class)->upload($file, 'Garden.png');
        } finally {
            unlink($file);
        }
        $image = ['src' => '/media/images/'.$asset->id, 'alt' => 'The garden'];
        $missing = ['src' => '/media/images/'.str_repeat('c', 64).'.png', 'alt' => 'Removed'];
        $document['content'][] = ['type' => 'image', 'attrs' => $image];
        $document['content'][] = ['type' => 'gallery', 'attrs' => ['galleryId' => str_repeat('b', 32), 'layout' => 'slideshow', 'lightbox' => true, 'images' => [$image, $missing, [...$image, 'alt' => '']]]];
        $document['content'][] = ['type' => 'gallery', 'attrs' => ['galleryId' => str_repeat('d', 32), 'images' => [$missing]]];
        $posts->save($id, 0, 'First title', 'garden', $document, featuredImage: $image, reading: ['showToc' => true]);
        $posts->save($id, 1, 'Second title', 'garden', $this->document('Later text'));
        $posts->save($id, 2, 'Today', 'garden', $this->document('Current draft'));
        $url = '/admin/history/post/'.$id;
        $crawler = $this->browser->request('GET', $url);
        self::assertSelectorTextContains('.history-version.active', 'Title, Content');
        $crawler = $this->browser->click($crawler->selectLink('Full preview')->link());
        self::assertSelectorTextContains('.history-article', 'Second title');
        $crawler = $this->browser->click($crawler->filter('[rel="prev"]')->link());
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('.history-article strong', 'Original <script>text</script>');
        self::assertSelectorNotExists('.history-article script');
        self::assertSelectorExists('.history-article .blog-featured-image img[alt="The garden"]');
        self::assertSelectorExists('.history-article .rich-document img[alt="The garden"]');
        self::assertSelectorTextContains('.history-article .history-live', '1 unavailable');
        self::assertSelectorTextContains('.history-restore', 'If a gallery is unavailable');
        self::assertSelectorTextContains('.history-article .history-live', 'otherwise these saved references');
        self::assertSelectorCount(1, '.history-article .content-gallery');
        self::assertSelectorCount(2, '.history-article .gallery-item');
        self::assertSelectorExists('.history-article a[data-gallery-numbered][aria-label="Open image 2"]');
        self::assertSelectorExists('.history-article .gallery-item a:not([data-gallery-numbered])[aria-label="Open The garden"]');
        self::assertSelectorNotExists('.history-article [alt="Removed"]');
        self::assertSelectorExists('.history-article .content-gallery img[alt="The garden"]');
        self::assertSelectorExists('.history-article .post-toc a[href="#section-flowers"]');
        self::assertSelectorExists('.history-article h2#section-flowers');
        self::assertSelectorExists('.history-article [data-gallery-layout="slideshow"][data-gallery-lightbox="true"]');
        self::assertSelectorExists('script[src*="galleries.js"]');
        self::assertSelectorExists('script[src*="reading.js"]');
        self::assertSelectorNotExists('[rel="prev"]');
        $this->browser->click($crawler->filter('[rel="next"]')->link());
        self::assertSelectorTextContains('.history-article', 'Second title');
        self::assertSelectorNotExists('.history-article img');
        self::assertSelectorNotExists('.history-article .post-toc');
    }

    public function testTitleOnlyRestoreKeepsStoredBlockSettingsUnchanged(): void
    {
        $this->login();
        $editor = self::getContainer()->get(PageEditor::class);
        $document = $this->document('News');
        $document['content'][] = ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list']]];
        $page = $editor->save(bin2hex(random_bytes(16)), 0, 'First title', 'news', $document);
        $editor->save($page->id, $page->version, 'Second title', 'news', $document);
        $this->browser->request('GET', $this->url($page->id));
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.history-restore .history-field');
        self::assertSelectorTextSame('.history-restore h3', 'Title');
    }

    public function testRestoreSubmitsCsrfProtectedFormAndLeavesPublishedVersionUntouched(): void
    {
        $this->login();
        $page = $this->page();
        $revision = self::getContainer()->get(RevisionQueries::class)->list('page', $page->id)[0];
        $editor = self::getContainer()->get(PageEditor::class);
        $page = $editor->save($page->id, $page->version, 'Live title', 'live-url', $this->document('Live body'), true, true);
        $page = $editor->publish($page->id, $page->version);
        $this->browser->request('GET', $this->url($page->id).'?revision='.$revision->id);
        $this->browser->submitForm('Restore to draft');
        self::assertResponseRedirects('/admin/editor/pages/'.$page->id, 303);
        $saved = self::getContainer()->get(PageEditor::class)->get($page->id);
        self::assertSame('Original title', $saved->title);
        self::assertFalse($saved->showTitle);
        self::assertFalse($saved->showDate);
        self::assertTrue($saved->hasUnpublishedChanges);
        self::assertSame('Live title', self::getContainer()->get(PageQueries::class)->publishedBySlug('live-url')->title);
        $history = self::getContainer()->get(RevisionQueries::class)->list('page', $page->id);
        self::assertCount(4, $history);
        self::assertNotNull($history[0]->actorId);
        $this->browser->request('GET', $this->url($page->id));
        self::assertSelectorTextContains('.history-version small', 'admin');
        self::assertSelectorTextSame('.history-version:first-child .history-status', 'Page was live at save');
    }

    public function testRestoringThePublishedRevisionWithEmptySeoLeavesNoPendingEdit(): void
    {
        $this->login();
        $page = $this->page();
        $editor = self::getContainer()->get(PageEditor::class);
        $page = $editor->publish($page->id, $page->version);
        $editor->save($page->id, $page->version, 'Changed', $page->slug, $page->document);
        [$edited, $published] = self::getContainer()->get(RevisionQueries::class)->list('page', $page->id);
        $this->browser->request('GET', $this->url($page->id).'?revision='.$published->id.'&compare='.$edited->id);
        self::assertResponseIsSuccessful();
        $this->browser->submitForm('Restore to draft');
        self::assertResponseRedirects();
        self::assertFalse(self::getContainer()->get(PageEditor::class)->get($page->id)->hasUnpublishedChanges);
        $library = self::getContainer()->get(\Cms89\Cms\Content\Contracts\PageLibrary::class);
        self::assertFalse((bool) $library->list('Original title', 'published', 1)['items'][0]['hasUnpublishedChanges']);
    }

    public function testPostRecoveryRequiresConfirmationForDeletedAssignmentsAndKeepsExistingOnes(): void
    {
        $this->login();
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $series = self::getContainer()->get(ManageSeries::class);
        $removed = $terms->save(null, 'category', 'Old', 'old');
        $kept = $terms->save(null, 'tag', 'Keep', 'keep');
        $collection = $series->save(null, 0, 'First season', 'first-season', '');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Original', 'story', $this->document('Old body'),
            taxonomyIds: [$removed->id, $kept->id], reading: ['seriesId' => $collection['id'], 'showToc' => true]);
        $revision = self::getContainer()->get(RevisionQueries::class)->list('post', $post->id)[0];
        $draft = $posts->save($post->id, $post->version, 'Latest', 'story', $this->document('New body'), reading: []);
        $terms->delete($removed->id, $removed->version);
        $series->remove($collection['id'], $collection['version']);

        $this->browser->request('GET', '/admin/history/post/'.$post->id.'?revision='.$revision->id);
        self::assertSelectorTextContains('.history-detail', 'Unavailable series');
        self::assertSelectorTextContains('.history-detail', 'Show table of contents');
        self::assertSelectorExists('input[name="restore_revision[skipUnavailable]"]');
        $this->browser->submitForm('Restore to draft');
        self::assertResponseStatusCodeSame(422);
        self::assertSame($draft->version, self::getContainer()->get(PostEditor::class)->get($post->id)->version);
        $this->browser->submitForm('Restore to draft', ['restore_revision[skipUnavailable]' => true]);
        self::assertResponseStatusCodeSame(303);
        $restored = self::getContainer()->get(PostEditor::class)->get($post->id);
        self::assertSame('Original', $restored->title);
        self::assertSame([$kept->id], $restored->taxonomyIds);
        self::assertNull($restored->reading['seriesId']);
        self::assertTrue($restored->reading['showToc']);
    }

    public function testNewlyMissingTopicsRequireReviewEvenWhenSkippingWasAlreadyConfirmed(): void
    {
        $this->login();
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $first = $terms->save(null, 'category', 'Old', 'old');
        $second = $terms->save(null, 'tag', 'Keep', 'keep');
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'First', 'story', $this->document('Old'), taxonomyIds: [$first->id, $second->id]);
        $posts->save($id, 1, 'Latest', 'story', $this->document('New'));
        $crawler = $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertSelectorNotExists('input[name="restore_revision[skipUnavailable]"]');
        self::getContainer()->get(ManageTaxonomy::class)->delete($first->id, $first->version);
        $crawler = $this->browser->submit($crawler->selectButton('Restore to draft')->form());
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('[role="alert"]', 'The restore preview changed.');
        $form = $crawler->selectButton('Restore to draft')->form(['restore_revision[skipUnavailable]' => true]);
        self::getContainer()->get(ManageTaxonomy::class)->delete($second->id, $second->version);
        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('[role="alert"]', 'The restore preview changed.');
        self::assertSelectorNotExists('input[name="restore_revision[skipUnavailable]"][checked]');
        self::assertSame(2, self::getContainer()->get(PostEditor::class)->get($id)->version);
        $this->browser->submitForm('Restore to draft', ['restore_revision[skipUnavailable]' => true]);
        self::assertResponseRedirects();
    }

    public function testBlankLineChangeHasAVisibleMarker(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'Notes', 'notes', $this->document('Text'));
        $posts->save($id, 1, 'Notes', 'notes', $this->document("Text\n"));
        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertSelectorTextContains('.history-values ins .history-space', '↵');
        self::assertSelectorTextContains('.history-result del .history-space', '↵');
    }

    public function testInvisibleEditsAndCombinedCharactersAreReadableInBothDirections(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $posts->save($id, 0, 'Notes', 'notes', $this->document("hello world 🇩🇪\nnext line Plan AB CD EF GH IJ KL"));
        $posts->save($id, 1, 'Notes', 'notes', $this->document("hello\u{200b}\u{200e} world 🇩🇰\nnext\u{00a0}line Plan A\u{200E}B C\u{202E}D E\u{200D}F G\u{200C}H I\u{2063}J K\u{2061}L 👩‍💻 می‌روم"));
        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertResponseIsSuccessful();
        foreach (['.history-values', '.history-result'] as $selector) {
            self::assertSelectorTextContains($selector, '[ZWSP]');
            self::assertSelectorTextContains($selector, '[NBSP]');
            self::assertSelectorTextContains($selector, '[U+200E]');
            self::assertSelectorTextContains($selector, 'A[U+200E]B');
            self::assertSelectorTextContains($selector, 'C[U+202E]D');
            foreach (['E[ZWJ]F', 'G[ZWNJ]H', 'I[U+2063]J', 'K[U+2061]L', 'می‌روم', '👩‍💻'] as $expected) {
                self::assertSelectorTextContains($selector, $expected);
            }
            self::assertSelectorTextContains($selector, '🇩🇪');
            self::assertSelectorTextContains($selector, '🇩🇰');
        }
    }

    public function testCollapsedContextKeepsEmojiAtBothEdgesWhole(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $id = bin2hex(random_bytes(16));
        $middle = ' '.str_repeat('a', 158).'👍🏽'.str_repeat('x', 500).'🇩🇰'.str_repeat('b', 158).' ';
        $posts->save($id, 0, 'Notes', 'notes', $this->document('old'.$middle.'end'));
        $posts->save($id, 1, 'Notes', 'notes', $this->document('new'.$middle.'finish'));
        $this->browser->request('GET', '/admin/history/post/'.$id);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextSame('.history-values .history-context', 'Show unchanged text'.str_repeat('x', 500));
        self::assertSelectorTextContains('.history-values', '👍🏽');
        self::assertSelectorTextContains('.history-values', '🇩🇰');
    }

    public function testInvalidCsrfAndStaleRestoresNeverOverwriteTheCurrentDraft(): void
    {
        $this->login();
        $page = $this->page();
        $revision = self::getContainer()->get(RevisionQueries::class)->list('page', $page->id)[0];
        $this->browser->request('GET', $this->url($page->id));
        self::assertSelectorNotExists('#restore-preview');
        $page = self::getContainer()->get(PageEditor::class)->save($page->id, $page->version, 'Second draft', 'second', $this->document('Updated'));
        $this->browser->request('GET', $this->url($page->id).'?revision='.$revision->id);
        $this->browser->submitForm('Restore to draft', ['restore_revision[_token]' => 'invalid']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('[role="alert"]', 'could not be restored');
        self::assertSame(2, self::getContainer()->get(PageEditor::class)->get($page->id)->version);
        $crawler = $this->browser->request('GET', $this->url($page->id).'?revision='.$revision->id);
        $form = $crawler->selectButton('Restore to draft')->form();
        $latest = self::getContainer()->get(PageEditor::class)->save($page->id, $page->version, 'Newer draft', 'newer-draft', $this->document('Latest words'));
        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('[role="alert"]', 'draft changed');
        self::assertSame($latest->title, self::getContainer()->get(PageEditor::class)->get($page->id)->title);
        self::assertCount(3, self::getContainer()->get(RevisionQueries::class)->list('page', $page->id));
    }

    public function testRevisionFromAnotherPageCannotBeReadOrRestored(): void
    {
        $this->login();
        $first = $this->page();
        $revision = self::getContainer()->get(RevisionQueries::class)->list('page', $first->id)[0];
        $other = self::getContainer()->get(PageEditor::class)->save(bin2hex(random_bytes(16)), 0, 'Other page', 'other-page', $this->document('Other private body'));
        $this->browser->request('GET', $this->url($other->id).'?revision='.$revision->id);
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('POST', $this->url($other->id).'/'.$revision->id.'/restore');
        self::assertResponseStatusCodeSame(404);
        self::assertSame('Other page', self::getContainer()->get(PageEditor::class)->get($other->id)->title);
    }

    public function testPermanentDeletionThroughTheAdminFormsRemovesPageAndPostHistory(): void
    {
        $this->login();
        $page = $this->page();
        $post = self::getContainer()->get(PostEditor::class)->save($page->id, 0, 'Post', 'private-post', $this->document('Private post'));
        $history = self::getContainer()->get(RevisionRepository::class);
        self::assertCount(1, $history->forContent('page', $page->id));
        self::assertCount(1, $history->forContent('post', $post->id));

        $this->browser->request('GET', '/admin/pages/'.$page->id.'/delete');
        $this->browser->submitForm('Delete permanently');
        self::assertResponseRedirects('/admin/pages', 303);
        $history = self::getContainer()->get(RevisionRepository::class);
        self::assertSame([], $history->forContent('page', $page->id));
        self::assertCount(1, $history->forContent('post', $post->id));

        $this->browser->request('GET', '/admin/posts/'.$post->id.'/delete');
        $this->browser->submitForm('Delete permanently');
        self::assertResponseRedirects('/admin/posts', 303);
        self::assertSame([], self::getContainer()->get(RevisionRepository::class)->forContent('post', $post->id));
    }

    private function page(): EditorPage
    {
        return self::getContainer()->get(PageEditor::class)->save(
            bin2hex(random_bytes(16)), 0, 'Original title', 'original-url',
            $this->document('Private original body <script>alert("literal text")</script>'), false, false,
        );
    }

    private function url(string $id): string
    {
        return '/admin/history/page/'.$id;
    }
}
