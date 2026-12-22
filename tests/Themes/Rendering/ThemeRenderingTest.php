<?php

declare(strict_types=1);

namespace App\Tests\Themes\Rendering;

use Cms89\Cms\Site\Contracts\SiteIdentity;
use Cms89\Cms\Site\Contracts\SiteIdentityProvider;
use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Cms89\Cms\Themes\Application\ThemeSidebarAssignments;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Contracts\CurrentTheme;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeCatalog;
use Cms89\Cms\Themes\Contracts\ThemeDesign;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Cms89\Cms\Themes\Contracts\ThemeState;
use Cms89\Cms\Themes\Contracts\ThemeView;
use Cms89\Cms\Themes\Infrastructure\Rendering\SandboxedThemeRendering;
use Cms89\Cms\Themes\Infrastructure\Rendering\ThemeAssets;
use Cms89\Cms\Themes\Infrastructure\Rendering\ThemeContext;
use Cms89\Cms\Themes\Infrastructure\Rendering\ThemeSandboxFactory;
use Cms89\Cms\Themes\Infrastructure\Rendering\ValidatedThemeTemplates;
use PHPUnit\Framework\Attributes\DataProvider;
use Psr\Log\NullLogger;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\Routing\Generator\UrlGenerator;
use Symfony\Component\Routing\RequestContext;
use Symfony\Component\Routing\Route;
use Symfony\Component\Routing\RouteCollection;
use Symfony\Component\Security\Core\Authorization\AuthorizationCheckerInterface;

