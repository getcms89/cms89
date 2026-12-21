<?php

declare(strict_types=1);

namespace App\Tests\History\UI\Http;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Application\ManageSeries;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Application\PageQueries;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\History\Application\RevisionQueries;
use Cms89\Cms\History\Domain\RevisionRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class RevisionHistoryTest extends WebTestCase
{
    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
    }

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

    public function testInvalidCsrfAndStaleRestoresNeverOverwriteTheCurrentDraft(): void
    {
        $this->login();
        $page = $this->page();
        $revision = self::getContainer()->get(RevisionQueries::class)->list('page', $page->id)[0];
        $this->browser->request('GET', $this->url($page->id).'?revision='.$revision->id);
        $this->browser->submitForm('Restore to draft', ['restore_revision[_token]' => 'invalid']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('[role="alert"]', 'could not be restored');
        self::assertSame(1, self::getContainer()->get(PageEditor::class)->get($page->id)->version);
        $crawler = $this->browser->request('GET', $this->url($page->id).'?revision='.$revision->id);
        $form = $crawler->selectButton('Restore to draft')->form();
        $latest = self::getContainer()->get(PageEditor::class)->save($page->id, $page->version, 'Newer draft', 'newer-draft', $this->document('Latest words'));
        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('[role="alert"]', 'draft changed');
        self::assertSame($latest->title, self::getContainer()->get(PageEditor::class)->get($page->id)->title);
        self::assertCount(2, self::getContainer()->get(RevisionQueries::class)->list('page', $page->id));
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

    private function document(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }

    private function url(string $id): string
    {
        return '/admin/history/page/'.$id;
    }

    private function login(string $email = 'admin@example.test'): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $email, '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }
}
