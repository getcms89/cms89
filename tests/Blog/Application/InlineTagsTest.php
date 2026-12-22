<?php

declare(strict_types=1);

namespace App\Tests\Blog\Application;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\InlineTags;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Application\TaxonomyConflict;
use Cms89\Cms\Blog\Domain\TaxonomyTerm;
use Cms89\Cms\Blog\Infrastructure\Persistence\DoctrineTaxonomyRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Persistence\RetiredVersions;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;
use Symfony\Component\String\Slugger\AsciiSlugger;

final class InlineTagsTest extends KernelTestCase
{
    private EntityManager $em;
    private DoctrineTaxonomyRepository $repository;
    private InlineTags $tags;
    private ManageTaxonomy $manage;
    private LockFactory $locks;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->em = new EntityManager(TestDatabase::isolatedSqlite(':memory:'), self::getContainer()->get(EntityManagerInterface::class)->getConfiguration());
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $this->repository = new DoctrineTaxonomyRepository($this->em, new RetiredVersions($this->em->getConnection()));
        $this->locks = new LockFactory(new InMemoryStore());
        $this->tags = new InlineTags($this->repository, new AsciiSlugger('en'), $this->locks);
        $this->manage = new ManageTaxonomy($this->repository, $this->locks);
    }

    protected function tearDown(): void
    {
        $this->em->getConnection()->close();
        $this->em->close();
        parent::tearDown();
    }

    public function testCreateReusesCaseInsensitiveNormalizedNamesAndPreservesCustomSlugs(): void
    {
        $existing = $this->manage->save(null, 'tag', 'Web   Design', 'bespoke');
        $selected = $this->tags->create(" \tWEB \n design  ");
        self::assertSame($existing->id, $selected->id);
        self::assertSame('bespoke', $selected->slug);
        self::assertSame('Web Design', $selected->name);
        self::assertCount(1, $this->tags->search());
        $unicode = $this->tags->create("E\u{0301}criture");
        self::assertSame('Écriture', $unicode->name);
        self::assertSame($unicode->id, $this->tags->create('écriture')->id);
        self::assertSame($unicode->id, $this->tags->search('éCRIT')[0]->id);
        $german = $this->tags->create('Straße');
        self::assertSame($german->id, $this->tags->create('STRASSE')->id);
    }

    public function testLookupOnlyReturnsTagsAndTreatsSearchCharactersLiterally(): void
    {
        $this->manage->save(null, 'category', 'PHP', 'php');
        $php = $this->tags->create('PHP');
        $literal = $this->tags->create('100%_done!');
        $this->tags->create('100Xdone');
        self::assertSame([$php->id], array_column($this->tags->search('ph'), 'id'));
        self::assertSame([$literal->id], array_column($this->tags->search('%_'), 'id'));
        self::assertCount(2, $this->tags->search('', 2));
        self::assertSame([], $this->tags->search('not present'));
        foreach ($this->tags->search() as $item) {
            self::assertSame('tag', $item->type);
        }
    }

    public function testSlugCollisionsKeepNamesDistinctAndLeaveTheEntityManagerUsable(): void
    {
        $existing = $this->manage->save(null, 'tag', 'A custom name', 'c');
        $created = $this->tags->create('C++');
        $other = $this->tags->create('C#');
        self::assertSame('c-2', $created->slug);
        self::assertSame('c-3', $other->slug);
        self::assertNotSame($existing->id, $created->id);
        self::assertFalse($this->repository->insert(new TaxonomyTerm('tag', 'Duplicate slug', 'c')));
        self::assertTrue($this->em->isOpen());
        self::assertSame($created->id, $this->repository->find($created->id)->getId());
        $saved = $this->manage->save(null, 'category', 'After collision', 'after-collision');
        self::assertSame('category', $saved->type);
        $emoji = $this->tags->create('✨');
        self::assertMatchesRegularExpression('/^tag-[a-f0-9]{12}$/D', $emoji->slug);
        $long = $this->tags->create(str_repeat('a', 99).'!');
        self::assertLessThanOrEqual(100, strlen($long->slug));
    }

    public function testExistingDuplicateNamesReuseOneDeterministicallyWithoutChangingStoredTerms(): void
    {
        $first = new TaxonomyTerm('tag', 'Mixed Case', 'one');
        $second = new TaxonomyTerm('tag', 'mixed case', 'two');
        $this->repository->save($first);
        $this->repository->save($second);
        $selected = $this->tags->create('MIXED CASE');
        self::assertSame($first->getId(), $selected->id);
        self::assertCount(2, $this->tags->search('mixed case'));
    }

    public function testManualTagCreationUsesTheSameNameRules(): void
    {
        $existing = $this->tags->create('News');
        try {
            $this->manage->save(null, 'tag', ' NEWS ', 'another-news');
            self::fail('Manual creation should reject a duplicate normalized tag name.');
        } catch (UserFacingError $error) {
            self::assertStringContainsString('name is already in use', $error->getMessage());
        }
        $renamed = $this->manage->save($existing->id, 'tag', 'NEWS', 'news', $existing->version);
        self::assertSame($existing->id, $renamed->id);
        self::assertSame('NEWS', $renamed->name);
    }

    public function testCompetingWritesReturnAConflictBeforeChangingTheCatalog(): void
    {
        $lock = $this->locks->createLock('cms89.blog.tags.manage', 30, false);
        self::assertTrue($lock->acquire());
        try {
            $this->tags->create('Blocked');
            self::fail('A competing tag writer should receive a conflict.');
        } catch (TaxonomyConflict) {
            self::assertSame([], $this->tags->search());
        } finally {
            $lock->release();
        }
        self::assertSame('Blocked', $this->tags->create('Blocked')->name);
    }

    #[DataProvider('invalidNames')]
    public function testInvalidNamesDoNotCreateAnything(string $name): void
    {
        $this->expectException(UserFacingError::class);
        $this->tags->create($name);
    }

    public static function invalidNames(): iterable
    {
        yield [''];
        yield [" \t\n "];
        yield [str_repeat('a', 101)];
        yield ["zero\0byte"];
    }
}
