<?php

declare(strict_types=1);

namespace App\Tests\Site\Functional;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\Domain\PostRepository;
use Cms89\Cms\Blog\Infrastructure\Media\PostMediaReferences;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrinePostRepository;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Content\Infrastructure\Media\PageMediaReferences;
use Cms89\Cms\Content\Infrastructure\Persistence\DoctrinePageRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Contracts\PublishedUrlHistory;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class UrlRedirectsTest extends WebTestCase
{
    use CreatesDocuments;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
    }

    public function testDraftUrlEditsStayPrivateAndOldLinksGoStraightToLatestPublishedUrl(): void
    {
        $page = $this->page('original');
        $page = $this->revise($page, 'second');
        $this->browser->request('GET', '/original');
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/second');
        self::assertResponseStatusCodeSame(404);
        $page = $this->pages()->publish($page->id, $page->version);
        $this->redirect('/original', '/second');
        $page = $this->revise($page, 'latest');
        $page = $this->pages()->publish($page->id, $page->version);
        $this->redirect('/original', '/latest');
        $this->redirect('/second', '/latest');
        $this->redirect('/original?page=2&utm_source=letter', '/latest?page=2&utm_source=letter');
        // Nothing lives below an ordinary page, unlike the blog: a missing address below its old one stays missing.
        $this->browser->request('GET', '/original/team');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('HEAD', '/original');
        self::assertResponseRedirects('/latest', 301);
        $this->browser->request('POST', '/original');
        self::assertResponseStatusCodeSame(405);
    }

    public function testUnpublishAndDeletionDisableRedirectsAndRepublishingRestoresHistory(): void
    {
        $page = $this->page('before');
        $page = $this->revise($page, 'after');
        $page = $this->pages()->publish($page->id, $page->version);
        $page = $this->pages()->unpublish($page->id, $page->version);
        foreach (['/before', '/after'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseStatusCodeSame(404);
        }
        $page = $this->revise($page, 'returned');
        $page = $this->pages()->publish($page->id, $page->version);
        $this->redirect('/before', '/returned');
        $this->redirect('/after', '/returned');
        $repository = self::getContainer()->get(PageRepository::class);
        $repository->remove($repository->find($page->id));
        foreach (['/before', '/after', '/returned'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseStatusCodeSame(404);
        }
    }

    public function testAReusedUrlBelongsToItsNewContentAndDoesNotResurrectAnotherPagesAlias(): void
    {
        $first = $this->page('reused');
        $first = $this->revise($first, 'first-moved');
        $this->pages()->publish($first->id, $first->version);
        $second = $this->page('reused', 'A different page');
        $this->browser->request('GET', '/reused');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('main', 'A different page');
        $second = $this->pages()->unpublish($second->id, $second->version);
        $this->browser->request('GET', '/reused');
        self::assertResponseStatusCodeSame(404);
        $second = $this->revise($second, 'second-moved');
        $this->pages()->publish($second->id, $second->version);
        $this->redirect('/reused', '/second-moved');
        $this->browser->request('GET', '/first-moved');
        self::assertResponseIsSuccessful();
    }

    public function testReturningToAnOldSlugAvoidsLoopsAndHomepageAliasesUseTheCurrentCanonicalHome(): void
    {
        $page = $this->page('start');
        $page = $this->revise($page, 'changed');
        $page = $this->pages()->publish($page->id, $page->version);
        $page = $this->revise($page, 'start');
        $page = $this->pages()->publish($page->id, $page->version);
        $this->browser->request('GET', '/start');
        self::assertResponseIsSuccessful();
        $this->redirect('/changed', '/start');
        $settings = self::getContainer()->get(SiteConfiguration::class);
        $settings->save($settings->get()->version, $page->id, []);
        $this->redirect('/changed', '/');
        $settings = self::getContainer()->get(SiteConfiguration::class);
        $settings->save($settings->get()->version, null, []);
        $this->redirect('/changed', '/start');
    }

    public function testPostHistoryIsIndependentOfPagePathsAndTracksOnlyLivePostSlugs(): void
    {
        $this->page('story');
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'A story', 'story', $this->document('A published post'));
        $post = $posts->publish($post->id, $post->version);
        $post = $posts->save($post->id, $post->version, $post->title, 'new-story', $post->document);
        $this->browser->request('GET', '/blog/story');
        self::assertResponseIsSuccessful();
        $this->browser->request('GET', '/blog/new-story');
        self::assertResponseStatusCodeSame(404);
        $post = self::getContainer()->get(PostEditor::class)->publish($post->id, $post->version);
        $this->redirect('/blog/story', '/blog/new-story');
        $this->browser->request('GET', '/story');
        self::assertResponseIsSuccessful();
        self::getContainer()->get(PostEditor::class)->unpublish($post->id, $post->version);
        $this->browser->request('GET', '/blog/story');
        self::assertResponseStatusCodeSame(404);
    }

    public function testUrlOwnershipAndContentPublicationRollBackTogetherOnFailure(): void
    {
        $page = $this->page('atomic-before');
        $page = $this->revise($page, 'atomic-after');
        $container = self::getContainer();
        $em = $container->get(EntityManagerInterface::class);
        $connection = $em->getConnection();
        $history = $container->get(PublishedUrlHistory::class);
        $failing = $this->failingHistory($history);
        $before = $connection->fetchAllAssociative('SELECT * FROM site_url_history ORDER BY path');
        $entity = $container->get(PageRepository::class)->find($page->id);
        $entity->publish();
        try {
            (new DoctrinePageRepository($em, $container->get(PageMediaReferences::class), urls: $failing))->save($entity);
            self::fail('Failed URL history must roll back the publication.');
        } catch (UserFacingError $error) {
            self::assertSame('A publication failure.', $error->getMessage());
        }
        self::assertTrue($em->isOpen());
        self::assertSame('atomic-before', $connection->fetchOne('SELECT published_slug FROM content_pages WHERE id = ?', [$page->id]));
        self::assertSame($before, $connection->fetchAllAssociative('SELECT * FROM site_url_history ORDER BY path'));
        $restored = $this->pages()->get($page->id);
        self::assertSame('atomic-before', $restored->publishedSlug);
        self::assertSame($page->version, $restored->version);
        $retry = $this->pages()->publish($restored->id, $restored->version);
        self::assertSame('atomic-after', $retry->publishedSlug);
        $this->redirect('/atomic-before', '/atomic-after');
        $this->browser->request('GET', '/atomic-after');
        self::assertResponseIsSuccessful();
    }

    public function testPostPublicationCanBeReadAndRetriedImmediatelyAfterHistoryFailure(): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Atomic post', 'post-before', $this->document('A public post.'));
        $post = $posts->publish($post->id, $post->version);
        $post = $posts->save($post->id, $post->version, $post->title, 'post-after', $post->document);
        $container = self::getContainer();
        $em = $container->get(EntityManagerInterface::class);
        $connection = $em->getConnection();
        $before = $connection->fetchAllAssociative('SELECT * FROM site_url_history ORDER BY path');
        $entity = $container->get(PostRepository::class)->find($post->id);
        $entity->publish();
        try {
            (new DoctrinePostRepository($em, $container->get(PostMediaReferences::class), urls: $this->failingHistory($container->get(PublishedUrlHistory::class))))->save($entity);
            self::fail('Failed URL history must roll back the post publication.');
        } catch (UserFacingError $error) {
            self::assertSame('A publication failure.', $error->getMessage());
        }
        self::assertTrue($em->isOpen());
        self::assertSame('post-before', $connection->fetchOne('SELECT published_slug FROM blog_posts WHERE id = ?', [$post->id]));
        self::assertSame($before, $connection->fetchAllAssociative('SELECT * FROM site_url_history ORDER BY path'));
        $restored = $posts->get($post->id);
        self::assertSame('post-before', $restored->publishedSlug);
        self::assertSame($post->version, $restored->version);
        $retry = $posts->publish($restored->id, $restored->version);
        self::assertSame('post-after', $retry->publishedSlug);
        $this->redirect('/blog/post-before', '/blog/post-after');
        $this->browser->request('GET', '/blog/post-after');
        self::assertResponseIsSuccessful();
    }

    public function testNumericZeroSlugIsRememberedAndUnknownOrUnsafePathsDoNotRedirect(): void
    {
        $page = $this->page('0');
        $page = $this->revise($page, 'zero');
        $this->pages()->publish($page->id, $page->version);
        $this->redirect('/0', '/zero');
        foreach (['/unknown', '/media/files/missing.pdf', '/admin/not-a-page'] as $url) {
            $this->browser->request('GET', $url);
            self::assertResponseStatusCodeSame(404);
            self::assertFalse($this->browser->getResponse()->headers->has('Location'));
        }
    }

    private function failingHistory(PublishedUrlHistory $history): PublishedUrlHistory
    {
        return new class($history) implements PublishedUrlHistory {
            public function __construct(private PublishedUrlHistory $history)
            {
            }

            public function remember(string $path, string $targetType, string $targetId): void
            {
                $this->history->remember($path, $targetType, $targetId);
                throw new UserFacingError('A publication failure.');
            }
        };
    }

    private function page(string $slug, string $title = 'A published page'): EditorPage
    {
        $page = $this->pages()->save(bin2hex(random_bytes(16)), 0, $title, $slug, $this->document($title));

        return $this->pages()->publish($page->id, $page->version);
    }

    private function revise(EditorPage $page, string $slug): EditorPage
    {
        return $this->pages()->save($page->id, $page->version, $page->title, $slug, $page->document);
    }

    private function pages(): PageEditor
    {
        return self::getContainer()->get(PageEditor::class);
    }

    private function redirect(string $source, string $target): void
    {
        $this->browser->request('GET', $source);
        self::assertResponseRedirects($target, 301);
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
    }
}
