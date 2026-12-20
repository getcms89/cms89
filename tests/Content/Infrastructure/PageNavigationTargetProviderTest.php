<?php

declare(strict_types=1);

namespace App\Tests\Content\Infrastructure;

use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Infrastructure\Navigation\PageNavigationTargetProvider;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Routing\Generator\UrlGenerator;
use Symfony\Component\Routing\RequestContext;
use Symfony\Component\Routing\Route;
use Symfony\Component\Routing\RouteCollection;

final class PageNavigationTargetProviderTest extends KernelTestCase
{
    public function testPickerReadsPublishedSnapshotsAndDraftLabelsWithoutHydratingPages(): void
    {
        $configuration = ORMSetup::createConfig(true);
        $configuration->setUseSchemaEditorApi(true);
        $configuration->enableNativeLazyObjects(true);
        $configuration->setMetadataDriverImpl(new SimplifiedXmlDriver([
            dirname(__DIR__, 3).'/packages/cms/src/Content/Infrastructure/Persistence/Mapping' => 'Cms89\Cms\Content\Domain',
        ]));
        $db = DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]);
        $em = new EntityManager($db, $configuration);
        (new SchemaTool($em))->createSchema([$em->getClassMetadata(Page::class)]);

        $draft = new Page('Unpublished draft', 'draft', 'Private draft content.');
        $legacy = new Page('Published title', 'published-slug', 'Published plain text.');
        $legacy->publish();
        $legacy->revise('New draft title', 'new-draft-slug', 'Private edit.');
        $feature = new Page('Blog', 'blog', 'Published blog introduction.', routeKey: 'blog.index');
        $feature->publish();
        $incomplete = new Page('Private title', 'private-slug', 'Private content.');
        $incomplete->publish();
        foreach ([$draft, $legacy, $feature, $incomplete] as $page) {
            $em->persist($page);
        }
        $em->flush();
        $db->update('content_pages', ['updated_at' => '2026-11-28 10:00:00'], ['id' => $draft->getId()]);
        $db->update('content_pages', ['updated_at' => '2026-11-28 11:00:00', 'draft_document' => null, 'published_document' => null], ['id' => $legacy->getId()]);
        $db->update('content_pages', ['updated_at' => '2026-11-28 12:00:00'], ['id' => $feature->getId()]);
        $db->update('content_pages', ['updated_at' => '2026-11-28 09:00:00', 'published_title' => null, 'published_slug' => null], ['id' => $incomplete->getId()]);
        $em->clear();

        $routes = new RouteCollection();
        $routes->add('public_page', new Route('/{slug}'));
        $routes->add('admin_editor_edit', new Route('/admin/editor/pages/{id}'));
        $provider = new PageNavigationTargetProvider($em, new UrlGenerator($routes, new RequestContext()));
        $targets = $provider->all();
        [$featureTarget, $legacyTarget, $draftTarget, $incompleteTarget] = $targets;

        self::assertSame(0, $em->getUnitOfWork()->size());
        self::assertSame([$feature->getId(), $legacy->getId(), $draft->getId(), $incomplete->getId()], array_column($targets, 'id'));
        self::assertSame('/blog', $featureTarget->url);
        self::assertSame('Published title', $legacyTarget->label);
        self::assertSame('/published-slug', $legacyTarget->url);
        self::assertSame('/admin/editor/pages/'.$legacy->getId(), $legacyTarget->editUrl);
        self::assertSame('published', $legacyTarget->status);
        self::assertSame('Unpublished draft', $draftTarget->label);
        self::assertSame('draft', $draftTarget->status);
        self::assertNull($draftTarget->url);
        self::assertSame('Untitled page', $incompleteTarget->label);
        self::assertSame('published', $incompleteTarget->status);
        self::assertNull($incompleteTarget->url);

        self::assertEquals($legacyTarget, $provider->find($legacy->getId()));
        self::assertEquals($incompleteTarget, $provider->find($incomplete->getId()));
        $managed = $em->find(Page::class, $legacy->getId());
        $managed->unpublish();
        self::assertNull($provider->find($legacy->getId())->url, 'The public lookup still uses the managed entity.');
        self::assertNull($provider->find(str_repeat('0', 32)));
    }
}
