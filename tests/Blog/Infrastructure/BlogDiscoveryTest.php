<?php

declare(strict_types=1);

namespace App\Tests\Blog\Infrastructure;

use App\Tests\Support\CreatesDocuments;
use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\BlogDiscovery;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

#[Group('database')]
final class BlogDiscoveryTest extends KernelTestCase
{
    use CreatesDocuments;

    private EntityManagerInterface $em;
    private BlogDiscovery $discovery;
    private PostEditor $editor;
    private ManageTaxonomy $taxonomy;
    private int $sequence = 0;

    protected function setUp(): void
    {
        self::bootKernel();
        $container = self::getContainer();
        $this->em = $container->get(EntityManagerInterface::class);
        TestDatabase::reset($this->em);
        $this->taxonomy = $container->get(ManageTaxonomy::class);
        $this->editor = $container->get(PostEditor::class);
        $this->discovery = $container->get(BlogDiscovery::class);
    }

    private function post(string $title, string $text = 'A published story.', string $excerpt = '', array $terms = [], bool $publish = true, bool $showDate = true): EditorPost
    {
        $id = str_pad(dechex(++$this->sequence), 32, '0', STR_PAD_LEFT);
        $post = $this->editor->save($id, 0, $title, 'story-'.$this->sequence, $this->document($text), showDate: $showDate, excerpt: $excerpt, taxonomyIds: $terms);

        return $publish ? $this->editor->publish($id, $post->version) : $post;
    }

    public function testRecentPostsUseOnlyLiveScalarSnapshotsInStableOrder(): void
    {
        $older = $this->post('Older story', str_repeat('Long story ', 50));
        $newer = $this->post('Latest story', 'Live text', 'A live excerpt', showDate: false);
        $this->post('Private draft', publish: false);
        $this->em->getConnection()->update('blog_posts', ['published_at' => '2026-01-01 00:00:00'], ['id' => $older->id]);
        $this->em->getConnection()->update('blog_posts', ['published_at' => '2026-02-01 00:00:00'], ['id' => $newer->id]);
        $this->editor->save($newer->id, $newer->version, 'Secret replacement', 'secret-replacement', $this->document('Private replacement'), excerpt: 'Private excerpt');
        $this->em->clear();

        $posts = $this->discovery->recent();
        self::assertSame(['Latest story', 'Older story'], array_column($posts, 'title'));
        self::assertSame('story-2', $posts[0]->slug);
        self::assertSame('A live excerpt', $posts[0]->excerpt);
        self::assertFalse($posts[0]->showDate);
        self::assertSame(220, mb_strlen($posts[1]->excerpt));
        self::assertFalse(property_exists($posts[0], 'document'));
        self::assertCount(1, $this->discovery->recent(1));
        $this->editor->unpublish($newer->id, $this->editor->get($newer->id)->version);
        self::assertSame(['Older story'], array_column($this->discovery->recent(), 'title'));
    }

    public function testCategoryCountsUseLiveAssignmentsAndCurrentNamesOnly(): void
    {
        $news = $this->taxonomy->save(null, 'category', 'News', 'news');
        $guides = $this->taxonomy->save(null, 'category', 'Guides', 'guides');
        $this->taxonomy->save(null, 'category', 'Unused', 'unused');
        $tag = $this->taxonomy->save(null, 'tag', 'Popular tag', 'popular-tag');
        $post = $this->post('First story', terms: [$news->id, $tag->id]);
        $this->post('Second story', terms: [$news->id]);
        $this->post('Private story', terms: [$guides->id], publish: false);
        $this->editor->save($post->id, $post->version, $post->title, $post->slug, $post->document, taxonomyIds: [$guides->id]);
        $renamed = $this->taxonomy->save($news->id, 'category', 'Announcements', 'announcements', $news->version);
        $this->em->clear();

        $categories = $this->discovery->categories();
        self::assertCount(1, $categories);
        self::assertSame($renamed->id, $categories[0]->id);
        self::assertSame('Announcements', $categories[0]->name);
        self::assertSame('announcements', $categories[0]->slug);
        self::assertSame(2, $categories[0]->count);
        $this->editor->publish($post->id, $this->editor->get($post->id)->version);
        self::assertSame(['Announcements', 'Guides'], array_column($this->discovery->categories(), 'name'));
        self::assertSame([1, 1], array_column($this->discovery->categories(), 'count'));
    }

    public function testSearchMatchesUnicodeLiveTitleExcerptAndTextWithoutLeakingDraftsOrWildcards(): void
    {
        $title = $this->post('Écriture on the Straße', 'A quiet story.');
        $this->post('Excerpt match', 'Other words', 'A bicycle adventure');
        $this->post('Body match', 'Save 100% of your notes with snake_case.');
        $this->post('A secret unpublished story', 'Private draft marker', publish: false);
        $this->editor->save($title->id, $title->version, 'Private replacement marker', 'private-replacement', $this->document('Draft-only words'), excerpt: 'Hidden excerpt');
        $this->em->clear();

        self::assertSame([$title->id], array_column($this->discovery->search('écriture')->items, 'id'));
        self::assertSame([$title->id], array_column($this->discovery->search('STRASSE')->items, 'id'));
        self::assertSame('Excerpt match', $this->discovery->search('BICYCLE')->items[0]->title);
        self::assertSame('Body match', $this->discovery->search('100%')->items[0]->title);
        self::assertSame('Body match', $this->discovery->search('snake_case')->items[0]->title);
        foreach (['private', 'draft-only', 'hidden excerpt', '%', '_', "' OR 1=1 --"] as $query) {
            $expected = in_array($query, ['%', '_'], true) ? 1 : 0;
            self::assertSame($expected, $this->discovery->search($query)->total, $query);
        }
        self::assertSame('Écriture on the Straße', $this->discovery->search('écriture')->items[0]->title);
        self::assertSame(0, $this->discovery->search(' ')->total);
        self::assertSame('bicycle adventure', $this->discovery->search('  bicycle   adventure ')->query);
    }

    public function testSearchPaginatesAndRejectsInvalidBounds(): void
    {
        for ($i = 0; $i < 13; ++$i) {
            $this->post('Needle '.$i);
        }
        $first = $this->discovery->search('needle');
        $second = $this->discovery->search('needle', 2);
        self::assertSame(13, $first->total);
        self::assertCount(10, $first->items);
        self::assertCount(3, $second->items);
        self::assertSame([], array_intersect(array_column($first->items, 'id'), array_column($second->items, 'id')));
        self::assertSame([], $this->discovery->search('needle', 3)->items);
        foreach ([
            fn () => $this->discovery->recent(0),
            fn () => $this->discovery->recent(11),
            fn () => $this->discovery->search(str_repeat('x', 101)),
            fn () => $this->discovery->search("word\0"),
            fn () => $this->discovery->search('needle', 0),
            fn () => $this->discovery->search('needle', 100001),
            fn () => $this->discovery->search('needle', perPage: 101),
        ] as $invalid) {
            try {
                $invalid();
                self::fail('Invalid discovery bounds must be rejected.');
            } catch (\InvalidArgumentException $error) {
                self::assertNotSame('', $error->getMessage());
            }
        }
    }
}
