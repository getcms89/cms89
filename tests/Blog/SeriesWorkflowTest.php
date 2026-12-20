<?php

declare(strict_types=1);

namespace App\Tests\Blog;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\ManageSeries;
use Cms89\Cms\Blog\Application\SeriesQueries;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\UI\Twig\PostReading;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class SeriesWorkflowTest extends WebTestCase
{
    public function testStaleDeleteDoesNotRemoveAnEditedSeries(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $series = self::getContainer()->get(ManageSeries::class);
        $original = $series->save(null, 0, 'First', 'first', '');
        $em->getConnection()->update('blog_series', ['title' => 'New title', 'version' => 2], ['id' => $original['id']]);
        try {
            $series->remove($original['id'], $original['version']);
            self::fail('A stale delete must conflict.');
        } catch (\Cms89\Cms\Shared\Error\UserFacingError) {
            $em->clear();
            self::assertSame('New title', $series->find($original['id'])['title']);
        }
    }

    public function testNewPostsCannotInheritCommentsFromDeletedPosts(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $id = bin2hex(random_bytes(16));
        $em->persist(new \Cms89\Cms\Comments\Domain\Comment($id, bin2hex(random_bytes(16)), 'Reader', 'On the old post'));
        $em->flush();
        $this->expectException(\Cms89\Cms\Shared\Error\UserFacingError::class);
        $this->expectExceptionMessage('still has comments');
        self::getContainer()->get(PostEditor::class)->save($id, 0, 'Replacement', 'replacement', $this->doc());
    }

    private function doc(): array
    {
        return ['type' => 'doc', 'version' => 1, 'content' => array_map(static fn (string $text): array => ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => $text]]], ['Start', 'Start', 'Start 2', 'Start'])];
    }

    public function testSeriesUsesPublishedMembershipTitlesAndOrderAndAllThemesRenderReadingTools(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $series = self::getContainer()->get(ManageSeries::class);
        $posts = self::getContainer()->get(PostEditor::class);
        $group = $series->save(null, 0, 'Building a CMS', 'building-cms', 'A practical journey.');
        $one = $posts->save(bin2hex(random_bytes(16)), 0, 'First chapter', 'first-chapter', $this->doc(), reading: ['seriesId' => $group['id'], 'showToc' => true]);
        $two = $posts->save(bin2hex(random_bytes(16)), 0, 'Second chapter', 'second-chapter', $this->doc(), reading: ['seriesId' => $group['id'], 'showToc' => true]);
        $hidden = $posts->save(bin2hex(random_bytes(16)), 0, 'PRIVATE chapter', 'private-chapter', $this->doc(), reading: ['seriesId' => $group['id'], 'showToc' => true]);
        $browser->request('GET', '/blog/series/building-cms');
        self::assertResponseStatusCodeSame(404);
        $one = $posts->publish($one->id, $one->version);
        $two = $posts->publish($two->id, $two->version);
        $group = $series->save($group['id'], $group['version'], $group['title'], $group['slug'], $group['description'], [$two->id, $hidden->id, $one->id]);
        $two = $posts->save($two->id, $two->version, 'PRIVATE new title', 'private-new-slug', $this->doc(), reading: ['seriesId' => null, 'showToc' => false]);
        $browser->request('GET', '/blog/series/building-cms');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextNotContains('main', 'PRIVATE');
        $queries = self::getContainer()->get(SeriesQueries::class);
        self::assertSame([$two->id, $one->id], array_column($queries->bySlug('building-cms')['posts'], 'id'));
        self::assertSame(['title' => 'Second chapter', 'slug' => 'second-chapter'], $queries->navigation($group['id'], $one->id)['previous']);
        $themes = self::getContainer()->get(ThemeManager::class);
        foreach (self::getContainer()->get(ThemeCatalog::class)->installed() as $theme) {
            $themes->activate($theme->id, $themes->state()->version);
            $crawler = $browser->request('GET', '/blog/first-chapter');
            self::assertResponseIsSuccessful();
            self::assertCount(1, $crawler->filter('[aria-label="Post series"]'), $theme->id);
            self::assertCount(1, $crawler->filter('[aria-label="On this page"]'), $theme->id);
            self::assertSelectorExists('[rel="prev"][href="/blog/second-chapter"]');
            self::assertSelectorTextNotContains('main', 'PRIVATE');
            $ids = $crawler->filter('h2[id^="section-"]')->each(static fn ($node) => $node->attr('id'));
            self::assertCount(4, array_unique($ids));
            foreach ($crawler->filter('.post-toc a')->each(static fn ($node) => $node->attr('href')) as $link) {
                self::assertContains(substr($link, 1), $ids);
            }
        }
        $two = $posts->publish($two->id, $two->version);
        $browser->request('GET', '/blog/first-chapter');
        self::assertSelectorNotExists('[rel="prev"]');
        $browser->request('GET', '/blog/private-new-slug');
        self::assertSelectorNotExists('[aria-label="On this page"]');
        $posts->unpublish($one->id, $posts->get($one->id)->version);
        $browser->request('GET', '/blog/series/building-cms');
        self::assertResponseStatusCodeSame(404);
    }

    public function testTableOfContentsIsOptionalAndDoesNotMutateStoredDocuments(): void
    {
        self::bootKernel();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $reading = self::getContainer()->get(PostReading::class);
        $doc = $this->doc();
        $view = $reading->present($doc, ['showToc' => true]);
        self::assertCount(4, $view['outline']);
        self::assertCount(4, array_unique(array_column($view['outline'], 'anchor')));
        self::assertArrayNotHasKey('_anchor', $doc['content'][0]['attrs']);
        self::assertSame([], $reading->present($doc)['outline']);
    }

    public function testEditorsCanCreateAndArrangeSeriesWithCsrfAndVersionChecks(): void
    {
        $browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('series@example.test', 'test-password-123');
        $browser->request('GET', '/admin/posts/series');
        self::assertResponseRedirects('http://localhost/login');
        $browser->request('GET', '/login');
        $browser->submitForm('Sign in', ['_username' => 'series@example.test', '_password' => 'test-password-123']);
        $browser->request('GET', '/admin/posts/series/new');
        $browser->submitForm('Save series', ['series[title]' => 'My series', 'series[slug]' => 'my-series', 'series[description]' => 'Read in order.']);
        self::assertResponseStatusCodeSame(303);
        $browser->followRedirect();
        self::assertResponseIsSuccessful();
        $series = self::getContainer()->get(ManageSeries::class)->all()[0];
        $posts = self::getContainer()->get(PostEditor::class);
        $one = $posts->save(bin2hex(random_bytes(16)), 0, 'One', 'series-one', $this->doc(), reading: ['seriesId' => $series['id']]);
        $two = $posts->save(bin2hex(random_bytes(16)), 0, 'Two', 'series-two', $this->doc(), reading: ['seriesId' => $series['id']]);
        $browser->request('GET', '/admin/posts/series/'.$series['id'].'/edit');
        $browser->submitForm('Save series', ['series[order]' => $two->id.','.$one->id]);
        self::assertResponseStatusCodeSame(303);
        self::assertSame([$two->id, $one->id], array_map(static fn ($p) => $p->getId(), self::getContainer()->get(ManageSeries::class)->members($series['id'])));
        $browser->followRedirect();
        $browser->submitForm('Save series', ['series[version]' => '1']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('main', 'Reload it before saving');
        $browser->jsonRequest('POST', '/admin/editor/series-options', ['title' => 'Unprotected']);
        self::assertResponseStatusCodeSame(403);
        $browser->request('GET', '/admin/editor/posts/'.$one->id);
        $crawler = $browser->getCrawler();
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $browser->jsonRequest('POST', '/admin/editor/series-options', ['title' => 'Inline series'], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseStatusCodeSame(201);
    }
}
