<?php

declare(strict_types=1);

namespace App\Tests\Themes\Application;

use Cms89\Cms\Blog\Application\BlogDiscovery;
use Cms89\Cms\Blog\Contracts\DiscoveredPost;
use Cms89\Cms\Blog\Contracts\PostSearchResults;
use Cms89\Cms\Blog\Infrastructure\Themes\BlogThemePreviewTargets;
use Cms89\Cms\Content\Contracts\PageMissing;
use Cms89\Cms\Content\Contracts\PublishedPage;
use Cms89\Cms\Content\Contracts\PublishedPages;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Infrastructure\Themes\PageThemePreviewTargets;
use Cms89\Cms\Site\Contracts\SiteNavigation;
use Cms89\Cms\Themes\Application\AvailableThemePreviews;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Routing\Generator\UrlGenerator;
use Symfony\Component\Routing\RequestContext;
use Symfony\Component\Routing\Route;
use Symfony\Component\Routing\RouteCollection;

final class PublishedThemePreviewsTest extends KernelTestCase
{
    public function testPagesUsePublishedScalarSnapshotsWithACapAndNoDuplicateHomepageOrFeaturePage(): void
    {
        self::bootKernel();
        $em = new EntityManager(
            DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]),
            self::getContainer()->get(EntityManagerInterface::class)->getConfiguration(),
        );
        try {
            (new SchemaTool($em))->createSchema($em->getMetadataFactory()->getAllMetadata());
            for ($number = 1; $number <= 12; ++$number) {
                $page = new Page('Published page '.$number, 'page-'.$number, 'Public content', str_pad(dechex($number), 32, '0', STR_PAD_LEFT));
                $page->publish();
                if (11 === $number) {
                    $page->revise('Private replacement', 'private-replacement', 'Secret content');
                }
                $em->persist($page);
            }
            $em->persist(new Page('Private draft', 'private-draft', 'Private content'));
            $blog = new Page('Blog', 'blog', 'Archive introduction', routeKey: 'blog.index');
            $blog->publish();
            $em->persist($blog);
            $em->flush();
            $em->clear();

            $provider = new PageThemePreviewTargets($em->getConnection(), $this->site(str_pad('c', 32, '0', STR_PAD_LEFT)), $this->urls());
            $registry = new AvailableThemePreviews($this->urls(), [$provider]);
            $targets = $registry->all();
            self::assertCount(11, $targets);
            self::assertSame('home', $targets[0]->id);
            self::assertSame('/cms/', $targets[0]->url);
            self::assertSame('Page: Published page 11', $targets[1]->label);
            self::assertSame('/cms/page-11', $targets[1]->url);
            self::assertSame('page-'.str_pad('2', 32, '0', STR_PAD_LEFT), $targets[10]->id);
            self::assertNotContains('Page: Published page 12', array_column($targets, 'label'));
            self::assertNotContains('Page: Blog', array_column($targets, 'label'));
            self::assertStringNotContainsString('Private', implode(' ', array_column($targets, 'label')));
        } finally {
            $em->close();
            $em->getConnection()->close();
        }
    }

    public function testBlogArchiveHasItsOwnDestinationAndKeepsPostDestinations(): void
    {
        $pages = $this->pages($this->archive());
        $targets = (new BlogThemePreviewTargets($this->posts(), $pages, $this->site(null), $this->urls()))->targets();

        self::assertSame(['blog-index', 'post-story'], array_column($targets, 'id'));
        self::assertSame(['Blog: Published journal', 'Post: Published story'], array_column($targets, 'label'));
        self::assertSame(['/cms/blog', '/cms/blog/published-story'], array_column($targets, 'url'));
    }

    public function testBlogHomepageIsNotDuplicatedAndUnpublishedArchiveIsOmitted(): void
    {
        $archive = $this->archive();
        foreach ([$this->pages($archive), $this->pages(null)] as $pages) {
            $targets = (new BlogThemePreviewTargets($this->posts(), $pages, $this->site($archive->id), $this->urls()))->targets();
            self::assertSame(['post-story'], array_column($targets, 'id'));
        }
    }

    private function urls(): UrlGenerator
    {
        $routes = new RouteCollection();
        $routes->add('cms89_home', new Route('/'));
        $routes->add('public_page', new Route('/{slug}'));
        $routes->add('blog_index', new Route('/blog'));
        $routes->add('blog_post', new Route('/blog/{slug}'));

        return new UrlGenerator($routes, new RequestContext('/cms'));
    }

    private function site(?string $home): SiteNavigation
    {
        return new class($home) implements SiteNavigation {
            public function __construct(private readonly ?string $home)
            {
            }

            public function homepageId(): ?string
            {
                return $this->home;
            }

            public function primary(string $homeUrl = '/', bool $includeBreadcrumbOnly = false): array
            {
                return [];
            }
        };
    }

    private function posts(): BlogDiscovery
    {
        return new class implements BlogDiscovery {
            public function related(\Cms89\Cms\Blog\Application\PublishedPost $post): array
            {
                throw new \LogicException('Preview destinations do not query related posts.');
            }

            public function recent(int $limit = 5): array
            {
                self::assertLimit($limit);

                return [new DiscoveredPost('story', 'Published story', 'published-story', '', '2026-01-01 12:00:00', true)];
            }

            private static function assertLimit(int $limit): void
            {
                if (10 !== $limit) {
                    throw new \LogicException('Preview destinations should request ten posts.');
                }
            }

            public function categories(): array
            {
                throw new \LogicException('Preview destinations do not query categories.');
            }

            public function search(string $query, int $page = 1, int $perPage = 10): PostSearchResults
            {
                throw new \LogicException('Preview destinations do not search.');
            }
        };
    }

    private function archive(): PublishedPage
    {
        return new PublishedPage(str_repeat('a', 32), 'Published journal', 'blog', '', [], new \DateTimeImmutable(), routeKey: 'blog.index');
    }

    private function pages(?PublishedPage $archive): PublishedPages
    {
        return new class($archive) implements PublishedPages {
            public function __construct(private readonly ?PublishedPage $archive)
            {
            }

            public function byId(string $id): PublishedPage
            {
                throw new \LogicException('Preview destinations should look up the feature page.');
            }

            public function bySlug(string $slug): PublishedPage
            {
                throw new \LogicException('Preview destinations should look up the feature page.');
            }

            public function byRouteKey(string $key): PublishedPage
            {
                if ('blog.index' !== $key) {
                    throw new \LogicException('Unexpected feature page.');
                }

                return $this->archive ?? throw new PageMissing();
            }
        };
    }
}
