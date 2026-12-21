<?php

declare(strict_types=1);

namespace App\Tests\Site\Application;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Application\ConfigureSite;
use Cms89\Cms\Site\Application\NavigationTargets;
use Cms89\Cms\Site\Contracts\SettingsConflict;
use Cms89\Cms\Site\Contracts\SiteIdentity;
use Cms89\Cms\Site\Infrastructure\Identity\PublicSiteIdentity;
use Cms89\Cms\Site\Infrastructure\Media\SiteMediaUsageProvider;
use Cms89\Cms\Site\Infrastructure\Persistence\DoctrineSiteSettingsRepository;
use Doctrine\DBAL\DriverManager;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\Mapping\Driver\SimplifiedXmlDriver;
use Doctrine\ORM\ORMSetup;
use Doctrine\ORM\Tools\SchemaTool;
use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

final class SiteIdentityTest extends KernelTestCase
{
    private EntityManager $em;
    private ConfigureSite $site;

    protected function setUp(): void
    {
        $config = ORMSetup::createConfig(true);
        $config->setUseSchemaEditorApi(true);
        $config->enableNativeLazyObjects(true);
        $config->setMetadataDriverImpl(new SimplifiedXmlDriver([dirname(__DIR__, 3).'/packages/cms/src/Site/Infrastructure/Persistence/Mapping' => 'Cms89\\Cms\\Site\\Domain']));
        $this->em = new EntityManager(DriverManager::getConnection(['driver' => 'pdo_sqlite', 'memory' => true]), $config);
        (new SchemaTool($this->em))->createSchema($this->em->getMetadataFactory()->getAllMetadata());
        $targets = $this->createStub(NavigationTargets::class);
        $targets->method('all')->willReturn([]);
        $this->site = new ConfigureSite(new DoctrineSiteSettingsRepository($this->em), $targets);
    }

    protected function tearDown(): void
    {
        $this->em->close();
        $this->em->getConnection()->close();
        parent::tearDown();
    }

    public function testIdentityDefaultsAndIndependentNavigationSavesSurviveReload(): void
    {
        self::assertSame(SiteIdentity::defaults(), $this->site->get()->identity);
        $identity = [...SiteIdentity::defaults(), 'name' => 'A real publication', 'tagline' => '', 'contactEmail' => 'team@example.test',
            'socialLinks' => [['label' => 'Our profile', 'url' => 'https://example.test/profile']]];
        $saved = $this->site->saveIdentity(0, $identity);
        self::assertSame(1, $saved->version);
        self::assertSame($identity, $saved->identity);
        $items = [['id' => str_repeat('a', 32), 'type' => 'url', 'target' => 'https://example.test', 'label' => 'Elsewhere', 'children' => []]];
        $navigation = $this->site->save($saved->version, null, $items);
        self::assertSame($identity, $navigation->identity);
        $changed = $this->site->saveIdentity($navigation->version, [...$identity, 'name' => 'A new name']);
        self::assertSame($items, $changed->items);
        self::assertNull($changed->homepageId);
        $this->em->clear();
        self::assertSame('A new name', $this->site->get()->identity['name']);
        self::assertSame($items, $this->site->get()->items);
        self::assertSame($changed->version, $this->site->saveIdentity($changed->version, $changed->identity)->version);
    }

    public function testStaleIdentitySaveCannotOverwriteConcurrentNavigationChanges(): void
    {
        $identity = $this->site->saveIdentity(0, ['name' => 'A publication']);
        $this->site->save($identity->version, null, [['id' => str_repeat('a', 32), 'type' => 'url', 'target' => '/', 'label' => 'Home', 'children' => []]]);
        $before = $this->site->get();
        try {
            $this->site->saveIdentity($identity->version, ['name' => 'Stale name']);
            self::fail('A stale form must be rejected.');
        } catch (SettingsConflict) {
            self::assertEquals($before, $this->site->get());
        }
    }

