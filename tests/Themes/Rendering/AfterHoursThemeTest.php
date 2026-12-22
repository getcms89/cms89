<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Application\PostQueries;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Contracts\VisitorRegistration;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;

final class AfterHoursThemeTest extends WebTestCase
{
    private KernelBrowser $browser;
    private EditorPage $homepage;
    private EditorPost $post;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        $taxonomy = self::getContainer()->get(ManageTaxonomy::class);
        $category = $taxonomy->save(null, 'category', 'Development', 'development');
        $tag = $taxonomy->save(null, 'tag', 'Symfony', 'symfony');
        $image = $this->image();
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(
            bin2hex(random_bytes(16)), 0, 'Building a useful CMS', 'building-a-useful-cms',
            $this->document(str_repeat('Useful software ', 200)), excerpt: 'A published introduction.',
            featuredImage: $image, taxonomyIds: [$category->id, $tag->id],
        );
        $this->post = $posts->publish($post->id, $post->version);
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'After hours home', 'after-hours-home', $this->cover($image), showTitle: false, showDate: false);
        $this->homepage = $pages->publish($page->id, $page->version);
        $site = self::getContainer()->get(SiteConfiguration::class);
        $site->save($site->get()->version, $this->homepage->id, [[
            'id' => str_repeat('a', 32), 'type' => 'url', 'target' => '/blog', 'label' => 'Writing', 'children' => [],
        ]]);
        $this->activate();
    }

    public function testPublishedHomepageKeepsItsEditableCoverAndUsesPublishedMetadataInTheWritingIndex(): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $privateCategory = self::getContainer()->get(ManageTaxonomy::class)->save(null, 'category', 'PRIVATE topic', 'private-topic');
        $posts->save($this->post->id, $this->post->version, 'PRIVATE working title', 'private-working-address', $this->document('Short private draft.'), taxonomyIds: [$privateCategory->id]);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme="after-hours"] .after-shell');
        self::assertSelectorExists('.after-shell[data-cover-style="photo"]');
        self::assertSelectorCount(1, 'main#main .after-home');
        self::assertSelectorCount(1, '.after-home h1');
        self::assertSelectorTextContains('.after-home h1', 'BEHIND');
        self::assertSelectorCount(2, '.after-home h1 br');
        self::assertSelectorExists('.after-home .composer-section[data-tone="accent"] .composer-columns[data-layout="two"]');
        self::assertSelectorExists('.after-home .composer-column img[alt="An electronic workbench"][fetchpriority="high"]:not([loading="lazy"])');
        self::assertSelectorExists('.after-home a[href="/blog/building-a-useful-cms"].composer-link-card');
        self::assertSelectorTextContains('.after-entry h2', 'Building a useful CMS');
        self::assertSelectorTextContains('.after-entry-meta a[href="/blog/category/development"]', 'Development');
        self::assertSelectorTextContains('.after-entry-time', '2 min read');
        self::assertSelectorNotExists('.after-entry-image, .after-entry .blog-excerpt, .theme-post-sidebar, .theme-content-sidebar, .theme-preview-error');
        self::assertSelectorTextNotContains('main', 'PRIVATE');
        // Registration is closed, so the header offers no account links: the footer is the owner's way in.
        self::assertSelectorNotExists('.after-header .after-account');
        self::assertSelectorTextContains('.after-footer-line .after-footer-account a[href="/login"]', 'Sign in');
        // Back to top returns to the header, not to the content below it.
        self::assertSelectorExists('.after-shell#after-top > .after-header');
        self::assertSelectorExists('.after-footer-base a.after-footer-top[href="#after-top"]');
        self::assertSelectorTextContains('.after-header .after-menu-toggle', 'Menu');
        self::assertSame($this->homepage->document, self::getContainer()->get(PageEditor::class)->get($this->homepage->id)->document);
        self::assertSame([], self::getContainer()->get(ThemeCatalog::class)->get('after-hours')->sidebars);
    }

    public function testTheFooterBandIntroducesTheSiteAndOffersItsContactLinksAsButtons(): void
    {
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, [
            'name' => 'Field Notes', 'tagline' => 'Notes from the workbench.', 'contactEmail' => 'hello@example.test',
            'socialLinks' => [['label' => 'Mastodon', 'url' => 'https://example.test/@notes']],
        ]);
        $crawler = $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.after-footer-intro .after-footer-brand', 'Field Notes');
        self::assertSelectorTextContains('.after-footer-intro .after-footer-tagline', 'Notes from the workbench.');
        self::assertSelectorExists('.after-footer-links .site-contact-links a[href="mailto:hello@example.test"]:not(.site-social-link)');
        self::assertSelectorExists('.after-footer-links .site-contact-links a.site-social-link[href="https://example.test/@notes"]');
        self::assertSelectorCount(1, '.after-footer .site-contact-links');
        self::assertSelectorCount(1, 'footer .rss-link[href="/feed.xml"]');
        // However many links follow, the name and tagline keep a readable column while the links wrap, and the email
        // button's white text sits on the deepened accent, darker still on hover, so any accent stays readable.
        $css = $this->themeStylesheets($crawler);
        self::assertStringContainsString('.after-footer-line { display:grid; grid-template-columns:minmax(min(16rem,100%),1fr) minmax(0,auto);', $css);
        self::assertStringContainsString('.site-contact-links a:not(.site-social-link) { color:#fff; background:var(--after-accent-deep);', $css);
        self::assertStringContainsString('.site-contact-links a:not(.site-social-link):hover { color:#fff; background:color-mix(in srgb,var(--after-accent-deep) 82%,black);', $css);

        // Without a tagline or links, the band keeps only the name and the small print.
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Field Notes', 'tagline' => '', 'contactEmail' => '', 'socialLinks' => []]);
        $this->browser->request('GET', '/');
        self::assertSelectorNotExists('.after-footer-tagline, .after-footer-links');
        self::assertSelectorExists('.after-footer-base .after-footer-top');
        self::assertSelectorCount(1, 'footer [data-privacy-links]');
    }

    public function testEachFeedRespectsItsOwnLayoutImagesExcerptsAndDates(): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $feed = static fn (array $settings): array => [
            'type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['showPagination' => false, ...$settings]],
        ];
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            $feed(['layout' => 'grid', 'columns' => 3, 'showImage' => true, 'showExcerpt' => true, 'showDate' => true]),
            $feed(['layout' => 'list', 'showImage' => false, 'showExcerpt' => false, 'showDate' => false]),
            $feed(['layout' => 'list', 'showImage' => true, 'showExcerpt' => true, 'showDate' => true]),
        ]];
        $saved = $pages->save($this->homepage->id, $this->homepage->version, $this->homepage->title, $this->homepage->slug, $document, showTitle: false, showDate: false);
        $pages->publish($saved->id, $saved->version);

        $crawler = $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        $feeds = $crawler->filter('.blog-feed');
        self::assertCount(3, $feeds);
        self::assertSame('grid', $feeds->eq(0)->attr('data-layout'));
        self::assertSame('3', $feeds->eq(0)->attr('data-columns'));
        foreach ([0, 2] as $index) {
            self::assertCount(1, $feeds->eq($index)->filter('.after-entry-image img[srcset]'));
            self::assertSame('A published introduction.', $feeds->eq($index)->filter('.blog-excerpt')->text());
            self::assertCount(1, $feeds->eq($index)->filter('.after-entry-meta time'));
        }
        self::assertSame('list', $feeds->eq(1)->attr('data-layout'));
        self::assertCount(0, $feeds->eq(1)->filter('.after-entry-image, .blog-excerpt, time'));
        self::assertSame('Building a useful CMS', $feeds->eq(1)->filter('h2')->text());
        self::assertSelectorNotExists('.theme-preview-error');
    }

    public function testSecondaryPageKeepsABalancedIntroductionWhenHomepageUsesThePoster(): void
    {
        $manager = self::getContainer()->get(ThemeManager::class);
        $state = $manager->saveSettings('after-hours', ['coverStyle' => 'poster'], $manager->state()->version);
        $manager->activate('after-hours', $state->version);
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'About the author', 'about-the-author', $this->homepage->document, showTitle: false, showDate: false);
        $pages->publish($page->id, $page->version);

        $this->browser->request('GET', '/about-the-author');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.after-page[data-introduction="photo"]:not(.after-home)');
        self::assertSelectorCount(1, 'main h1');
        self::assertSelectorExists('.after-page .composer-section[data-tone="accent"] img');
        self::assertSelectorNotExists('.theme-preview-error');

        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('.after-home[data-introduction="poster"]');
        self::assertSame($page->document, self::getContainer()->get(PageEditor::class)->get($page->id)->document);
    }

    public function testProfilePageKeepsASizedPortraitButtonRowsLabelsAndOneWayBack(): void
    {
        $gray = static fn (string $text): array => ['type' => 'text', 'text' => $text, 'marks' => [['type' => 'textColor', 'attrs' => ['tone' => 'gray']]]];
        $button = static fn (string $label, string $href, string $variant): array => ['type' => 'button', 'attrs' => ['label' => $label, 'href' => $href, 'variant' => $variant, 'align' => 'left']];
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'section', 'attrs' => ['tone' => 'accent', 'width' => 'wide', 'spacing' => 'compact'], 'content' => [
                ['type' => 'columns', 'attrs' => ['layout' => 'two'], 'content' => [
                    ['type' => 'column', 'content' => [
                        ['type' => 'paragraph', 'content' => [$gray('CV · Backend engineer')]],
                        ['type' => 'heading', 'attrs' => ['level' => 1], 'content' => [['type' => 'text', 'text' => 'Ada Example']]],
                        $button('Get in touch', '/blog', 'primary'),
                        $button('LinkedIn', 'https://www.linkedin.com/in/example/', 'secondary'),
                    ]],
                    ['type' => 'column', 'content' => [['type' => 'image', 'attrs' => [...$this->image(), 'width' => 46]]]],
                ]],
            ]],
            ['type' => 'section', 'attrs' => ['tone' => 'default', 'width' => 'wide', 'spacing' => 'compact'], 'content' => [
                ['type' => 'columns', 'attrs' => ['layout' => 'right-wide'], 'content' => [
                    ['type' => 'column', 'content' => [
                        ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Languages', 'marks' => [['type' => 'bold']]], ['type' => 'hardBreak'], $gray('Go · PHP')]],
                    ]],
                    ['type' => 'column', 'content' => [
                        ['type' => 'heading', 'attrs' => ['level' => 3], 'content' => [['type' => 'text', 'text' => 'Example Ltd', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://example.com/']]]]]],
                    ]],
                ]],
            ]],
        ]];
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Ada Example · CV', 'cv', $document, showTitle: false, showDate: false);
        $pages->publish($page->id, $page->version);

        $crawler = $this->browser->request('GET', '/cv');
        self::assertResponseIsSuccessful();
        // The theme hides the back link when breadcrumbs already lead home, so both must stay where it expects them.
        self::assertSelectorExists('.after-main > .public-breadcrumbs');
        self::assertSelectorExists('.after-main .after-page > .back-link');
        // An image the author sized keeps that width instead of the cropped 4:3 introduction frame.
        self::assertSelectorExists('.after-page[data-introduction="photo"] .composer-section[data-tone="accent"] .content-image[data-width="46"] img');
        self::assertSelectorExists('.composer-column > .composer-button[data-align="left"] + .composer-button[data-align="left"]');
        // Only a first paragraph holding nothing but gray text is a label; a skill line with a bold name is not.
        self::assertSelectorCount(1, '.composer-column > p:first-child > [data-text-color="gray"]:only-child');
        self::assertSelectorExists('.composer-column > p:first-child > strong + br + [data-text-color="gray"]');
        // A heading link to another site is marked as leaving it, so the theme can add its arrow.
        self::assertSelectorExists('.composer-column > h3 > a[href="https://example.com/"][data-external]');

        $css = $this->themeStylesheets($crawler);
        self::assertStringContainsString('.after-main:has(>.public-breadcrumbs) .back-link { display:none; }', $css);
        self::assertStringContainsString('.content-image:not([data-width]) .image-frame { width:100%; aspect-ratio:4/3;', $css);
        self::assertStringContainsString('.composer-button[data-align=left]+.composer-button[data-align=left] { display:inline-block;', $css);
        self::assertStringContainsString('>p:first-child:has(>[data-text-color=gray]:only-child) {', $css);
        self::assertStringContainsString(':is(h1,h2,h3,h4)>a[data-external]::after', $css);
        // A sized introduction image alone in its column is a round portrait.
        self::assertStringContainsString('.composer-column:has(>.content-image[data-width]:only-child)>.content-image .image-frame { aspect-ratio:1; border-radius:50%; background:conic-gradient(', $css);
    }

    public function testACvWrittenWithEverydaySectionsGetsCardsTilesATimelineAndACallToAction(): void
    {
        $text = static fn (string $text, array $marks = []): array => ['type' => 'text', 'text' => $text, 'marks' => $marks];
        $gray = static fn (string $value): array => $text($value, [['type' => 'textColor', 'attrs' => ['tone' => 'gray']]]);
        $paragraph = static fn (array ...$inline): array => ['type' => 'paragraph', 'content' => $inline];
        $heading = static fn (int $level, array ...$inline): array => ['type' => 'heading', 'attrs' => ['level' => $level], 'content' => $inline];
        $section = static fn (string $tone, array ...$content): array => ['type' => 'section', 'attrs' => ['tone' => $tone, 'width' => 'wide', 'spacing' => 'compact'], 'content' => $content];
        $columns = static fn (string $layout, array ...$columns): array => ['type' => 'columns', 'attrs' => ['layout' => $layout], 'content' => array_map(static fn (array $content): array => ['type' => 'column', 'content' => $content], $columns)];
        $stop = static fn (string $dates, string $company, string $tech): array => $columns('right-wide',
            [$paragraph($gray($dates)), $paragraph($gray('Paris'))],
            [
                $heading(3, $text($company)),
                $paragraph($text('Senior Backend Developer', [['type' => 'bold']])),
                ['type' => 'bulletList', 'content' => [['type' => 'listItem', 'content' => [$paragraph($text('Shipped a payments API.'))]]]],
                $paragraph($gray($tech)),
            ],
        );
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            $section('default',
                $paragraph($gray('At a glance')),
                $heading(2, $text('Backend work, '), $text('calmly done.', [['type' => 'textColor', 'attrs' => ['tone' => 'blue']]])),
                $columns('three',
                    [$heading(3, $text('APIs')), $paragraph($text('Payment and identity APIs.'))],
                    [$heading(3, $text('Migrations')), $paragraph($text('Production moves without downtime.'))],
                    [$heading(3, $text('Teams')), $paragraph($text('Reviews, mentoring, docs.'))],
                ),
                $columns('two',
                    [$paragraph($text('Backend', [['type' => 'bold']]), ['type' => 'hardBreak'], $gray('Go · PHP · PostgreSQL'))],
                    [$paragraph($text('Infrastructure', [['type' => 'bold']]), ['type' => 'hardBreak'], $gray('Docker · Kafka'))],
                ),
            ),
            $section('default',
                $paragraph($gray('Experience')),
                $heading(2, $text('Where I’ve worked.')),
                $stop('2026 – now', 'Example Ltd', 'Go · Vault'),
                ['type' => 'horizontalRule'],
                $stop('2021 – 2026', 'Sample Inc', 'Symfony · Kafka'),
            ),
            $section('subtle',
                $columns('left-wide',
                    [
                        ['type' => 'paragraph', 'attrs' => ['textAlign' => 'center'], 'content' => [$gray('Say hello')]],
                        $heading(2, $text('Let’s talk.')),
                        $paragraph($text('A backend problem worth a conversation?')),
                    ],
                    [['type' => 'button', 'attrs' => ['label' => 'Get in touch', 'href' => '/blog', 'variant' => 'primary', 'align' => 'left']]],
                ),
            ),
        ]];
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Curriculum vitae', 'curriculum-vitae', $document, showTitle: false, showDate: false);
        $pages->publish($page->id, $page->version);

        $crawler = $this->browser->request('GET', '/curriculum-vitae');
        self::assertResponseIsSuccessful();
        // Each component is recognised from this rendered markup, so the shapes it relies on must hold.
        self::assertSelectorExists('.rich-document h2 > [data-text-color="blue"]');
        self::assertSelectorCount(3, '.rich-document .composer-columns[data-layout="three"] > .composer-column > h3');
        self::assertSelectorCount(2, '.rich-document .composer-column > p > strong:first-child + br + [data-text-color="gray"]');
        $stops = $crawler->filter('.rich-document .composer-columns[data-layout="right-wide"]');
        self::assertCount(2, $stops);
        self::assertCount(1, $crawler->filter('.composer-section-inner > h2 + .composer-columns[data-layout="right-wide"]'));
        self::assertCount(1, $crawler->filter('.composer-columns[data-layout="right-wide"] + hr + .composer-columns[data-layout="right-wide"]'));
        // A stop's dates column holds nothing but paragraphs of gray text.
        foreach ($stops as $row) {
            self::assertInstanceOf(\DOMElement::class, $row);
            $dates = $row->firstElementChild;
            self::assertNotNull($dates);
            $tags = [];
            for ($child = $dates->firstElementChild; null !== $child; $child = $child->nextElementSibling) {
                $tags[] = $child->tagName;
            }
            self::assertSame(['p', 'p'], $tags);
            self::assertSame(2, (new Crawler($dates))->filter('p > [data-text-color="gray"]:only-child')->count());
        }
        self::assertCount(2, $crawler->filter('.composer-columns[data-layout="right-wide"] > .composer-column:last-child > h3 + p > strong'));
        self::assertCount(2, $crawler->filter('.composer-columns[data-layout="right-wide"] > .composer-column:last-child > ul > li'));
        self::assertCount(2, $crawler->filter('.composer-columns[data-layout="right-wide"] > .composer-column:last-child > p:last-child > [data-text-color="gray"]'));
        // The closing tinted section with a button is the page's last block, as the call-to-action band expects.
        self::assertCount(1, $crawler->filter('.rich-document > .composer-section:last-child[data-tone="subtle"] .composer-button > a[data-variant="primary"]'));
        // A label keeps the alignment its author chose.
        self::assertCount(1, $crawler->filter('.composer-section:last-child .composer-column > p[data-text-align="center"]:first-child > [data-text-color="gray"]:only-child'));

        $css = $this->themeStylesheets($crawler);
        self::assertStringContainsString(':is(h1,h2) [data-text-color] { padding-inline:.06em; background:linear-gradient(', $css);
        self::assertStringContainsString('.composer-columns[data-layout=three]:not(:has(>.composer-column>:is(.content-image,.content-gallery,.content-video,.composer-embed)))>.composer-column { padding:', $css);
        self::assertStringContainsString('.composer-column>p:has(>strong:first-child+br+[data-text-color=gray]) { display:grid;', $css);
        $timeline = '.composer-columns[data-layout=right-wide]:has(>.composer-column:first-child>p:first-child>[data-text-color=gray]):not(:has(>.composer-column:first-child>:not(p))):not(:has(>.composer-column:first-child>p>:not([data-text-color=gray],br)))';
        self::assertStringContainsString($timeline.' {', $css);
        self::assertStringContainsString(':is(h2,p)+'.$timeline, $css);
        // Only a divider between two stops is hidden; one after the whole timeline stays.
        self::assertStringContainsString($timeline.'+hr:has(+.composer-columns[data-layout=right-wide]) { display:none; }', $css);
        self::assertStringNotContainsString($timeline.'+hr {', $css);
        // In a tinted section the stop's card is lifted off the section, as the other cards are.
        self::assertStringContainsString('.composer-section:is([data-tone=subtle],[data-tone=accent]) '.$timeline.'>.composer-column:last-child { background:var(--after-surface-strong); }', $css);
        self::assertStringContainsString('.rich-document>.composer-section:not(:first-child):last-child:is([data-tone=subtle],[data-tone=accent]):has(.composer-button) { position:relative;', $css);
        // Focus stays visible on the band: an accent-colored ring would vanish into it.
        self::assertStringContainsString('.rich-document>.composer-section:not(:first-child):last-child:is([data-tone=subtle],[data-tone=accent]):has(.composer-button) a:focus-visible { outline-color:#fff; }', $css);
        // A centred or right-aligned label moves as a whole pill instead of staying at the left edge.
        self::assertStringContainsString(':is(.composer-section-inner,.composer-column)>p[data-text-align=center]:first-child:has(>[data-text-color=gray]:only-child) { margin-inline:auto; }', $css);
        self::assertStringContainsString(':is(.composer-section-inner,.composer-column)>p[data-text-align=right]:first-child:has(>[data-text-color=gray]:only-child) { margin-inline:auto 0; }', $css);
        self::assertStringContainsString('.composer-button>a[data-variant][data-external]::after', $css);
        self::assertStringContainsString('.after-shell .blog-feed[data-layout=grid] .after-entry { background:var(--after-surface);', $css);
        // No :has() argument holds another :has(), at any depth: browsers reject that and drop the whole rule.
        self::assertGreaterThan(0, preg_match_all('/:has(\((?:[^()]++|(?1))*+\))/', $css, $arguments));
        self::assertSame([], array_values(array_filter($arguments[1], static fn (string $argument): bool => str_contains($argument, ':has('))));
    }

    public function testAnIntroductionOnlyPageKeepsItsIntroductionAndOnlyALoneSizedImageBecomesARingedPortrait(): void
    {
        $text = static fn (string $text, array $marks = []): array => ['type' => 'text', 'text' => $text, 'marks' => $marks];
        $paragraph = static fn (array ...$inline): array => ['type' => 'paragraph', 'content' => $inline];
        $image = fn (int $width, string $caption = ''): array => ['type' => 'image', 'attrs' => [...$this->image(), 'width' => $width, 'caption' => $caption]];
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'section', 'attrs' => ['tone' => 'accent', 'width' => 'wide', 'spacing' => 'compact'], 'content' => [
                ['type' => 'columns', 'attrs' => ['layout' => 'two'], 'content' => [
                    ['type' => 'column', 'content' => [
                        $image(20),
                        ['type' => 'heading', 'attrs' => ['level' => 1], 'content' => [$text('Ada Example')]],
                        $paragraph($text('Backend engineer in Paris.')),
                        ['type' => 'button', 'attrs' => ['label' => 'Get in touch', 'href' => '/blog', 'variant' => 'primary', 'align' => 'left']],
                    ]],
                    // Inserting an image in the editor always leaves an empty paragraph after it.
                    ['type' => 'column', 'content' => [$image(46, 'Ada at a meetup'), $paragraph()]],
                ]],
            ]],
            $paragraph(),
        ]];
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Ada Example', 'ada', $document, showTitle: false, showDate: false);
        $pages->publish($page->id, $page->version);

        $crawler = $this->browser->request('GET', '/ada');
        self::assertResponseIsSuccessful();
        // Without the editor's empty closing paragraph, the introduction with its button is the first and last section at once.
        self::assertSelectorExists('.after-page[data-introduction="photo"] .rich-document > .composer-section:first-child:last-child[data-tone="accent"] .composer-button');
        // The caption is part of the figure, after the photo frame, and the logo shares its column with text.
        self::assertSelectorExists('.composer-column > .content-image[data-width="46"]:only-child > .image-frame + figcaption');
        self::assertSelectorExists('.composer-column > .content-image[data-width="20"]:not(:only-child)');

        $css = $this->themeStylesheets($crawler);
        // The call-to-action band never claims a page's first section, so the introduction keeps its own look.
        $band = ':last-child:is([data-tone=subtle],[data-tone=accent]):has(.composer-button)';
        self::assertGreaterThan(0, substr_count($css, $band));
        self::assertSame(substr_count($css, $band), substr_count($css, '>.composer-section:not(:first-child)'.$band));
        // Only the frame of a sized image alone in its column is ringed and rounded, so the caption stays below the circle.
        preg_match_all('/([^{}]+)\{([^{}]*)\}/', $css, $rules, \PREG_SET_ORDER);
        $round = array_filter($rules, static fn (array $rule): bool => str_contains($rule[1], '.content-image[data-width]') && str_contains($rule[2], 'border-radius:50%'));
        self::assertCount(2, $round);
        foreach ($round as [, $selector]) {
            self::assertStringContainsString('.composer-column:has(>.content-image[data-width]:only-child)>.content-image .image-frame', $selector);
        }
        // Three columns of photos are never painted as cards, in any section tone.
        $guard = ':not(:has(>.composer-column>:is(.content-image,.content-gallery,.content-video,.composer-embed)))';
        self::assertSame(substr_count($css, '[data-layout=three]'), substr_count($css, '[data-layout=three]'.$guard));
        // The band puts white text on the accent deepened to at most oklch 47% lightness, with the accent itself where
        // relative colors are unknown, so a pale accent stays readable; its text is solid white, never translucent.
        self::assertStringContainsString(':root { --after-accent-deep:var(--green); }', $css);
        self::assertStringContainsString('@supports (color:oklch(from red min(l,.47) c h)) { :root { --after-accent-deep:oklch(from var(--green) min(l,.47) c h); } }', $css);
        $bandRules = array_filter($rules, static fn (array $rule): bool => str_contains($rule[1], $band));
        self::assertNotSame([], $bandRules);
        foreach ($bandRules as [, , $declarations]) {
            self::assertStringNotContainsString('var(--green)', $declarations);
            self::assertDoesNotMatchRegularExpression('/(?<![-\w])color:#ffffff[0-9a-f]{2}/', $declarations);
        }
    }

    public function testArticleReadingToolsUsePublishedLinksAndRespectClosedRegistration(): void
    {
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, [
            'name' => 'Field Notes', 'tagline' => '', 'contactEmail' => 'hello@example.test', 'socialLinks' => [],
        ]);
        $posts = self::getContainer()->get(PostEditor::class);
        $posts->save($this->post->id, $this->post->version, 'Private revision', 'private-revision', $this->document('Draft.'));
        $posts->save(bin2hex(random_bytes(16)), 0, 'Private post', 'private-post', $this->document('Draft.'));
        $image = $this->image();
        $document = $this->document('A chart with supporting figures.');
        $document['content'][] = ['type' => 'image', 'attrs' => $image];
        $document['content'][] = ['type' => 'image', 'attrs' => [...$image, 'zoom' => false]];
        $other = $posts->save(bin2hex(random_bytes(16)), 0, 'Another subject', 'another-subject', $this->document('Other topic.'));
        $posts->publish($other->id, $other->version);
        $saved = $posts->save(bin2hex(random_bytes(16)), 0, 'Numbers', 'numbers', $document, taxonomyIds: $this->post->taxonomyIds, seo: ['title' => 'Numbers · Field Notes']);
        $posts->publish($saved->id, $saved->version);

        $this->browser->request('GET', '/blog/numbers');
        self::assertResponseIsSuccessful();
        self::assertPageTitleSame('Numbers · Field Notes');
        self::assertSelectorExists('.after-post[data-measure="comfortable"] [data-reading-article]');
        self::assertSelectorCount(1, 'a[data-image-zoom]');
        self::assertSelectorCount(2, '.post-related a');
        self::assertSelectorTextContains('.post-related a:first-of-type', 'Building a useful CMS');
        self::assertSelectorTextContains('.post-related a[href="/blog/building-a-useful-cms"]', 'Building a useful CMS');
        self::assertSelectorExists('.comment-signin a[href^="mailto:hello@example.test"]');
        self::assertSelectorNotExists('.comment-signin a[href*="register"]');

        self::getContainer()->get(VisitorRegistration::class)->choose(true, 0);
        $this->browser->request('GET', '/blog/numbers');
        self::assertSelectorExists('.comment-signin a[href="/register?_target_path=/blog/numbers%23comments"]');
        self::assertSelectorNotExists('.comment-signin a[href^="mailto:"]');
        $this->browser->clickLink('Create an account');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('input[name="registration[returnPath]"][value="/blog/numbers#comments"]');
    }

    public function testReadingTimeMatchesThePreviewWithoutADateOrCategory(): void
    {
        $this->login();
        $posts = self::getContainer()->get(PostEditor::class);
        $document = $this->document(str_repeat('Reading ', 401));
        $saved = $posts->save(bin2hex(random_bytes(16)), 0, 'Notes', 'notes', $document, showDate: false);
        $published = $posts->publish($saved->id, $saved->version);
        $posts->save($saved->id, $published->version, 'Notes', 'notes', $this->document('A shorter draft.'), showDate: false);

        $crawler = $this->browser->request('GET', '/admin/editor/posts/'.$saved->id);
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $this->browser->jsonRequest('POST', '/admin/editor/posts/preview', [
            'title' => 'Notes', 'document' => $document, 'showTitle' => true, 'showDate' => false,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.after-post-time', '3 min read');
        self::assertSelectorNotExists('.after-post-meta time, .after-post-category');

        $this->browser->request('GET', '/blog/notes');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.after-post-time', '3 min read');
        self::assertSelectorNotExists('.after-post-meta time, .after-post-category');
    }

    public function testPostDisplayChoicesAndTopicsDoNotRemoveTheCoreDiscussionForm(): void
    {
        $this->login();
        $this->browser->request('GET', '/blog/building-a-useful-cms');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.after-post h1', 'Building a useful CMS');
        self::assertSelectorExists('.after-post-heading time[datetime]');
        self::assertSelectorTextContains('.after-post-time', '2 min read');
        $published = self::getContainer()->get(PostQueries::class)->publishedBySlug('building-a-useful-cms');
        self::assertSelectorTextContains('.after-post-meta time', $published->publishedAt->format('F j, Y'));
        self::assertSelectorTextContains('.after-post-category[href="/blog/category/development"]', 'Development');
        self::assertSelectorTextContains('.after-post-topics', 'Development');
        self::assertSelectorTextContains('.after-post-topics', 'Symfony');
        self::assertSelectorCount(1, '#comments form.comment-form');
        self::assertSelectorCount(1, '#comments textarea');
        self::assertSelectorNotExists('.theme-post-sidebar, .theme-preview-error');
        self::assertSelectorTextContains('.after-footer-account a[href="/admin"]', 'Workspace');
        self::assertSelectorNotExists('.after-footer-account a[href="/login"]');

        $posts = self::getContainer()->get(PostEditor::class);
        $hidden = $posts->save(bin2hex(random_bytes(16)), 0, 'An internal title', 'quiet-story', $this->document('Let the article lead.'), showTitle: false, showDate: false);
        $posts->publish($hidden->id, $hidden->version);
        $this->browser->request('GET', '/blog/quiet-story');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.after-post-heading, .after-post h1');
        self::assertSelectorTextContains('.after-reading', 'Let the article lead.');
        self::assertSelectorCount(1, '#comments form.comment-form');

        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->saveSettings('after-hours', ['showTopics' => false], $manager->state()->version);
        $this->activate();
        $this->browser->request('GET', '/blog/building-a-useful-cms');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('.after-post-topics, .after-post-category');
        self::assertSelectorCount(1, '#comments form.comment-form');
    }

    public function testJournalIntroductionAndPaginationRemainEditablePageContent(): void
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $second = $posts->save(bin2hex(random_bytes(16)), 0, 'Another story', 'another-story', $this->document('Another published story.'));
        $posts->publish($second->id, $second->version);
        $document = ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'section', 'attrs' => ['tone' => 'default', 'width' => 'wide', 'spacing' => 'compact'], 'content' => [
                ['type' => 'columns', 'attrs' => ['layout' => 'two'], 'content' => [
                    ['type' => 'column', 'content' => [
                        $this->paragraph('BLOG / ARVI89'),
                        ['type' => 'heading', 'attrs' => ['level' => 1], 'content' => [['type' => 'text', 'text' => 'The journal.']]],
                    ]],
                    ['type' => 'column', 'content' => [$this->paragraph('Notes from what I am building and learning.')]],
                ]],
            ]],
            ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => [
                'layout' => 'grid', 'columns' => 3, 'pageSize' => 1, 'showPagination' => true,
            ]]],
        ]];
        $landing = new Page('Journal', 'blog', 'Journal introduction.', routeKey: 'blog.index');
        $landing->reviseDocument('Journal', 'blog', Document::fromArray($document));
        $landing->setDisplay(false, false);
        $landing->publish();
        self::getContainer()->get(PageRepository::class)->save($landing);
        $storedDocument = self::getContainer()->get(PageEditor::class)->get($landing->getId())->document;

        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, 'main h1');
        self::assertSelectorTextContains('.after-archive h1', 'The journal.');
        self::assertSelectorTextContains('.after-archive', 'Notes from what I am building and learning.');
        self::assertSelectorCount(1, '.after-entry');
        self::assertSelectorExists('.blog-pagination a[rel="next"][href="/blog?page=2"]');
        self::assertSelectorNotExists('.theme-preview-error');

        $this->browser->request('GET', '/blog?page=2');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.after-entry');
        self::assertSelectorTextContains('.after-archive h1', 'The journal.');
        self::assertSelectorTextContains('.blog-pagination', 'Page 2 of 2');
        self::assertSelectorExists('.blog-pagination a[rel="prev"]');
        self::assertSelectorNotExists('.blog-pagination a[rel="next"], .theme-preview-error');
        self::assertSame($storedDocument, self::getContainer()->get(PageEditor::class)->get($landing->getId())->document);
    }

    public function testEditorPreviewUsesTheHomepageCoverWithoutSavingOrPublishingItsDraft(): void
    {
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/editor/pages/'.$this->homepage->id);
        $config = json_decode($crawler->filter('[data-editor-config]')->attr('data-editor-config'), true, flags: JSON_THROW_ON_ERROR);
        $draft = $this->homepage->document;
        $draft['content'][0]['content'][0]['content'][0]['content'][2] = $this->paragraph('PRIVATE editor-only introduction.');
        $this->browser->jsonRequest('POST', '/admin/editor/preview', [
            'pageId' => $this->homepage->id, 'title' => $this->homepage->title,
            'document' => $draft, 'showTitle' => false, 'showDate' => false,
        ], ['HTTP_X_CSRF_TOKEN' => $config['csrf']]);
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.after-home');
        self::assertSelectorTextContains('.after-home', 'PRIVATE editor-only introduction.');
        self::assertSelectorExists('.after-home .composer-section[data-tone="accent"] .composer-columns[data-layout="two"]');
        self::assertSelectorNotExists('.theme-preview-error');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));

        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextNotContains('main', 'PRIVATE');
        self::assertSame($this->homepage->document, self::getContainer()->get(PageEditor::class)->get($this->homepage->id)->document);
        self::assertSame($this->homepage->version, self::getContainer()->get(PageEditor::class)->get($this->homepage->id)->version);
    }

    public function testSavedDesignPreviewStaysPrivateUntilApplyingWithoutRewritingTheHomepage(): void
    {
        $this->activate('evergreen');
        $this->login();
        $this->browser->request('GET', '/admin/appearance/after-hours/design');
        self::assertResponseIsSuccessful();
        $this->browser->submitForm('Save design', ['theme_design[wordmark]' => 'Arvi <builder>', 'theme_design[coverStyle]' => 'poster']);
        self::assertResponseRedirects('/admin/appearance/after-hours/design', 303);
        $this->browser->request('GET', '/?theme_preview=after-hours');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme-preview="after-hours"] .after-header');
        self::assertSelectorTextContains('.after-wordmark', 'Arvi <builder>');
        self::assertSelectorNotExists('.after-wordmark builder, .theme-preview-error');
        self::assertSelectorExists('.after-shell[data-cover-style="poster"]');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->request('GET', '/');
        self::assertSelectorExists('body[data-theme="evergreen"]');
        self::assertSelectorCount(1, 'footer [data-privacy-links]');
        self::assertSelectorNotExists('.after-shell');

        $this->browser->request('GET', '/admin/appearance/after-hours/design');
        $this->browser->submitForm('Activate theme');
        self::assertResponseRedirects('/admin/appearance', 303);
        $this->browser->request('GET', '/');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('body[data-theme="after-hours"] .after-shell');
        self::assertSelectorNotExists('.theme-preview-banner, .theme-preview-error');
        self::assertSelectorExists('.after-shell[data-cover-style="poster"]');
        $page = self::getContainer()->get(PageEditor::class)->get($this->homepage->id);
        self::assertSame($this->homepage->version, $page->version);
        self::assertSame($this->homepage->document, $page->document);
    }

    private function activate(string $theme = 'after-hours'): void
    {
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate($theme, $manager->state()->version);
    }

    /** The three After Hours stylesheets the page links to, as served. */
    private function themeStylesheets(Crawler $crawler): string
    {
        $styles = $crawler->filter('link[rel="stylesheet"][href*="/after-hours/"]')->each(static fn (Crawler $link): string => (string) $link->attr('href'));
        self::assertCount(3, $styles);
        $css = '';
        foreach ($styles as $href) {
            $this->browser->request('GET', $href);
            self::assertResponseIsSuccessful();
            $css .= $this->browser->getInternalResponse()->getContent();
        }

        return $css;
    }

    private function login(): void
    {
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
    }

    private function image(): array
    {
        $path = tempnam(sys_get_temp_dir(), 'after-hours-cover-');
        if (false === $path) {
            throw new \RuntimeException('Could not create a cover fixture.');
        }
        try {
            $image = imagecreatetruecolor(80, 60);
            imagepng($image, $path);
            imagedestroy($image);
            $asset = self::getContainer()->get(MediaLibrary::class)->upload($path, 'workbench.png');
        } finally {
            unlink($path);
        }

        return ['src' => '/media/images/'.$asset->id, 'alt' => 'An electronic workbench', 'naturalWidth' => 80, 'naturalHeight' => 60];
    }

    private function document(string $text): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [$this->paragraph($text)]];
    }

    private function paragraph(string $text): array
    {
        return ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]];
    }

    private function cover(array $image): array
    {
        return ['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'section', 'attrs' => ['tone' => 'accent', 'width' => 'wide', 'spacing' => 'compact'], 'content' => [
                ['type' => 'columns', 'attrs' => ['layout' => 'two'], 'content' => [
                    ['type' => 'column', 'content' => [
                        $this->paragraph('NOTES ON MAKING SOFTWARE'),
                        ['type' => 'heading', 'attrs' => ['level' => 1], 'content' => [
                            ['type' => 'text', 'text' => 'BEHIND'], ['type' => 'hardBreak'],
                            ['type' => 'text', 'text' => 'THE'], ['type' => 'hardBreak'],
                            ['type' => 'text', 'text' => 'BUILD.'],
                        ]],
                        $this->paragraph('I build for the web and write about the decisions behind it.'),
                        ['type' => 'button', 'attrs' => ['label' => 'Explore the journal', 'href' => '/blog']],
                    ]],
                    ['type' => 'column', 'content' => [
                        ['type' => 'image', 'attrs' => $image],
                        $this->paragraph('FEATURED / 01'),
                        ['type' => 'linkCard', 'attrs' => ['title' => 'Building a useful CMS', 'href' => '/blog/building-a-useful-cms']],
                    ]],
                ]],
            ]],
            ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Latest entries']]],
            ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list', 'showImage' => false, 'showExcerpt' => false, 'showPagination' => false]]],
        ]];
    }
}
