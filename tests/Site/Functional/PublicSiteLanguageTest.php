<?php

declare(strict_types=1);

namespace App\Tests\Site\Functional;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Blog\Application\ManageSeries;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Domain\Document;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\RegisteredSidebarBlockTypes;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Mime\Email;

/** The public site speaks the language chosen in Site settings, from the core pages to the theme's own words. */
final class PublicSiteLanguageTest extends WebTestCase
{
    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $container = self::getContainer();
        TestDatabase::reset($container->get(EntityManagerInterface::class));
        $blog = new Page('Blog', 'blog', 'Les nouvelles du quartier.', routeKey: 'blog.index');
        $blog->reviseDocument('Blog', 'blog', Document::fromArray(['version' => 1, 'type' => 'doc', 'content' => [
            ['type' => 'dynamicBlock', 'attrs' => ['name' => 'blog.posts', 'settings' => ['layout' => 'list', 'pageSize' => 10]]],
        ]]));
        $blog->setDisplay(true, false);
        $blog->publish();
        $container->get(PageRepository::class)->save($blog);
        $container->get(ManageUsers::class)->create('reader-language@example.test', 'test-password-123', 'user', 'A reader', 'language-reader');
        $terms = $container->get(ManageTaxonomy::class);
        $category = $terms->save(null, 'category', 'Quartier', 'quartier');
        $tag = $terms->save(null, 'tag', 'Fête', 'fete');
        $series = $container->get(ManageSeries::class)->save(null, 0, 'Le marché', 'le-marche', '');
        $posts = $container->get(PostEditor::class);
        $paragraph = static fn (string $text): array => ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]];
        $heading = static fn (string $text): array => ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => $text]]];
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'La fête du quartier', 'la-fete', ['version' => 1, 'type' => 'doc', 'content' => [
            $heading('Le programme'), $paragraph('Un après-midi au parc.'),
            $heading('Venir'), ['type' => 'callout', 'attrs' => ['tone' => 'tip'], 'content' => [$paragraph('Venez à vélo.')]],
        ]], taxonomyIds: [$category->id, $tag->id], reading: ['seriesId' => $series['id'], 'showToc' => true]);
        $post = $posts->publish($post->id, $post->version);
        $em = $container->get(EntityManagerInterface::class);
        $em->getConnection()->update('blog_posts', ['published_at' => '2026-03-05 10:00:00', 'published_updated_at' => null], ['id' => $post->id]);
        $em->clear();
    }

    public function testAFrenchSiteShowsItsPagesThemeCommentsAndEmailsInFrench(): void
    {
        $this->speak('fr');
        $themes = self::getContainer()->get(ThemeManager::class);
        $themes->activate('after-hours', $themes->state()->version);

        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.after-entry-meta time', '5 mars 2026');
        self::assertSelectorTextContains('.after-entry-link', 'Lire la suite');
        self::assertSelectorExists('.after-entry-link[aria-label="Lire « La fête du quartier »"]');
        self::assertSelectorTextContains('.after-entry-time', 'min de lecture');
        self::assertSelectorExists('.after-search[aria-label="Rechercher sur le site"]');

        $this->browser->request('GET', '/blog/la-fete');
        self::assertSelectorTextContains('.after-post-meta time', '5 mars 2026');
        self::assertSelectorTextContains('.post-toc summary', 'Sur cette page');
        self::assertSelectorTextContains('.post-series small', 'Partie 1 sur 1');
        self::assertSelectorTextContains('.post-topic-group[data-topic-type="category"] h2', 'Catégories');
        self::assertSelectorTextContains('.post-topic-group[data-topic-type="tag"] h2', 'Mots-clés');
        self::assertSelectorTextContains('.content-callout .callout-label', 'Astuce');
        self::assertSelectorTextContains('#comments .eyebrow', 'Participer à la discussion');
        self::assertSelectorTextContains('#comments-heading', 'Commentaires');
        self::assertSelectorTextContains('.comments-empty', 'Aucun commentaire publié pour l’instant.');
        self::assertSelectorTextContains('.comment-signin a', 'Se connecter pour commenter');

        $this->browser->request('GET', '/blog/category/quartier');
        self::assertSelectorTextContains('.blog-heading .eyebrow', 'Catégorie');
        self::assertSelectorTextContains('.blog-heading p:last-child', 'Découvrez les articles sur ce sujet.');
        $this->browser->request('GET', '/blog/series/le-marche');
        self::assertSelectorTextContains('.blog-heading .eyebrow', 'Série · 1 partie');
        $this->browser->request('GET', '/blog/search/results?q=introuvable');
        self::assertSelectorTextContains('.blog-search-summary', 'Aucun article ne correspond à « introuvable ».');
        $this->browser->request('GET', '/search/results?q=quartier');
        self::assertSelectorTextContains('.site-search-result time', '5 mars 2026');

        // The comment form: its labels, Symfony's validation, the site's confirmation and its refusals.
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Se connecter', ['_username' => 'reader-language@example.test', '_password' => 'test-password-123']);
        $this->browser->request('GET', '/blog/la-fete');
        self::assertSelectorTextContains('label[for="comment_authorName"]', 'Vous commentez en tant que');
        self::assertSelectorTextContains('label[for="comment_body"]', 'Votre commentaire');
        self::assertSelectorTextContains('#comment_body_help', 'Texte simple, 5 000 caractères maximum.');
        self::assertSelectorExists('textarea[placeholder="Ajoutez votre contribution…"]');
        $this->browser->submitForm('Envoyer le commentaire', ['comment[body]' => '']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('#comments [role="alert"]', 'Votre commentaire n’a pas pu être envoyé.');
        self::assertSelectorTextContains('#comments', 'Cette valeur ne doit pas être vide.');
        $this->browser->submitForm('Envoyer le commentaire', ['comment[body]' => 'Merci pour la fête !']);
        self::assertResponseRedirects('/blog/la-fete#comments', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('#comments .notice', 'Votre commentaire a été envoyé et attend la validation d’un administrateur.');
        self::assertSelectorTextContains('.pending-comment-status', 'En attente de validation');
        self::assertSelectorTextContains('.pending-comment time', ' à ');
        $this->browser->submitForm('Envoyer le commentaire', ['comment[body]' => 'Et à l’année prochaine.']);
        self::assertResponseStatusCodeSame(429);
        self::assertSelectorTextContains('#comments [role="alert"]', 'Vous commentez trop vite. Réessayez dans');
        self::assertSelectorTextContains('#comments [role="alert"]', 'seconde');

        $this->browser->restart();
        $this->browser->request('GET', '/forgot-password');
        $this->browser->submitForm('Envoyer le lien de réinitialisation', ['account_email[email]' => 'reader-language@example.test']);
        $email = self::getMailerMessage();
        self::assertInstanceOf(Email::class, $email);
        self::assertSame('Réinitialisez votre mot de passe Le Quartier', $email->getSubject());
        self::assertStringStartsWith("Bonjour A reader,\n\nChoisissez un nouveau mot de passe avec ce lien :\n\n", (string) $email->getTextBody());
        self::assertStringContainsString('Ce lien expire dans une heure', (string) $email->getTextBody());
    }

    public function testAnEnglishSiteKeepsItsEnglishWording(): void
    {
        $this->speak('en');
        $themes = self::getContainer()->get(ThemeManager::class);
        $themes->activate('after-hours', $themes->state()->version);

        $this->browser->request('GET', '/blog');
        self::assertSelectorTextContains('.after-entry-meta time', 'March 5, 2026');
        self::assertSelectorTextContains('.after-entry-link', 'Read more');
        self::assertSelectorExists('.after-entry-link[aria-label="Read La fête du quartier"]');
        self::assertSelectorTextContains('.after-entry-time', 'min read');

        $this->browser->request('GET', '/blog/la-fete');
        self::assertSelectorTextContains('.after-post-meta time', 'March 5, 2026');
        self::assertSelectorTextContains('.post-toc summary', 'On this page');
        self::assertSelectorTextContains('.post-series small', 'Part 1 of 1');
        self::assertSelectorTextContains('.content-callout .callout-label', 'Tip');
        self::assertSelectorTextContains('#comments .eyebrow', 'Join the conversation');
        self::assertSelectorTextContains('.comment-signin a', 'Sign in to comment');
        $this->browser->request('GET', '/blog/series/le-marche');
        self::assertSelectorTextContains('.blog-heading .eyebrow', 'Post series · 1 part');

        $this->browser->request('GET', '/forgot-password');
        $this->browser->submitForm('Send reset link', ['account_email[email]' => 'reader-language@example.test']);
        $email = self::getMailerMessage();
        self::assertInstanceOf(Email::class, $email);
        self::assertSame('Reset your Le Quartier password', $email->getSubject());
        self::assertStringStartsWith("Hello A reader,\n\nChoose a new password using this link:\n\n", (string) $email->getTextBody());
    }

    public function testThemeWidgetsAndNewWidgetsUseTheSiteLanguage(): void
    {
        // Like a new site: the theme goes live with its widgets saved in English, then the site switches to French.
        $this->speak('en');
        $themes = self::getContainer()->get(ThemeManager::class);
        $state = $themes->activate('mosaic', $themes->state()->version);
        // The administrator adds a widget, which starts with the block type's own ready-made title.
        $widgets = self::getContainer()->get(RegisteredSidebarBlockTypes::class);
        $added = ['id' => str_repeat('a', 32), 'type' => 'blog.recentPosts', 'settings' => $widgets->get('blog.recentPosts')->defaults()];
        self::assertSame('Recent posts', $added['settings']['title']);
        $state = $themes->saveAreas('mosaic', ['discoveryRail' => [...$state->activeAreas['discoveryRail'], $added]], $state->version);
        $themes->publishSidebars('mosaic', $state->version);
        $this->speak('fr');
        $this->browser->request('GET', '/blog/la-fete');
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('input[placeholder="Rechercher une page ou un article"]');
        $page = $this->browser->getCrawler()->filter('body')->text();
        foreach (['Par ici', 'Les belles histoires commencent par un peu de curiosité.', 'À la une', 'Restez curieux', 'Articles récents'] as $words) {
            self::assertStringContainsString($words, $page);
        }
        self::assertStringNotContainsString('Recent posts', $page);
        $widgets = self::getContainer()->get(RegisteredSidebarBlockTypes::class);
        self::assertSame('Articles récents', $widgets->get('blog.recentPosts')->defaults()['title']);
        self::assertSame('Rechercher une page ou un article…', $widgets->get('site.search')->defaults()['placeholder']);

        // Text nobody rewrote goes back to English with the site.
        $this->speak('en');
        $this->browser->request('GET', '/blog/la-fete');
        $page = $this->browser->getCrawler()->filter('body')->text();
        self::assertStringContainsString('Around here', $page);
        self::assertStringContainsString('Stay curious', $page);
        self::assertStringContainsString('Recent posts', $page);
        self::assertStringNotContainsString('Par ici', $page);
        self::assertStringNotContainsString('Articles récents', $page);
        self::assertSame('Recent posts', self::getContainer()->get(RegisteredSidebarBlockTypes::class)->get('blog.recentPosts')->defaults()['title']);
    }

    public function testEvergreensPostSidebarHeadingFollowsTheSiteLanguageUntilSomeoneRewritesIt(): void
    {
        $this->speak('fr');
        $themes = self::getContainer()->get(ThemeManager::class);
        $state = $themes->saveSettings('evergreen', ['postLayout' => 'sidebar'], $themes->state()->version);
        $state = $themes->activate('evergreen', $state->version);
        $this->browser->request('GET', '/blog/la-fete');
        self::assertSelectorTextContains('.theme-post-sidebar-title', 'À propos de cet article');
        $this->speak('en');
        $this->browser->request('GET', '/blog/la-fete');
        self::assertSelectorTextContains('.theme-post-sidebar-title', 'About this post');

        // Switching languages rewrote the theme's saved widget text, so Appearance has a new version.
        $this->speak('fr');
        $state = $themes->saveSettings('evergreen', ['sidebarHeading' => 'Dans les coulisses'], $themes->state()->version);
        $themes->activate('evergreen', $state->version);
        $this->browser->request('GET', '/blog/la-fete');
        self::assertSelectorTextContains('.theme-post-sidebar-title', 'Dans les coulisses');
    }

    private function speak(string $language): void
    {
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Le Quartier', 'language' => $language]);
    }
}
