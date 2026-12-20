<?php

declare(strict_types=1);

namespace App\Tests\Site\Functional;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Identity\Infrastructure\Security\SecurityUser;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Filesystem\Filesystem;

final class ErrorPageTest extends WebTestCase
{
    private KernelBrowser $browser;

    public static function setUpBeforeClass(): void
    {
        // The production container is never rebuilt on its own; start each run from fresh code.
        new Filesystem()->remove(dirname(__DIR__, 3).'/var/cache/test_production');
    }

    protected function setUp(): void
    {
        // Production renders error pages; debug mode keeps Symfony's exception page.
        $this->browser = self::createClient(['debug' => false]);
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
    }

    public function testVisitorsSeeAMissingPageInTheSiteThemeWithAWayBack(): void
    {
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Neighbourhood']);

        $crawler = $this->browser->request('GET', '/no-such-page');

        self::assertResponseStatusCodeSame(404);
        self::assertSelectorTextContains('h1', 'This page isn’t here.');
        self::assertSelectorTextContains('title', 'Page not found · Neighbourhood');
        self::assertSelectorExists('body.public-layout');
        self::assertSelectorExists('meta[name="robots"][content="noindex"]');
        self::assertSame('/', $crawler->selectLink('Go to the homepage')->attr('href'));
        self::assertSame('/search/results', $crawler->filter('form[role="search"]')->attr('action'));
        self::assertStringNotContainsString('Oops! An Error Occurred', (string) $this->browser->getResponse()->getContent());
    }

    public function testMembersCanSignOutFromAnErrorPage(): void
    {
        $member = new User('member@example.test', 'unused-hash', 'user');
        self::getContainer()->get(UserRepository::class)->save($member);
        $this->browser->loginUser(new SecurityUser($member));

        $page = $this->browser->request('GET', '/no-such-page');
        self::assertResponseStatusCodeSame(404);
        $this->browser->submit($page->selectButton('Sign out')->form());
        self::assertResponseRedirects();
        $this->browser->request('GET', '/');
        self::assertSelectorNotExists('.site-account-menu');
    }

    public function testErrorPagesUseTheSiteLanguage(): void
    {
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'Quartier', 'language' => 'fr']);

        $this->browser->request('GET', '/page-disparue');

        self::assertResponseStatusCodeSame(404);
        self::assertSelectorTextContains('h1', 'Cette page n’existe pas.');
        self::assertSelectorTextContains('a.button', 'Aller à l’accueil');
    }
}