final class ThemeRenderingTest extends KernelTestCase
{
    private string $directory;
    private ThemeSandboxFactory $factory;
    private ThemeAssets $assets;
    private ValidatedThemeTemplates $validator;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->directory = sys_get_temp_dir().'/cms89-theme-render-'.bin2hex(random_bytes(8));
        mkdir($this->directory.'/package/assets', 0700, true);
        file_put_contents($this->directory.'/package/assets/theme.css', 'body{color:green}');
        $routes = new RouteCollection();
        $routes->add('cms89_home', new Route('/'));
        $routes->add('theme_asset', new Route('/theme/{id}/{fingerprint}/{path}', requirements: ['path' => '.+']));
        $this->assets = new ThemeAssets(new UrlGenerator($routes, new RequestContext()));
        $this->factory = new ThemeSandboxFactory($this->assets, $this->directory.'/cache');
        $this->validator = new ValidatedThemeTemplates($this->factory, self::getContainer()->get(ThemeAreaConfiguration::class));
    }

    protected function tearDown(): void
    {
        if (isset($this->directory)) {
            (new Filesystem())->remove($this->directory);
        }
        parent::tearDown();
    }

    public function testSlotRenderingEscapesPublicTextAndRetainsOnlyCoreHtmlFragments(): void
    {
        $theme = $this->theme(['templates/page.html.twig' => '<article><h1>{{ page.title }}</h1>{{ slots.content }}<i>{{ settings.accent }}</i><a href="{{ site.homeUrl }}">{{ site.name }}</a></article>'], ['page' => 'templates/page.html.twig']);
        $view = new ThemeView($theme, ThemeDesign::defaults());
        $renderer = $this->renderer($view);
        $html = $renderer->render('page', ['page' => ['title' => '<script>private</script>']], ['content' => '<p><strong>Allowed content</strong></p>'], 'fallback');
        self::assertStringContainsString('&lt;script&gt;private&lt;/script&gt;', $html);
        self::assertStringContainsString('<p><strong>Allowed content</strong></p>', $html);
        self::assertStringContainsString('#235448', $html);
        self::assertStringNotContainsString('<script>', $html);
        self::assertSame('fallback', $renderer->render('unknown', [], [], 'fallback'));
    }

    public function testThemesWriteTheirOwnWordsInTheSiteLanguageAndFallBackToEnglish(): void
    {
        $theme = $this->theme(['templates/post-card.html.twig' => '<a aria-label="{{ \'Read %title%\'|trans({\'%title%\': post.title}) }}">{{ \'Read more\'|trans }}</a> {{ \'%minutes% min read\'|trans({\'%minutes%\': 4}) }}|{{ post.subtitle|trans }}|{{ \'By %author% in %topic%\'|trans({\'%author%\': slots.author, \'%topic%\': post.topic}) }}'], ['post-card' => 'templates/post-card.html.twig'], translations: [
            'fr' => ['Read %title%' => 'Lire « %title% »', 'Read more' => 'Lire la suite', 'By %author% in %topic%' => 'Par %author% dans %topic%'],
        ]);
        $this->validator->validate($theme);
        // An unset setting translates to nothing. A slot keeps its HTML in a parameter, and other values are still escaped.
        $data = ['post' => ['title' => '<b>Été</b>', 'subtitle' => null, 'topic' => '<i>Fêtes</i>']];
        $author = ['author' => '<a href="/authors/ana">Ana</a>'];
        self::assertSame('<a aria-label="Lire « &lt;b&gt;Été&lt;/b&gt; »">Lire la suite</a> 4 min read||Par <a href="/authors/ana">Ana</a> dans &lt;i&gt;Fêtes&lt;/i&gt;', $this->renderer(new ThemeView($theme, ThemeDesign::defaults()), 'fr')->render('post-card', $data, $author, 'fallback'));
        self::assertSame('<a aria-label="Read &lt;b&gt;Été&lt;/b&gt;">Read more</a> 4 min read||By <a href="/authors/ana">Ana</a> in &lt;i&gt;Fêtes&lt;/i&gt;', $this->renderer(new ThemeView($theme, ThemeDesign::defaults()), 'en')->render('post-card', $data, $author, 'fallback'));
    }

    public function testRecordTemplateCanComposeDirectoryFragments(): void
    {
        $theme = $this->theme([
            'templates/record.html.twig' => '{% if record.kind == "directory-entry" %}<aside class="{{ record.layout }}">{{ slots.practical }}</aside>{% else %}{{ slots.content }}{% endif %}',
        ], ['record' => 'templates/record.html.twig']);
        $this->validator->validate($theme);
        $renderer = $this->renderer(new ThemeView($theme, ThemeDesign::defaults()));
        $fragments = ['practical' => '<p>12 rue des Docks</p>', 'content' => 'Default record'];
        self::assertSame('<aside class="compact"><p>12 rue des Docks</p></aside>', $renderer->render('record', [
            'record' => ['kind' => 'directory-entry', 'layout' => 'compact'],
        ], $fragments, 'Fallback'));
        self::assertSame('Default record', $renderer->render('record', ['record' => ['kind' => 'different-plugin']], $fragments, 'Fallback'));
    }

    public function testMissingSlotsUseCoreFallbackAndPublicTemplateErrorsDoNotLeakDetails(): void
    {
        $theme = $this->theme(['templates/page.html.twig' => '{{ app.request.server }}'], ['page' => 'templates/page.html.twig']);
        $renderer = $this->renderer(new ThemeView($theme, ThemeDesign::defaults()));
        self::assertSame('<p>Core public content</p>', $renderer->render('page', [], [], '<p>Core public content</p>'));
        self::assertSame('core post', $renderer->render('post', [], [], 'core post'));
        $html = $renderer->render('page', ['secret' => new \stdClass()], [], 'fallback');
        self::assertSame('fallback', $html);
        $preview = $this->renderer(new ThemeView($theme, ThemeDesign::defaults(), true));
        $html = $preview->render('page', [], [], 'Core fallback');
        self::assertStringContainsString('role="alert"', $html);
        self::assertStringContainsString('Core fallback', $html);
        self::assertStringNotContainsString('<script>', $html);
    }

    public function testIncludesAreLocalAndValidatedBeforeInstallation(): void
    {
        $theme = $this->theme([
            'templates/layout.html.twig' => '{% include "parts/header.html.twig" %}<main>{{ slots.content }}</main>',
            'parts/header.html.twig' => '<header>{{ site.name }}</header>',
        ], ['layout' => 'templates/layout.html.twig']);
        $this->validator->validate($theme);
        $renderer = $this->renderer(new ThemeView($theme, ThemeDesign::defaults()));
        $html = $renderer->render('layout', ['site' => ['name' => 'Public site']], ['content' => '<p>Body</p>'], 'fallback');
        self::assertSame('<header>Public site</header><main><p>Body</p></main>', $html);
    }

    #[DataProvider('unsafeTemplates')]
    public function testUnsafeOrBrokenTemplatePackagesAreRejected(string $source): void
    {
        $theme = $this->theme(['templates/page.html.twig' => $source], ['page' => 'templates/page.html.twig']);
        $this->expectException(ThemeInvalid::class);
        $this->validator->validate($theme);
    }

    public static function unsafeTemplates(): iterable
    {
        yield 'php constant' => ["{{ constant('PHP_VERSION') }}"];
        yield 'raw values' => ['{{ page.title|raw }}'];
        yield 'outside include' => ['{% include "../base.html.twig" %}'];
        yield 'dynamic include' => ['{% include page.template %}'];
        yield 'range allocation' => ['{% for x in 1..100000000 %}{{ x }}{% endfor %}'];
        yield 'macro recursion' => ['{% macro again() %}{{ _self.again() }}{% endmacro %}'];
        yield 'recursive block calls' => ["{% block body %}{{ block('body') }}{% endblock %}"];
        yield 'deep nested loops' => ['{% for a in [] %}{% for b in [] %}{% for c in [] %}x{% endfor %}{% endfor %}{% endfor %}'];
        yield 'syntax' => ['{% if %}'];
    }

    public function testCyclicAndMissingIncludesAndLayoutsWithoutContentAreRejected(): void
    {
        foreach ([
            ['templates/layout.html.twig' => '{% include "parts/a.html.twig" %}{{ slots.content }}', 'parts/a.html.twig' => '{% include "templates/layout.html.twig" %}'],
            ['templates/layout.html.twig' => '{% include "parts/missing.html.twig" %}{{ slots.content }}'],
            ['templates/layout.html.twig' => '<p>Oops, no content</p>'],
        ] as $files) {
            $theme = $this->theme($files, ['layout' => 'templates/layout.html.twig']);
            try {
                $this->validator->validate($theme);
                self::fail('Invalid theme was accepted.');
            } catch (ThemeInvalid $exception) {
                self::assertNotSame('', $exception->getMessage());
            }
        }
    }

    public function testLoopBudgetRejectsExpensiveTemplatesAndResetsBetweenRenders(): void
    {
        $theme = $this->theme(['templates/page.html.twig' => '{% for row in rows %}{% for cell in row %}x{% endfor %}{% endfor %}'], ['page' => 'templates/page.html.twig']);
        $this->validator->validate($theme);
        $renderer = $this->renderer(new ThemeView($theme, ThemeDesign::defaults()));
        self::assertSame('fallback', $renderer->render('page', ['rows' => array_fill(0, 101, array_fill(0, 101, 'x'))], [], 'fallback'));
        self::assertSame('xx', $renderer->render('page', ['rows' => [['a', 'b']]], [], 'fallback'));
    }

    public function testAssetLinksAndDesignTokensContainOnlyValidatedPublicValues(): void
    {
        $theme = $this->theme(['templates/page.html.twig' => '<link href="{{ theme_asset("assets/theme.css") }}">'], ['page' => 'templates/page.html.twig']);
        $settings = ThemeDesign::normalize(['accent' => '#abcdef', 'font' => 'sans', 'width' => 'wide', 'radius' => 'round']);
        $renderer = $this->renderer(new ThemeView($theme, $settings));
        self::assertSame(['/theme/test-theme/'.$theme->fingerprint.'/assets/theme.css'], $renderer->styles());
        self::assertStringContainsString('--theme-accent:#abcdef', $renderer->tokens());
        self::assertStringContainsString('--theme-content-width:1100px', $renderer->tokens());
        self::assertStringContainsString('--theme-radius:18px', $renderer->tokens());
        self::assertStringContainsString('assets/theme.css', $renderer->render('page', [], [], 'fallback'));
        $this->expectException(ThemeInvalid::class);
        $renderer->asset('../composer.json');
    }

    public function testCompiledTemplatesUsePackageFingerprintEvenWhenFilesChangeWithinOneSecond(): void
    {
        $first = $this->theme(['templates/page.html.twig' => '<p>First</p>'], ['page' => 'templates/page.html.twig']);
        self::assertSame('<p>First</p>', $this->renderer(new ThemeView($first, ThemeDesign::defaults()))->render('page', [], [], 'fallback'));
        $second = $this->theme(['templates/page.html.twig' => '<p>Second</p>'], ['page' => 'templates/page.html.twig']);
        self::assertNotSame($first->fingerprint, $second->fingerprint);
        self::assertSame('<p>Second</p>', $this->renderer(new ThemeView($second, ThemeDesign::defaults()))->render('page', [], [], 'fallback'));
    }

    public function testPreviewIsAdminOnlyRequestLocalAndUsesSavedDesignWithoutChangingLiveState(): void
    {
        $evergreen = $this->theme([], [], 'evergreen');
        $editorial = $this->theme([], [], 'editorial');
        $state = new ThemeState('evergreen', 3, ['editorial' => ['accent' => '#aabbcc']], ThemeDesign::normalize(['accent' => '#123456']));
        $manager = $this->createStub(ThemeManager::class);
        $manager->method('state')->willReturn($state);
        $catalog = $this->createStub(ThemeCatalog::class);
        $catalog->method('get')->willReturnCallback(static fn (string $id): Theme => ['evergreen' => $evergreen, 'editorial' => $editorial][$id]);
        $requests = new RequestStack();
        $authorization = $this->createStub(AuthorizationCheckerInterface::class);
        $authorization->method('isGranted')->willReturn(true);
        $current = $this->context($catalog, $manager, $requests, $authorization);
        $requests->push(Request::create('/?theme_preview=editorial'));
        self::assertSame('editorial', $current->get()->theme->id);
        self::assertSame('#aabbcc', $current->get()->settings['accent']);
        self::assertTrue($current->get()->preview);
        $requests->pop();
        $requests->push(Request::create('/'));
        self::assertSame('evergreen', $current->get()->theme->id);
        self::assertSame('#123456', $current->get()->settings['accent']);
        self::assertFalse($current->get()->preview);
        $regular = $this->createStub(AuthorizationCheckerInterface::class);
        $regular->method('isGranted')->willReturn(false);
        $requests->pop();
        $requests->push(Request::create('/?theme_preview=editorial'));
        $current = $this->context($catalog, $manager, $requests, $regular);
        self::assertSame('evergreen', $current->get()->theme->id);
        self::assertFalse($current->get()->preview);
        self::assertSame('#123456', $current->get()->settings['accent']);
    }

    public function testCorruptActivePackageFallsBackToEvergreenDefaults(): void
    {
        $theme = $this->theme([], [], 'evergreen');
        $catalog = $this->createStub(ThemeCatalog::class);
        $catalog->method('get')->willReturnCallback(static function (string $id) use ($theme): Theme {
            if ('broken' === $id) {
                throw new ThemeInvalid('Corrupt manifest');
            }

            return $theme;
        });
        $manager = $this->createStub(ThemeManager::class);
        $manager->method('state')->willReturn(new ThemeState('broken', 2, ['broken' => ['accent' => '#ffffff']], ['accent' => '#ffffff']));
        $current = $this->context($catalog, $manager, new RequestStack(), $this->createStub(AuthorizationCheckerInterface::class));
        self::assertSame('evergreen', $current->get()->theme->id);
        self::assertSame($theme->defaults, $current->get()->settings);
        $requests = new RequestStack();
        $requests->push(Request::create('/?theme_preview=broken'));
        $admin = $this->createStub(AuthorizationCheckerInterface::class);
        $admin->method('isGranted')->willReturn(true);
        $preview = $this->context($catalog, $manager, $requests, $admin);
        self::assertTrue($preview->get()->preview);
        self::assertSame('evergreen', $preview->get()->theme->id);
        self::assertSame($theme->defaults, $preview->get()->settings);
        self::assertNotNull($preview->get()->error);
    }

    private function context(ThemeCatalog $catalog, ThemeManager $manager, RequestStack $requests, AuthorizationCheckerInterface $authorization): ThemeContext
    {
        $services = self::getContainer();

        return new ThemeContext($catalog, $manager, $requests, $authorization, new NullLogger(),
            $services->get(ThemeAreaConfiguration::class), $services->get(ThemeSidebarConfiguration::class), $services->get(ThemeSidebarAssignments::class));
    }

    private function theme(array $files, array $slots, string $id = 'test-theme', array $translations = []): Theme
    {
        foreach ($files as $name => $source) {
            $path = $this->directory.'/package/'.$name;
            (new Filesystem())->mkdir(dirname($path));
            file_put_contents($path, $source);
        }

        return new Theme($id, 'Test theme', '1.0.0', 'A test theme', 'CMS89', true, substr(hash('sha256', serialize($files)), 0, 24), $this->directory.'/package', $slots, ['assets/theme.css'], ThemeDesign::defaults(), translations: $translations);
    }

    private function renderer(ThemeView $view, ?string $language = null): SandboxedThemeRendering
    {
        $current = $this->createStub(CurrentTheme::class);
        $current->method('get')->willReturn($view);
        $site = null;
        if (null !== $language) {
            $site = $this->createStub(SiteIdentityProvider::class);
            $site->method('get')->willReturn([...SiteIdentity::defaults(), 'language' => $language, 'homeUrl' => '/']);
            $site->method('language')->willReturn($language);
        }

        return new SandboxedThemeRendering($current, $this->factory, $this->assets, new NullLogger(), siteIdentity: $site);
    }
}
