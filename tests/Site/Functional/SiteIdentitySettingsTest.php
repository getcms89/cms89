<?php

declare(strict_types=1);

namespace App\Tests\Site\Functional;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Identity\Contracts\VisitorRegistration;
use Cms89\Cms\Media\Contracts\MediaLibrary;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Cms89\Cms\Themes\Application\ThemeManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class SiteIdentitySettingsTest extends WebTestCase
{
    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        TestDatabase::reset(self::getContainer()->get(EntityManagerInterface::class));
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        $this->login('admin@example.test');
    }

    private function login(string $email): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $email, '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }

    private function image(): string
    {
        $temporary = tempnam(sys_get_temp_dir(), 'cms89-identity-');
        try {
            file_put_contents($temporary, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII='));

            return self::getContainer()->get(MediaLibrary::class)->upload($temporary, 'Our brand.png')->id;
        } finally {
            unlink($temporary);
        }
    }

    private function page(string $slug, array $content): void
    {
        $pages = self::getContainer()->get(PageEditor::class);
        $page = $pages->save(bin2hex(random_bytes(16)), 0, 'Our story', $slug, ['version' => 1, 'type' => 'doc', 'content' => $content]);
        $pages->publish($page->id, $page->version);
    }

    public function testAdminFormAppliesSharedBrandingAndImagesAcrossEveryTheme(): void
    {
        $this->page('story', [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Our published story.']]]]);
        $asset = $this->image();
        $src = '/media/images/'.$asset;
        $crawler = $this->browser->request('GET', '/admin/site/settings');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(3, '[data-site-image-field]');
        self::assertSelectorExists('[data-site-links-field]');
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        $this->browser->submitForm('Save site settings', [
            'site_identity[name]' => 'The curious journal',
            'site_identity[writingGuide]' => 'Always cite the original study.',
            'site_identity[tagline]' => 'Stories worth sharing.',
            'site_identity[contactEmail]' => 'hello@example.test',
            'site_identity[logo]' => json_encode(['src' => $src, 'alt' => 'Our journal'], JSON_THROW_ON_ERROR),
            'site_identity[icon]' => json_encode(['src' => $src, 'alt' => ''], JSON_THROW_ON_ERROR),
            'site_identity[sharingImage]' => json_encode(['src' => $src, 'alt' => 'Default sharing'], JSON_THROW_ON_ERROR),
            'site_identity[socialLinks]' => json_encode([['label' => 'Our profile <script>', 'url' => 'https://example.test/profile']], JSON_THROW_ON_ERROR),
        ]);
        self::assertResponseRedirects('/admin/site/settings', 303);
        self::assertSame('Always cite the original study.', self::getContainer()->get(SiteConfiguration::class)->get()->identity['writingGuide']);
        self::assertArrayNotHasKey('writingGuide', self::getContainer()->get(\Cms89\Cms\Site\Contracts\SiteIdentityProvider::class)->get());
        $cookies = $this->browser->getCookieJar()->all();
        $this->browser->restart();
        foreach (['after-hours', 'evergreen', 'mosaic'] as $theme) {
            $themes = self::getContainer()->get(ThemeManager::class);
            $themes->activate($theme, $themes->state()->version);
            $this->browser->request('GET', '/story');
            self::assertResponseIsSuccessful();
            self::assertSelectorTextContains('title', 'Our story · The curious journal');
            self::assertSelectorExists('link[rel="icon"][href="'.$src.'"]');
            self::assertSelectorExists('header img[src="'.$src.'"]');
            self::assertSelectorExists('meta[property="og:site_name"][content="The curious journal"]');
            self::assertSelectorExists('meta[property="og:image"][content="http://localhost/media/images/'.$asset.'/sizes/1280"]');
            self::assertSelectorExists('.site-contact-links a[href="mailto:hello@example.test"]');
            self::assertSelectorTextContains('.site-contact-links', 'Our profile <script>');
            self::assertSelectorNotExists('.site-contact-links script');
        }
        $this->browser->request('GET', $src);
        self::assertResponseIsSuccessful();
        foreach ($cookies as $cookie) {
            $this->browser->getCookieJar()->set($cookie);
        }
        $settings = self::getContainer()->get(SiteConfiguration::class);
        $settings->saveIdentity($settings->get()->version, ['name' => 'The curious journal']);
        $this->browser->restart();
        $this->browser->request('GET', $src);
        self::assertResponseStatusCodeSame(404);
    }

    public function testRegistrationChoiceSavesWithSiteSettingsAndAStaleScreenSavesNothing(): void
    {
        $crawler = $this->browser->request('GET', '/admin/site/settings');
        self::assertSelectorExists('input[type="checkbox"][name="site_identity[registrationOpen]"]:not([checked])');
        $form = $crawler->selectButton('Save site settings')->form();
        $registration = self::getContainer()->get(VisitorRegistration::class);
        $registration->choose(true, $registration->version());
        $form['site_identity[name]'] = 'Renamed in a stale tab';
        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('.form-errors', 'Registration was changed in another tab');
        self::assertTrue(self::getContainer()->get(VisitorRegistration::class)->isOpen());
        self::assertNotSame('Renamed in a stale tab', self::getContainer()->get(SiteConfiguration::class)->get()->identity['name']);

        $this->browser->request('GET', '/admin/site/settings');
        self::assertSelectorExists('input[name="site_identity[registrationOpen]"][checked]');
        $this->browser->submitForm('Save site settings', ['site_identity[name]' => 'Renamed', 'site_identity[registrationOpen]' => false]);
        self::assertResponseRedirects('/admin/site/settings', 303);
        self::assertFalse(self::getContainer()->get(VisitorRegistration::class)->isOpen());
        self::assertSame('Renamed', self::getContainer()->get(SiteConfiguration::class)->get()->identity['name']);
    }

    public function testARegistrationChoiceIsUndoneWhenTheSiteSettingsCannotBeSaved(): void
    {
        $crawler = $this->browser->request('GET', '/admin/site/settings');
        $form = $crawler->selectButton('Save site settings')->form();
        $settings = self::getContainer()->get(SiteConfiguration::class);
        $settings->saveIdentity($settings->get()->version, ['name' => 'Renamed in another tab']);
        $form['site_identity[name]'] = 'Renamed in a stale tab';
        $form['site_identity[registrationOpen]']->tick();
        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorTextContains('.form-errors', 'Site settings changed in another tab');
        // The registration choice is saved first, so only one transaction keeps it from going live alone.
        self::assertFalse(self::getContainer()->get(VisitorRegistration::class)->isOpen());
        self::assertSame('Renamed in another tab', self::getContainer()->get(SiteConfiguration::class)->get()->identity['name']);
    }

    public function testSocialProfilesKeepTheirOrderAcrossThemesEvenWhenOptionalFooterRegionsAreHidden(): void
    {
        $this->page('profiles', [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A page with social profiles.']]]]);
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $profiles = [
            ['label' => 'LinkedIn', 'url' => 'https://www.linkedin.com/in/example/'],
            ['label' => 'Instagram', 'url' => 'https://www.instagram.com/example'],
            ['label' => 'X', 'url' => 'https://x.com/example'],
            ['label' => 'My own <profile>', 'url' => 'https://example.test/profile'],
        ];
        $configuration->saveIdentity($configuration->get()->version, ['name' => 'A personal site', 'socialLinks' => $profiles]);
        $this->browser->restart();
        foreach (['evergreen' => [], 'mosaic' => ['showFooter' => false], 'after-hours' => []] as $theme => $patch) {
            $manager = self::getContainer()->get(ThemeManager::class);
            $state = $manager->saveSettings($theme, $patch, $manager->state()->version);
            $manager->activate($theme, $state->version);
            $crawler = $this->browser->request('GET', '/profiles');
            self::assertResponseIsSuccessful();
            self::assertSelectorCount(1, '.site-contact-links');
            $links = $crawler->filter('.site-contact-links a.site-social-link');
            self::assertCount(count($profiles), $links);
            foreach ($profiles as $index => $profile) {
                self::assertSame($profile['url'], $links->eq($index)->attr('href'));
                self::assertStringContainsString($profile['label'], $links->eq($index)->text());
                self::assertContains('me', explode(' ', $links->eq($index)->attr('rel')));
                self::assertNull($links->eq($index)->attr('target'));
            }
            self::assertSelectorNotExists('.site-contact-links profile, .theme-preview-error');
            self::assertSame($profiles, self::getContainer()->get(SiteConfiguration::class)->get()->identity['socialLinks']);
        }
        $settings = self::getContainer()->get(SiteConfiguration::class);
        $settings->saveIdentity($settings->get()->version, ['name' => 'A personal site']);
        foreach (['after-hours', 'evergreen', 'mosaic'] as $theme) {
            $manager = self::getContainer()->get(ThemeManager::class);
            $manager->activate($theme, $manager->state()->version);
            $this->browser->request('GET', '/profiles');
            self::assertResponseIsSuccessful();
            self::assertSelectorNotExists('.site-contact-links, .theme-preview-error');
        }
    }

    public function testInvalidOrStaleFormsPreserveIdentityAndNavigation(): void
    {
        $crawler = $this->browser->request('GET', '/admin/site/settings');
        $stale = $crawler->selectButton('Save site settings')->form();
        $configuration = self::getContainer()->get(SiteConfiguration::class);
        $items = [['id' => str_repeat('a', 32), 'type' => 'url', 'target' => '/', 'label' => 'Home', 'children' => []]];
        $configuration->save(0, null, $items);
        $stale['site_identity[name]'] = 'An old form';
        $this->browser->submit($stale);
        self::assertResponseStatusCodeSame(409);
        self::assertSelectorExists('input[name="site_identity[name]"][value="An old form"]');
        self::assertSame($items, self::getContainer()->get(SiteConfiguration::class)->get()->items);
        self::assertSame('CMS89', self::getContainer()->get(SiteConfiguration::class)->get()->identity['name']);

        $this->browser->request('GET', '/admin/site/settings');
        $this->browser->submitForm('Save site settings', [
            'site_identity[name]' => 'Unsaved identity',
            'site_identity[socialLinks]' => '[{"label":"Bad","url":"javascript:alert(1)"}]',
        ]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorExists('input[name="site_identity[name]"][value="Unsaved identity"]');
        self::assertSame('CMS89', self::getContainer()->get(SiteConfiguration::class)->get()->identity['name']);
        $crawler = $this->browser->request('GET', '/admin/site/settings');
        $form = $crawler->selectButton('Save site settings')->form();
        $form['site_identity[_token]'] = 'invalid';
        $this->browser->submit($form);
        self::assertResponseStatusCodeSame(422);
        self::assertSame($items, self::getContainer()->get(SiteConfiguration::class)->get()->items);
    }

    public function testOnlyAdministratorsCanEditGlobalIdentity(): void
    {
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('editor@example.test', 'test-password-123', 'editor');
        $this->browser->restart();
        $this->browser->request('GET', '/admin/site/settings');
        self::assertResponseRedirects('http://localhost/login');
        $this->login('editor@example.test');
        $this->browser->request('GET', '/admin/site/settings');
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('POST', '/admin/site/settings', ['site_identity' => ['name' => 'Forbidden']]);
        self::assertResponseStatusCodeSame(403);
        self::assertSame('CMS89', self::getContainer()->get(SiteConfiguration::class)->get()->identity['name']);
    }
}