    public function testSelectedIdentityImagesAreLiveOnlyWhileTheyAreStillConfigured(): void
    {
        $first = str_repeat('a', 64).'.png';
        $second = str_repeat('b', 64).'.jpg';
        $provider = new SiteMediaUsageProvider($this->em->getConnection());
        self::assertSame([], $provider->all());
        $saved = $this->site->saveIdentity(0, [
            'logo' => ['src' => '/media/images/'.$first, 'alt' => 'Logo'],
            'icon' => ['src' => '/media/images/'.$first, 'alt' => ''],
            'sharingImage' => ['src' => '/media/images/'.$second, 'alt' => 'Sharing'],
        ]);
        self::assertCount(2, $provider->all());
        self::assertTrue($provider->isPublished($first));
        self::assertTrue($provider->isPublished($second));
        self::assertSame('site', $provider->forAssets([$first])[0]->type);
        self::assertFalse($provider->forAssets([$first])[0]->draft);
        self::assertSame([], $provider->forContent('page', 'site'));
        $this->site->saveIdentity($saved->version, ['logo' => null, 'icon' => null, 'sharingImage' => null]);
        self::assertFalse($provider->isPublished($first));
        self::assertFalse($provider->isPublished($second));
    }

    public function testPublicIdentityUsesRouteGeneratedUrlsAndRemainsScalarData(): void
    {
        $this->site->saveIdentity(0, ['name' => 'A publication', 'logo' => ['src' => '/media/images/'.str_repeat('a', 64).'.png', 'alt' => 'A logo']]);
        $urls = $this->createStub(UrlGeneratorInterface::class);
        $urls->method('generate')->willReturnCallback(static fn (string $name, array $params = []): string => 'cms89_home' === $name ? '/sub/' : '/sub/media/images/'.$params['id']);
        $identity = new PublicSiteIdentity($this->site, $urls, new DoctrineSiteSettingsRepository($this->em));
        $public = $identity->get();
        self::assertSame('/sub/', $public['homeUrl']);
        self::assertSame('en', $identity->language());
        self::assertSame('/sub/media/images/'.str_repeat('a', 64).'.png', $public['logo']['src']);
        self::assertSame('A publication', $public['name']);
        self::assertSame('/media/images/'.str_repeat('a', 64).'.png', $this->site->get()->identity['logo']['src']);
    }

    #[DataProvider('invalidIdentity')]
    public function testInvalidIdentityIsRejectedWithoutChangingSavedValues(array $patch): void
    {
        $saved = $this->site->saveIdentity(0, ['name' => 'A publication']);
        try {
            $this->site->saveIdentity($saved->version, $patch);
            self::fail('Invalid identity data must be rejected.');
        } catch (UserFacingError) {
            self::assertSame($saved->version, $this->site->get()->version);
            self::assertSame('A publication', $this->site->get()->identity['name']);
        }
    }

    public static function invalidIdentity(): iterable
    {
        yield 'empty name' => [['name' => '  ']];
        yield 'oversized name' => [['name' => str_repeat('a', 101)]];
        yield 'unreadable name' => [['name' => "bad\nname"]];
        yield 'invalid email' => [['contactEmail' => 'not-an-email']];
        yield 'external logo' => [['logo' => ['src' => 'https://example.test/logo.png', 'alt' => 'A logo']]];
        yield 'document as logo' => [['logo' => ['src' => '/media/files/'.str_repeat('a', 64).'.pdf', 'alt' => '']]];
        yield 'script link' => [['socialLinks' => [['label' => 'Link', 'url' => 'javascript:alert(1)']]]];
        yield 'credential link' => [['socialLinks' => [['label' => 'Link', 'url' => 'https://user:pass@example.test/']]]];
        yield 'missing link label' => [['socialLinks' => [['label' => '', 'url' => 'https://example.test/']]]];
        yield 'nine links' => [['socialLinks' => array_fill(0, 9, ['label' => 'Link', 'url' => 'https://example.test/'])]];
        yield 'unknown field' => [['siteUrl' => 'https://example.test']];
    }
}
