<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;

/** Evergreen and Mosaic give everyday sections the same friendly components and page furniture as After Hours, each in its own look. */
final class EvergreenAndMosaicThemesTest extends WebTestCase
{
    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
    }

    /** @return iterable<string, array{string, string, string, string, string}> */
    public static function themes(): iterable
    {
        // Theme, its id prefix, where breadcrumbs sit, the components' scope, and its introduction's scope.
        yield 'Evergreen' => ['evergreen', 'evergreen', '.evergreen-main', '.theme-evergreen .page-content', '.theme-evergreen .theme-page .page-content'];
        yield 'Mosaic' => ['mosaic', 'mosaic', '.mosaic-main-column', '.mosaic-shell .page-content', '.mosaic-shell .mosaic-page .page-content'];
    }

    #[DataProvider('themes')]
    public function testPhonesGetAMenuButtonAndEveryPageEndsOnAFooterBandWithContactButtonsBackToTopAndSignIn(string $theme, string $prefix, string $main, string $scope, string $introduction): void
    {
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->save($configuration->get()->version, null, [[
            'id' => str_repeat('a', 32), 'type' => 'url', 'target' => '/blog', 'label' => 'Writing', 'children' => [],
        ]]);
        $configuration->saveIdentity($configuration->get()->version, [
            'name' => 'Field Notes', 'tagline' => 'Notes from the workbench.', 'contactEmail' => 'hello@example.test',
            'socialLinks' => [['label' => 'Mastodon', 'url' => 'https://example.test/@notes']],
        ]);
        $this->publish('about', ['version' => 1, 'type' => 'doc', 'content' => [$this->paragraph($this->text('Hello.'))]]);
        $this->activate($theme);

        $crawler = $this->browser->request('GET', '/about');
        self::assertResponseIsSuccessful();
        // The Menu button controls the navigation that navigation.js folds away on phones; without the script it stays hidden.
        self::assertSelectorTextContains('button.'.$prefix.'-menu-toggle[data-navigation-toggle][aria-controls="'.$prefix.'-menu"][aria-expanded="false"][hidden]', 'Menu');
        self::assertSelectorExists('nav#'.$prefix.'-menu[data-site-navigation][data-collapsible-navigation] a[href="/blog"]');
        self::assertSelectorExists('script[src*="navigation.js"]');
        // The footer band: who this is, the contact links as buttons, then Back to top and the owner's way in.
        self::assertSelectorCount(1, 'footer.site-footer');
        self::assertSelectorCount(1, 'footer .rss-link[href="/feed.xml"]');
        self::assertSelectorTextContains('footer.site-footer .'.$prefix.'-footer-intro .'.$prefix.'-footer-brand', 'Field Notes');
        self::assertSelectorTextContains('.'.$prefix.'-footer-tagline', 'Notes from the workbench.');
        self::assertSelectorCount(1, '.site-contact-links');
        self::assertSelectorExists('.'.$prefix.'-footer-links .site-contact-links a[href="mailto:hello@example.test"]:not(.site-social-link)');
        self::assertSelectorExists('.'.$prefix.'-footer-links .site-contact-links a.site-social-link[href="https://example.test/@notes"]');
        self::assertSelectorExists('#'.$prefix.'-top');
        self::assertSelectorTextContains('.'.$prefix.'-footer-base a.'.$prefix.'-footer-top[href="#'.$prefix.'-top"]', 'Back to top');
        self::assertSelectorTextContains('.'.$prefix.'-footer-base .'.$prefix.'-footer-account a[href="/login"]', 'Sign in');
        // Breadcrumbs lead back already, so the separate back link is hidden; both stay where that rule expects them.
        self::assertSelectorExists($main.' > .public-breadcrumbs');
        self::assertSelectorExists($main.' .back-link');

        $css = $this->themeStylesheets($crawler, $theme);
        self::assertStringContainsString($main.':has(>.public-breadcrumbs) .back-link', $css);
        self::assertStringContainsString('.'.$prefix.'-navigation[data-navigation-enhanced][data-navigation-open="false"]', $css);
        self::assertStringContainsString('.'.$prefix.'-menu-toggle:not([hidden])', $css);
        // White text on the email button sits on the accent deepened for readability, darker still on hover.
        self::assertMatchesRegularExpression('/\.site-contact-links a:not\(\.site-social-link\) ?\{ ?color: ?#fff; ?background: ?var\(--'.$prefix.'-accent-deep\)/', $css);
        self::assertMatchesRegularExpression('/@supports \(color:oklch\(from red min\(l,\.4\d\) c h\)\) ?\{ ?:root ?\{ ?--'.$prefix.'-accent-deep: ?oklch\(from var\(--green\) min\(l,\.4\d\) c h\);?[^{}]*\} ?\}/', $css);

        // Without a tagline or links, the band keeps only the name and the small print.
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Field Notes', 'tagline' => '', 'contactEmail' => '', 'socialLinks' => []]);
        $this->browser->request('GET', '/about');
        self::assertSelectorNotExists('.'.$prefix.'-footer-tagline, .'.$prefix.'-footer-links, .site-contact-links');
        self::assertSelectorExists('.'.$prefix.'-footer-base .'.$prefix.'-footer-top');

        // Without a menu there is nothing to fold, so neither the button nor its script is sent.
        $configuration->save($configuration->get()->version, null, []);
        $this->browser->request('GET', '/about');
        self::assertSelectorNotExists('[data-navigation-toggle], [data-collapsible-navigation], script[src*="navigation.js"]');
    }

    #[DataProvider('themes')]
    public function testACvWrittenWithEverydaySectionsGetsTheThemesOwnComponents(string $theme, string $prefix, string $main, string $scope, string $introduction): void
    {
        $gray = fn (string $value): array => $this->text($value, [['type' => 'textColor', 'attrs' => ['tone' => 'gray']]]);
        $heading = static fn (int $level, array ...$inline): array => ['type' => 'heading', 'attrs' => ['level' => $level], 'content' => $inline];
        $section = static fn (string $tone, array ...$content): array => ['type' => 'section', 'attrs' => ['tone' => $tone, 'width' => 'wide', 'spacing' => 'compact'], 'content' => $content];
        $columns = static fn (string $layout, array ...$columns): array => ['type' => 'columns', 'attrs' => ['layout' => $layout], 'content' => array_map(static fn (array $content): array => ['type' => 'column', 'content' => $content], $columns)];
        $button = static fn (string $label, string $href, string $variant): array => ['type' => 'button', 'attrs' => ['label' => $label, 'href' => $href, 'variant' => $variant, 'align' => 'left']];
        $stop = fn (string $dates, string $company): array => $columns('right-wide',
            [$this->paragraph($gray($dates)), $this->paragraph($gray('Paris'))],
            [
                $heading(3, $this->text($company)),
                $this->paragraph($this->text('Senior Backend Developer', [['type' => 'bold']])),
                ['type' => 'bulletList', 'content' => [['type' => 'listItem', 'content' => [$this->paragraph($this->text('Shipped a payments API.'))]]]],
                $this->paragraph($gray('Go · Vault')),
            ],
        );
        $this->publish('cv', ['version' => 1, 'type' => 'doc', 'content' => [
            $section('accent', $columns('two',
                [
                    $this->paragraph($gray('CV · Backend engineer')),
                    $heading(1, $this->text('Ada Example')),
                    $button('Get in touch', '/blog', 'primary'),
                    $button('LinkedIn', 'https://www.linkedin.com/in/example/', 'secondary'),
                ],
                // Inserting an image in the editor always leaves an empty paragraph after it.
                [['type' => 'image', 'attrs' => [...$this->image(), 'width' => 46]], $this->paragraph()],
            )),
            $section('default',
                $this->paragraph($gray('At a glance')),
                $heading(2, $this->text('Backend work, '), $this->text('calmly done.', [['type' => 'textColor', 'attrs' => ['tone' => 'blue']]])),
                $columns('three',
                    [$heading(3, $this->text('APIs')), $this->paragraph($this->text('Payment and identity APIs.'))],
                    [$heading(3, $this->text('Migrations')), $this->paragraph($this->text('Production moves without downtime.'))],
                    [$heading(3, $this->text('Teams')), $this->paragraph($this->text('Reviews, mentoring, docs.'))],
                ),
                $columns('two',
                    [$this->paragraph($this->text('Backend', [['type' => 'bold']]), ['type' => 'hardBreak'], $gray('Go · PHP'))],
                    [$this->paragraph($this->text('Infrastructure', [['type' => 'bold']]), ['type' => 'hardBreak'], $gray('Docker · Kafka'))],
                ),
            ),
            $section('default',
                $this->paragraph($gray('Experience')),
                $heading(2, $this->text('Where I’ve worked.')),
                $stop('2026 – now', 'Example Ltd'),
                ['type' => 'horizontalRule'],
                $stop('2021 – 2026', 'Sample Inc'),
            ),
            $section('subtle', $columns('left-wide',
                [$heading(2, $this->text('Let’s talk.')), $this->paragraph($this->text('A backend problem worth a conversation?'))],
                [$button('Get in touch', '/blog', 'primary'), $button('Read my notes', 'http://www.localhost/blog', 'secondary'), $button('Archive', 'http://localhost/blog', 'secondary')],
            )),
            $this->paragraph(),
        ]]);
        $this->activate($theme);

        $crawler = $this->browser->request('GET', '/cv');
        self::assertResponseIsSuccessful();
        // The scopes the components are written for, around the introduction and the closing band they recognise.
        self::assertCount(1, $crawler->filter($introduction.' > .composer-section:first-child[data-tone="accent"] .composer-column > .content-image[data-width="46"]:only-child'));
        self::assertCount(3, $crawler->filter($scope.' > .composer-section:not(:first-child):last-child[data-tone="subtle"] .composer-button'));
        // Only the button to another site is marked as leaving it; full addresses of this site are not.
        self::assertCount(1, $crawler->filter('a.composer-button-link[data-external]'));
        self::assertCount(1, $crawler->filter('a.composer-button-link[href="https://www.linkedin.com/in/example/"][data-external]'));

        $css = $this->themeStylesheets($crawler, $theme);
        $timeline = '.composer-columns[data-layout=right-wide]:has(>.composer-column:first-child>p:first-child>[data-text-color=gray]):not(:has(>.composer-column:first-child>:not(p))):not(:has(>.composer-column:first-child>p>:not([data-text-color=gray],br)))';
        $cards = '.composer-columns[data-layout=three]:not(:has(>.composer-column>:is(.content-image,.content-gallery,.content-video,.composer-embed)))';
        $label = ':is(.composer-section-inner,.composer-column)>p:first-child:has(>[data-text-color=gray]:only-child)';
        $band = $scope.'>.composer-section:not(:first-child):last-child:is([data-tone=subtle],[data-tone=accent]):has(.composer-button)';
        // The introduction is a first Accent section that holds columns, as the README says.
        $intro = $introduction.'>.composer-section:first-child[data-tone=accent]:has(>.composer-section-inner>.composer-columns)';
        foreach ([
            $scope.' '.$label.' {',
            $scope.' :is(h1,h2) [data-text-color] {',
            $scope.' '.$cards.'>.composer-column {',
            $scope.' .composer-column>p:has(>strong:first-child+br+[data-text-color=gray]) { display:grid;',
            $scope.' '.$timeline.' {',
            $scope.' :is(h2,p)+'.$timeline.'>.composer-column:last-child::before {',
            $scope.' '.$timeline.'+hr:has(+.composer-columns[data-layout=right-wide]) { display:none; }',
            $scope.' .composer-button[data-align=left]+.composer-button[data-align=left] { display:inline-block;',
            $scope.' .composer-button>a[data-variant][data-external]::after {',
            $intro.' {',
            $intro.' .composer-column:has(>.content-image[data-width]:only-child)>.content-image .image-frame { aspect-ratio:1;',
            // Two equal columns lean toward the text, on whichever side the photo sits.
            $intro.' .composer-columns[data-layout=two]:where(:has(>.composer-column:first-child>.content-image)) { grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr); }',
            // The lead text is the column without the photo, on either side, and a row of cards keeps its own alignment.
            $intro.' .composer-columns:is([data-layout=two],[data-layout=left-wide],[data-layout=right-wide])>.composer-column:not(:has(>.content-image))>p:not(:first-child) {',
            $intro.' .composer-columns:is([data-layout=two],[data-layout=left-wide],[data-layout=right-wide]) { align-items:center; }',
            $band.' '.$cards.' { align-items:',
            // A photo turned a quarter is sized the other way round, so it fills its frame instead of spilling out.
            $intro.' .content-image:not([data-width]):is([data-rotation="90"],[data-rotation="270"]) .image-frame img { position:absolute;',
            $band.' {',
            $band.' a:focus-visible { outline-color:',
        ] as $rule) {
            self::assertStringContainsString($rule, $css);
        }
        // Only a divider between two stops is hidden; one after the whole timeline stays.
        self::assertStringNotContainsString($timeline.'+hr {', $css);
        // Three columns of photos are never painted as components, and the band never claims a page's first section.
        self::assertSame(substr_count($css, '[data-layout=three]'), substr_count($css, '[data-layout=three]:not(:has(>.composer-column>:is(.content-image,.content-gallery,.content-video,.composer-embed)))'));
        $closing = ':last-child:is([data-tone=subtle],[data-tone=accent]):has(.composer-button)';
        self::assertSame(substr_count($css, $closing), substr_count($css, '>.composer-section:not(:first-child)'.$closing));
        preg_match_all('/([^{}]+)\{([^{}]*)\}/', $css, $rules, \PREG_SET_ORDER);
        $declarations = static fn (string $selector): array => array_column(array_filter($rules, static fn (array $rule): bool => str_contains($rule[1], $selector)), 2);
        // The band's text is solid, never a translucent color that fades into it, however it is written.
        self::assertNotSame([], $declarations($band));
        foreach ($declarations($band) as $declaration) {
            self::assertDoesNotMatchRegularExpression('/(?<![-\w])color\s*:\s*(?:#(?:[0-9a-f]{4}|[0-9a-f]{8})\b|(?:rgb|hsl)a?\([^)]*(?:\/|,[^,)]*,[^,)]*,)|[^;]*transparent)/i', $declaration);
        }
        // Cards, tiles and stops placed in the band take its colors instead of keeping their light surfaces.
        $tokens = $declarations($band.'>.composer-section-inner');
        self::assertCount(1, $tokens);
        foreach (['--ink:', '--muted:', '--line:', '--'.$prefix.'-surface:'] as $token) {
            self::assertStringContainsString($token, implode('', $tokens));
        }
        // Other column layouts in the introduction keep their own proportions, and its photo frames clip their photo.
        foreach ($declarations($intro) as $declaration) {
            self::assertStringNotContainsString('overflow:visible', $declaration);
        }
        foreach (array_filter($rules, static fn (array $rule): bool => str_contains($rule[1], $intro) && 1 === preg_match('/grid-template-columns:minmax\(0,[.\d]+fr\) minmax/', $rule[2])) as [, $selector]) {
            self::assertStringContainsString('.composer-columns[data-layout=two]', $selector);
        }
        self::assertStringNotContainsString($intro.' .composer-column:first-child>p', $css);
        // Long dates wrap inside their column instead of spilling out of it.
        foreach ($declarations($timeline) as $declaration) {
            self::assertStringNotContainsString('nowrap', $declaration);
        }
        // No :has() argument holds another :has(), at any depth: browsers reject that and drop the whole rule.
        self::assertGreaterThan(0, preg_match_all('/:has(\((?:[^()]++|(?1))*+\))/', $css, $arguments));
        self::assertSame([], array_values(array_filter($arguments[1], static fn (string $argument): bool => str_contains($argument, ':has('))));
    }

    public function testEvergreenSurfacesFollowThePaperSoADarkPaletteStaysReadable(): void
    {
        $this->publish('about', ['version' => 1, 'type' => 'doc', 'content' => [$this->paragraph($this->text('Hello.'))]]);
        $this->activate('evergreen');
        $css = $this->themeStylesheets($this->browser->request('GET', '/about'), 'evergreen');

        // Cards, tiles, chips and footer buttons sit a step lighter than the paper the owner chose, never on a
        // fixed white that light text would vanish into; older browsers lean slightly toward the text color.
        self::assertGreaterThan(0, preg_match_all('/--evergreen-surface:\s*([^;}]+)/', $css, $surfaces));
        self::assertSame([], array_values(array_filter($surfaces[1], static fn (string $value): bool => str_contains($value, 'white'))));
        self::assertContains('oklch(from var(--paper) min(1,calc(l + .06)) calc(c * .5) h)', array_map('trim', $surfaces[1]));
        self::assertContains('color-mix(in srgb,var(--paper) 94%,var(--ink))', array_map('trim', $surfaces[1]));
        // Shadows are tinted dark with any palette, not with the text color, which is light on a dark palette.
        self::assertDoesNotMatchRegularExpression('/box-shadow:[^;}]*var\(--ink\)/', $css);
    }

    public function testMosaicPostGridsInASectionStillShowOneStoryPerRowOnPhones(): void
    {
        $this->publish('about', ['version' => 1, 'type' => 'doc', 'content' => [$this->paragraph($this->text('Hello.'))]]);
        $this->activate('mosaic');
        $css = $this->themeStylesheets($this->browser->request('GET', '/about'), 'mosaic');

        // The section-width rule for three-column grids outranks the theme's phone rule, so phones restate it after it.
        $sectionRule = strpos($css, '@container (max-width:640px) {'."\n".'    .mosaic-shell .page-content .blog-feed[data-layout=grid][data-columns="3"] .blog-posts');
        $phoneRule = strpos($css, '@media (max-width:520px) {'."\n".'    .mosaic-shell .page-content .blog-feed[data-layout=grid][data-columns] .blog-posts { grid-template-columns:minmax(0,1fr); }');
        self::assertIsInt($sectionRule);
        self::assertIsInt($phoneRule);
        self::assertGreaterThan($sectionRule, $phoneRule);
    }

    public function testMosaicClosingBandSetsThreeColumnsAsAWallOfTilesInTheAccent(): void
    {
        $this->publish('about', ['version' => 1, 'type' => 'doc', 'content' => [$this->paragraph($this->text('Hello.'))]]);
        $this->activate('mosaic');
        $css = $this->themeStylesheets($this->browser->request('GET', '/about'), 'mosaic');

        $band = '.mosaic-shell .page-content>.composer-section:not(:first-child):last-child:is([data-tone=subtle],[data-tone=accent]):has(.composer-button)';
        $tiles = $band.' .composer-columns[data-layout=three]:not(:has(>.composer-column>:is(.content-image,.content-gallery,.content-video,.composer-embed)))';
        foreach ([
            // Tiles of equal height on narrow grout, the first in the accent deepened for white text, buttons at the foot.
            $tiles.' { align-items:stretch; gap:8px; }',
            $tiles.'>.composer-column:first-child { background:var(--mosaic-accent-deep); }',
            $tiles.'>.composer-column>.composer-button:not(.composer-button+.composer-button) { margin-top:auto;',
            // Skill tiles right after the row join the same wall.
            $tiles.':has(+.composer-columns>.composer-column>p>strong:first-child+br+[data-text-color=gray]) { margin-bottom:8px; }',
        ] as $rule) {
            self::assertStringContainsString($rule, $css);
        }
        // Too narrow for three across, the first tile stands tall beside the other two; phones stack them as usual.
        self::assertMatchesRegularExpression('/@container \(min-width:421px\) and \(max-width:640px\) \{[^@]*'.preg_quote($tiles.'>.composer-column:first-child { grid-row:span 2;', '/').'/', $css);
        // On the dark band and footer the accent is mixed mostly with cream, so it follows the owner's accent and
        // stays readable whatever it is.
        self::assertStringContainsString('--mosaic-accent-light:color-mix(in srgb,var(--mosaic-accent) 35%,#fff6e8);', $css);
        self::assertStringContainsString('.mosaic-footer{--ink:#fff6e8;--paper:#292420;--muted:#cebdab;--green:var(--mosaic-accent-light);', $css);
        preg_match_all('/([^{}]+)\{([^{}]*)\}/', $css, $rules, \PREG_SET_ORDER);
        $inner = array_values(array_filter($rules, static fn (array $rule): bool => str_ends_with(trim($rule[1]), $band.'>.composer-section-inner')));
        self::assertCount(1, $inner);
        self::assertStringContainsString('--green:var(--mosaic-accent-light);', $inner[0][2]);
        self::assertStringNotContainsString('#ffb89c', $css);
    }

    private function activate(string $theme): void
    {
        $manager = self::getContainer()->get(ThemeManager::class);
        $manager->activate($theme, $manager->state()->version);
    }

    /** @param array<string, mixed> $document */
    private function publish(string $slug, array $document): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, ucfirst($slug), $slug, $document, showTitle: false, showDate: false);
        $pages->publish($page->id, $page->version);
    }

    /** The theme's stylesheets the page links to, as served. */
    private function themeStylesheets(Crawler $crawler, string $theme): string
    {
        $styles = $crawler->filter('link[rel="stylesheet"][href*="/'.$theme.'/"]')->each(static fn (Crawler $link): string => (string) $link->attr('href'));
        self::assertNotSame([], $styles);
        $css = '';
        foreach ($styles as $href) {
            $this->browser->request('GET', $href);
            self::assertResponseIsSuccessful();
            $css .= $this->browser->getInternalResponse()->getContent();
        }

        return $css;
    }

    /** @return array<string, mixed> */
    private function image(): array
    {
        $path = tempnam(sys_get_temp_dir(), 'theme-portrait-');
        if (false === $path) {
            throw new \RuntimeException('Could not create a portrait fixture.');
        }
        try {
            $image = imagecreatetruecolor(60, 60);
            imagepng($image, $path);
            imagedestroy($image);
            $asset = self::getContainer()->get(MediaLibrary::class)->upload($path, 'portrait.png');
        } finally {
            unlink($path);
        }

        return ['src' => '/media/images/'.$asset->id, 'alt' => 'Ada at a meetup', 'naturalWidth' => 60, 'naturalHeight' => 60];
    }

    /**
     * @param list<array<string, mixed>> $marks
     *
     * @return array<string, mixed>
     */
    private function text(string $text, array $marks = []): array
    {
        return ['type' => 'text', 'text' => $text, 'marks' => $marks];
    }

    /**
     * @param array<string, mixed> ...$inline
     *
     * @return array<string, mixed>
     */
    private function paragraph(array ...$inline): array
    {
        return [] === $inline ? ['type' => 'paragraph'] : ['type' => 'paragraph', 'content' => $inline];
    }
}
