<?php

declare(strict_types=1);

namespace App\Tests\Ai;

use App\Tests\Support\ConfiguresAi;
use App\Tests\Support\TestNetwork;
use App\Tests\Support\UsesIsolatedAiDatabase;
use Cms89\Cms\Ai\Application\ConnectionTest;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Ai\Contracts\AiSettingsChanged;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class AiSettingsHttpTest extends WebTestCase
{
    use ConfiguresAi;
    use UsesIsolatedAiDatabase;

    private KernelBrowser $browser;
    /** @var list<array{string, string, string}> */
    private array $tests = [];
    private bool $testFails = false;

    protected function setUp(): void
    {
        $this->useIsolatedAiDatabase();
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $this->createIsolatedAiSchema(self::getContainer()->get(EntityManagerInterface::class));
        $this->useAiFixtures();
        $connection = $this->createStub(ConnectionTest::class);
        $connection->method('run')->willReturnCallback(function (string $provider, string $model, string $key): void {
            $this->tests[] = [$provider, $model, $key];
            if ($this->testFails) {
                throw new \RuntimeException('A provider diagnostic containing '.$key);
            }
        });
        self::getContainer()->set(ConnectionTest::class, $connection);
        $users = self::getContainer()->get(ManageUsers::class);
        foreach (['admin', 'editor', 'user'] as $role) {
            $users->create('ai-'.$role.'@example.test', 'test-password-123', $role);
        }
    }

    public function testOnlyAdministratorsCanOpenOrChangeAiSettings(): void
    {
        $this->browser->request('GET', '/admin/ai');
        self::assertResponseRedirects('http://localhost/login');
        foreach (['user', 'editor'] as $account) {
            $this->browser->restart();
            $this->login($account);
            $this->browser->request('GET', '/admin/ai');
            self::assertResponseStatusCodeSame(403);
            foreach (['/admin/ai', '/admin/ai/test'] as $url) {
                $this->browser->request('POST', $url);
                self::assertResponseStatusCodeSame(403);
            }
        }
        $this->browser->request('GET', '/admin/connections');
        self::assertResponseIsSuccessful();
        self::assertSelectorNotExists('#workspace-sidebar a[href="/admin/ai"]');
    }

    public function testANewSiteSavesKeysThenChoosesAModelAndTestsTheConnection(): void
    {
        $this->login();
        $this->browser->request('GET', '/admin/ai');
        self::assertResponseIsSuccessful();
        self::assertTrue($this->browser->getResponse()->headers->hasCacheControlDirective('no-store'));
        self::assertSelectorExists('#workspace-sidebar a.active[href="/admin/ai"]');
        self::assertSelectorTextContains('[data-ai-status]', 'Not set up');
        self::assertSelectorTextContains('[data-ai-next-step]', 'To start, save an API key');
        self::assertSelectorExists('form[action="/admin/ai/test"] button[disabled]');
        // Nothing to turn off yet: the first save turns AI on.
        self::assertSelectorNotExists('input[name="provider_choice[enabled]"]');
        self::assertSelectorTextContains('[data-ai-model-status]', 'Choose a provider to see its models.');

        foreach (['openai' => 'gpt-4o-mini', 'anthropic' => 'claude-haiku-4-5', 'mistral' => 'mistral-small-latest'] as $provider => $model) {
            $key = 'test-secret-'.$provider.'-'.str_repeat('a', 24);
            $this->browser->request('GET', '/admin/ai');
            $this->browser->enableProfiler();
            $this->browser->submitForm('Save key', ['provider_key[provider]' => $provider, 'provider_key[key]' => $key]);
            self::assertResponseRedirects('/admin/ai?provider='.$provider, 303);
            self::assertFalse((bool) $this->browser->getProfile(), 'A submitted key must not reach the profiler.');
            self::assertSame($key, $this->providerKeys->keys[$provider]);

            // The saved key lists its models straight away: the next step needs no refresh.
            $this->browser->followRedirect();
            self::assertSelectorTextContains('.notice[role="status"]', 'API key saved.');
            self::assertSelectorExists('select[name="provider_key[provider]"] option[value="'.$provider.'"][selected]');
            self::assertSelectorExists('select[name="provider_choice[model]"] option[value="'.$model.'"]');
            if ('openai' === $provider) {
                self::assertSelectorExists('select[name="provider_choice[provider]"] option[value="openai"][selected]');
                self::assertSelectorTextContains('[data-ai-next-step]', 'Next: choose a model');
                self::assertSelectorTextContains('[data-ai-model-status]', 'Choose from models available to the saved API key.');
            }
            $this->browser->submitForm('Save AI settings', ['provider_choice[provider]' => $provider, 'provider_choice[model]' => $model]);
            self::assertResponseRedirects('/admin/ai', 303);
            $configuration = $this->ai()->configuration();
            self::assertTrue($configuration->ready());
            self::assertSame([$provider, $model], [$configuration->provider, $configuration->model]);
            $this->browser->followRedirect();
            self::assertSelectorTextContains('[data-ai-status]', 'AI on');
            self::assertSelectorTextContains('[data-ai-key-status="'.$provider.'"]', 'Key saved');
            self::assertInputValueSame('provider_key[key]', '');
            self::assertSelectorExists('select[name="provider_choice[model]"] option[selected][value="'.$model.'"]');
            self::assertStringNotContainsString($key, (string) $this->browser->getResponse()->getContent());

            $this->browser->submitForm('Test connection');
            self::assertResponseRedirects('/admin/ai', 303);
            $this->browser->followRedirect();
            self::assertSelectorTextContains('.notice[role="status"]', 'Connection works.');
        }
        self::assertSame([
            ['openai', 'gpt-4o-mini', 'test-secret-openai-'.str_repeat('a', 24)],
            ['anthropic', 'claude-haiku-4-5', 'test-secret-anthropic-'.str_repeat('a', 24)],
            ['mistral', 'mistral-small-latest', 'test-secret-mistral-'.str_repeat('a', 24)],
        ], $this->tests);
        // The plugins keep no copy of the provider, model or key.
        foreach (self::getContainer()->get(PluginManager::class)->all() as $plugin) {
            self::assertStringNotContainsString('mistral', json_encode($plugin->settings, JSON_THROW_ON_ERROR));
        }

        $this->testFails = true;
        $this->browser->enableProfiler();
        $this->browser->submitForm('Test connection');
        self::assertFalse((bool) $this->browser->getProfile());
        $this->browser->followRedirect();
        self::assertSelectorTextContains('[role="alert"]', 'The connection test failed.');
        self::assertStringNotContainsString('test-secret-mistral', (string) $this->browser->getResponse()->getContent());
    }

    public function testAModelOutsideTheKeysListOrWithoutAKeyIsRefused(): void
    {
        $this->login();
        $this->browser->request('GET', '/admin/ai');
        $form = $this->browser->getCrawler()->selectButton('Save AI settings')->form();
        $values = $form->getPhpValues();
        $values['provider_choice']['provider'] = 'anthropic';
        $values['provider_choice']['model'] = 'claude-haiku-4-5';
        $this->browser->request('POST', '/admin/ai', $values);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('', $this->ai()->configuration()->provider);

        $this->providerKeys->keys['anthropic'] = 'test-anthropic-key';
        $this->browser->request('GET', '/admin/ai?provider=anthropic&refresh=1');
        $this->browser->submitForm('Save AI settings', ['provider_choice[provider]' => 'anthropic', 'provider_choice[model]' => 'claude-haiku-4-5']);
        self::assertResponseRedirects('/admin/ai', 303);
        $this->browser->followRedirect();
        $this->browser->submitForm('Save AI settings', ['provider_choice[provider]' => 'mistral', 'provider_choice[model]' => '']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'Choose a model for the selected provider.');
        self::assertSame('anthropic', $this->ai()->configuration()->provider);
    }

    public function testTurningAiOffKeepsTheChoiceAndPausesEveryFeature(): void
    {
        $this->configureAi('mistral');
        $this->login();
        $this->browser->request('GET', '/admin/ai');
        // The picker sends no model while the list is not loaded; turning AI off keeps the saved one.
        $this->browser->submitForm('Save AI settings', ['provider_choice[enabled]' => false, 'provider_choice[model]' => '']);
        self::assertResponseRedirects('/admin/ai', 303);
        $configuration = $this->ai()->configuration();
        self::assertFalse($configuration->enabled);
        self::assertFalse($configuration->ready());
        self::assertSame(['mistral', 'mistral-small-latest'], [$configuration->provider, $configuration->model]);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('[data-ai-status]', 'AI off');
        self::assertSelectorExists('form[action="/admin/ai/test"] button[disabled]');
    }

    public function testStaleFormsAndFailedWritesKeepThePreviousKey(): void
    {
        $this->configureAi('openai', key: $original = 'test-original-key-'.str_repeat('b', 24));
        $replacement = 'test-replacement-key-'.str_repeat('c', 24);
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/ai');
        $stale = $crawler->selectButton('Save key')->form();
        $this->configureAi('openai', key: $original);
        $this->browser->submit($stale, ['provider_key[key]' => $replacement]);
        self::assertResponseStatusCodeSame(409);
        self::assertSame($original, $this->providerKeys->keys['openai']);
        self::assertStringNotContainsString($replacement, (string) $this->browser->getResponse()->getContent());

        $this->browser->request('POST', '/admin/ai', ['provider_key' => [
            'provider' => 'openai', 'revision' => $this->ai()->configuration()->revision(), 'key' => $replacement, '_token' => 'invalid',
        ]]);
        self::assertResponseStatusCodeSame(422);
        self::assertSame($original, $this->providerKeys->keys['openai']);

        // Another administrator saves while this key is being written: the old key comes back.
        $this->browser->request('GET', '/admin/ai');
        $connection = self::getContainer()->get(EntityManagerInterface::class)->getConnection();
        $this->providerKeys->afterWrite = static function () use ($connection): void {
            $connection->executeStatement("UPDATE ai_settings SET version = version + 1, model = 'gpt-4.1' WHERE id = 'ai'");
        };
        $this->browser->submitForm('Save key', ['provider_key[key]' => $replacement]);
        self::assertResponseStatusCodeSame(409);
        self::assertSame($original, $this->providerKeys->keys['openai']);
        self::assertSame('gpt-4.1', $connection->fetchOne("SELECT model FROM ai_settings WHERE id = 'ai'"));

        $this->browser->request('GET', '/admin/ai');
        $this->providerKeys->afterWrite = static function () use ($replacement): never {
            throw new \DomainException('Vault diagnostic with '.$replacement);
        };
        $this->browser->submitForm('Save key', ['provider_key[key]' => $replacement]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'Check the server secret storage and try again.');
        self::assertStringNotContainsString($replacement, (string) $this->browser->getResponse()->getContent());
        self::assertSame($original, $this->providerKeys->keys['openai']);

        $this->browser->request('GET', '/admin/ai');
        $this->browser->submitForm('Remove saved key', ['provider_key[key]' => $replacement]);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'To remove the saved key, leave the API key field empty.');
        self::assertSame($original, $this->providerKeys->keys['openai']);
        // Without JavaScript, Remove shows for every provider: one without a key says so and changes nothing.
        $this->browser->request('GET', '/admin/ai');
        $revision = $this->ai()->configuration()->revision();
        $this->browser->submitForm('Remove saved key', ['provider_key[provider]' => 'anthropic']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'No API key is saved for this provider.');
        self::assertSame($revision, $this->ai()->configuration()->revision());
        $this->browser->request('GET', '/admin/ai');
        $this->browser->submitForm('Remove saved key');
        self::assertResponseRedirects('/admin/ai?provider=openai', 303);
        self::assertArrayNotHasKey('openai', $this->providerKeys->keys);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('[data-ai-status]', 'API key needed');

        $this->browser->request('POST', '/admin/ai/test', ['form' => ['revision' => $this->ai()->configuration()->revision(), '_token' => 'invalid']]);
        self::assertResponseStatusCodeSame(403);
        self::assertSame([], $this->tests);
    }

    public function testAnInvalidCsrfTokenOnAnEncodedPathNeverReachesTheProfiler(): void
    {
        $this->configureAi('openai', key: 'test-original-key');
        $this->login();
        $this->browser->request('GET', '/admin/ai');
        $data = $this->browser->getCrawler()->selectButton('Save key')->form()->getPhpValues();
        $data['provider_key']['_token'] = 'invalid';
        $data['provider_key']['key'] = 'test-secret-invalid-csrf';
        $this->browser->enableProfiler();
        $this->browser->request('POST', '/admin/%61i', $data);
        self::assertResponseStatusCodeSame(422);
        self::assertFalse($this->browser->getResponse()->headers->has('X-Debug-Token'));
        self::assertFalse((bool) $this->browser->getProfile());
        self::assertSame('test-original-key', $this->providerKeys->keys['openai']);
        self::assertStringNotContainsString('test-secret-invalid-csrf', (string) $this->browser->getResponse()->getContent());
    }

    public function testKeyReadersNeverSeeAKeyBeforeItsSettingsChangeCommits(): void
    {
        $this->configureAi('openai', key: 'test-original-key');
        $this->login();
        $ai = $this->ai();
        $configuration = $ai->configuration();
        $readBlocked = false;
        $this->providerKeys->afterWrite = static function () use ($ai, $configuration, &$readBlocked): void {
            try {
                $ai->key($configuration);
            } catch (AiSettingsChanged) {
                $readBlocked = true;
            }
        };
        $this->browser->request('GET', '/admin/ai');
        $this->browser->submitForm('Save key', ['provider_key[key]' => 'test-replacement-key']);
        self::assertResponseRedirects('/admin/ai?provider=openai', 303);
        self::assertTrue($readBlocked, 'The key is unreadable while it changes.');
        self::assertSame('test-replacement-key', $ai->key($ai->configuration()));

        // Work started with the old settings stops instead of using the new key.
        $this->expectException(AiSettingsChanged::class);
        $ai->key($configuration);
    }

    public function testAnUnreadableKeyIsKeptRatherThanReplaced(): void
    {
        $this->configureAi('openai', key: 'test-original-key');
        $this->providerKeys->unreadable = true;
        $this->login();
        $this->browser->request('GET', '/admin/ai');
        $this->browser->submitForm('Save key', ['provider_key[key]' => 'test-replacement-key']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'The saved API key could not be read.');
        self::assertSame('test-original-key', $this->providerKeys->keys['openai']);
    }

    public function testEveryAiPluginIsListedWithItsStatus(): void
    {
        $plugins = self::getContainer()->get(PluginManager::class);
        foreach (['classifieds', 'events', 'editorial-review', 'analytics'] as $id) {
            $plugins->enable($id, $plugins->get($id)->version);
        }
        $this->login();
        $this->browser->request('GET', '/admin/ai');
        self::assertSelectorCount(5, '[data-ai-usage]');
        self::assertSelectorTextContains('[data-ai-usage="analytics"] .status-badge', 'Waiting for a provider');
        self::assertSelectorExists('[data-ai-usage="analytics"] a[href="/admin/plugins/analytics"]');
        self::assertSelectorTextContains('[data-ai-usage="classifieds"] .status-badge', 'Waiting for a provider');
        self::assertSelectorTextContains('[data-ai-usage="ai-moderation"] .status-badge', 'Plugin disabled');

        $this->configureAi('anthropic');
        $this->browser->request('GET', '/admin/ai');
        self::assertSelectorTextContains('[data-ai-usage="classifieds"] .status-badge', 'Ready');
        self::assertSelectorExists('[data-ai-usage="classifieds"] a[href="/admin/plugins/classifieds"]');
        self::assertSelectorTextContains('[data-ai-usage="events"] .status-badge', 'Ready');
        self::assertSelectorExists('[data-ai-usage="ai-moderation"] a[href="/admin/plugins/ai-moderation"]');
        self::assertSelectorTextContains('[data-ai-usage="editorial-review"] .status-badge', 'Ready');
        // Editorial review has no settings of its own, so nothing links back to it.
        self::assertSelectorNotExists('[data-ai-usage="editorial-review"] a');
        self::assertSelectorTextContains('[data-ai-key-status="anthropic"]', 'Key saved');
        self::assertSelectorTextContains('[data-ai-key-status="openai"]', 'No key saved');
        self::assertSelectorTextContains('#workspace-sidebar a[href="/admin/connections"]', 'AI connections');

        unset($this->providerKeys->keys['anthropic']);
        $this->browser->request('GET', '/admin/ai');
        self::assertSelectorTextContains('[data-ai-status]', 'API key needed');
        self::assertSelectorTextContains('[role="alert"]', 'No Anthropic API key is saved');
        self::assertSelectorTextContains('[data-ai-usage="events"] .status-badge', 'API key needed');
    }

    private function ai(): AiSettings
    {
        return self::getContainer()->get(AiSettings::class);
    }

    private function login(string $account = 'admin'): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'ai-'.$account.'@example.test', '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }
}
