<?php

declare(strict_types=1);

namespace App\Tests\Blog\Functional;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Domain\Post;
use Cms89\Cms\Blog\Domain\PostRepository;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

#[Group('database')]
final class RssTest extends WebTestCase
{
    private const array DOCUMENT = ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph']]];

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
    }

    private function feed(string $path = '/feed.xml', array $headers = []): \SimpleXMLElement
    {
        $this->browser->request('GET', $path, server: $headers);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'application/rss+xml; charset=UTF-8');
        $rss = new \SimpleXMLElement($this->browser->getResponse()->getContent());
        self::assertSame('2.0', (string) $rss['version']);

        return $rss->channel;
    }

    public function testOnlyTheLatestTwentyLivePostsAreListedInOrder(): void
    {
        self::assertCount(0, $this->feed()->item);
        $posts = self::getContainer()->get(PostRepository::class);
        for ($i = 1; $i <= 22; ++$i) {
            $post = new Post(bin2hex(random_bytes(16)), 'Post '.$i, 'post-'.$i, self::DOCUMENT, "Text\n   here");
            if ($i <= 21) {
                $post->publish(new \DateTimeImmutable(sprintf('2025-11-%02d 07:00 UTC', $i)));
            }
            $posts->save($post);
        }
        $channel = $this->feed('/feed.xml?ignored=1');
        self::assertSame('http://localhost/feed.xml', (string) $channel->children('atom', true)->link->attributes()['href']);
        self::assertCount(20, $channel->item);
        self::assertSame('Post 21', (string) $channel->item[0]->title);
        self::assertSame('Fri, 21 Nov 2025 07:00:00 +0000', (string) $channel->item[0]->pubDate);
        self::assertSame('Text here', (string) $channel->item[0]->description);
        self::assertSame('Post 2', (string) $channel->item[19]->title);
    }

    public function testLiveSnapshotsRemainStableAndConditionalRequestsTrackPublication(): void
    {
        $post = new Post(bin2hex(random_bytes(16)), "Wind & solar\x0B <2026>", 'wind', self::DOCUMENT, 'Body', excerpt: 'A & B <img src=x> ]]>');
        $post->publish();
        $post->revise('Private title', 'solar', self::DOCUMENT, 'New body', true, true, 'New excerpt');
        self::getContainer()->get(PostRepository::class)->save($post);
        $channel = $this->feed();
        $item = $channel->item[0];
        self::assertSame('Wind & solar <2026>', (string) $item->title);
        self::assertSame('A &amp; B &lt;img src=x&gt; ]]&gt;', (string) $item->description);
        self::assertSame('http://localhost/blog/wind', (string) $item->link);
        self::assertSame((string) $channel->title, (string) $item->children('dc', true)->creator);
        self::assertSame('false', (string) $item->guid['isPermaLink']);
        self::assertNotEmpty((string) $item->guid);
        $response = $this->browser->getResponse();
        self::assertTrue($response->isCacheable());
        self::assertSame(60, $response->getMaxAge());
        self::assertNotNull($response->getEtag());
        $headers = ['HTTP_IF_NONE_MATCH' => $response->getEtag()];
        $this->browser->request('GET', '/feed.xml', server: $headers);
        self::assertResponseStatusCodeSame(304);
        self::assertSame('', $this->browser->getResponse()->getContent());

        $posts = self::getContainer()->get(PostRepository::class);
        $live = $posts->find($post->getId());
        $live->publish();
        $posts->save($live);
        $updated = $this->feed(headers: $headers)->item[0];
        self::assertSame((string) $item->guid, (string) $updated->guid);
        self::assertSame('http://localhost/blog/solar', (string) $updated->link);
        $posts = self::getContainer()->get(PostRepository::class);
        $live = $posts->find($post->getId());
        $live->unpublish();
        $posts->save($live);
        self::assertCount(0, $this->feed()->item);
    }

    public function testTermFeedsFilterByPublishedMembershipAndRequireAnExistingTermOfThatKind(): void
    {
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $news = $terms->save(null, 'category', 'News & notes', 'news');
        $tag = $terms->save(null, 'tag', 'Wind', 'wind');
        $posts = self::getContainer()->get(PostRepository::class);
        foreach ([$news, $tag] as $term) {
            $post = new Post(bin2hex(random_bytes(16)), $term->name, $term->slug, self::DOCUMENT, 'Body');
            $post->setTaxonomyIds([$term->id]);
            $post->publish();
            $post->setTaxonomyIds([$news->id, $tag->id]);
            $posts->save($post);
        }
        foreach ([$news, $tag] as $term) {
            $path = '/blog/'.$term->type.'/'.$term->slug;
            $channel = $this->feed($path.'/feed.xml');
            self::assertCount(1, $channel->item);
            self::assertSame($term->name, (string) $channel->item[0]->title);
            self::assertSame('http://localhost'.$path, (string) $channel->link);
            self::assertSame('http://localhost'.$path.'/feed.xml', (string) $channel->children('atom', true)->link->attributes()['href']);
            $this->browser->request('GET', $path);
            self::assertSelectorCount(2, 'link[rel="alternate"][type="application/rss+xml"]');
            self::assertSelectorExists('main .rss-link[href="http://localhost'.$path.'/feed.xml"]');
            self::assertSelectorExists('footer .rss-link[href="/feed.xml"]');
        }
        foreach (['/blog/category/wind/feed.xml', '/blog/tag/missing/feed.xml', '/blog/other/news/feed.xml'] as $path) {
            $this->browser->request('GET', $path);
            self::assertResponseStatusCodeSame(404);
        }
    }
}
