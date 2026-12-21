<?php

declare(strict_types=1);

namespace App\Tests\Ai;

use App\Tests\Support\ConfiguresAi;
use App\Tests\Support\UsesIsolatedDatabase;
use Cms89\Cms\Ai\Contracts\AiConfiguration;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Ai\Infrastructure\Ai\ProviderAccountModels;
use Cms89\Cms\Identity\Domain\User;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Identity\Infrastructure\Security\SecurityUser;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

final class AiModelPickerTest extends WebTestCase
{
    use ConfiguresAi;
    use UsesIsolatedDatabase;

    private KernelBrowser $browser;
    private MockHttpClient $http;

    protected function setUp(): void
    {
        $this->useIsolatedDatabase();
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->createIsolatedSchema(self::getContainer()->get(EntityManagerInterface::class));
        $admin = new User('admin@example.test', 'unused-encoded-password', 'admin');
        self::getContainer()->get(UserRepository::class)->save($admin);
        $this->browser->loginUser(new SecurityUser($admin));

        $this->http = new MockHttpClient(static function (string $method, string $url, array $options): MockResponse {
            $key = $options['normalized_headers']['authorization'][0] ?? $options['normalized_headers']['x-api-key'][0] ?? '';
            $rows = match ($key) {
                'Authorization: Bearer example-openai-key' => [['id' => 'gpt-4o-mini'], ['id' => 'gpt-image-1']],
                'Authorization: Bearer example-mistral-large' => [['id' => 'mistral-large-4', 'aliases' => ['mistral-large-latest']], ['id' => 'mistral-ocr-latest']],
                'Authorization: Bearer example-mistral-small' => [['id' => 'mistral-small-2603', 'aliases' => ['mistral-small-latest']]],
                default => null,
            };

            return null === $rows ? new MockResponse('{"message":"provider diagnostic"}', ['http_code' => 403])
                : new MockResponse(json_encode(['data' => $rows], JSON_THROW_ON_ERROR));
        });
        $this->useAiFixtures(new ProviderAccountModels($this->http, new ArrayAdapter(), 'test-secret'));
        $this->configureAi('openai', 'gpt-4o-mini', 'example-openai-key');
        $this->providerKeys->keys['mistral'] = 'example-mistral-large';
    }

    public function testThePickerLoadsCompatibleModelsExplicitlyAndRejectsCrossProviderChoices(): void
    {
        $path = '/admin/ai';
        $this->browser->request('GET', $path);
        self::assertResponseIsSuccessful();
        self::assertSelectorExists('select[data-ai-model] option[value="gpt-4o-mini"][selected]');
        self::assertSelectorNotExists('select[data-ai-model] option[value="mistral-large-latest"]');
        self::assertSame(0, $this->http->getRequestsCount(), 'Opening the page never waits on a provider.');

        $this->browser->request('GET', $path.'?provider=mistral&refresh=1', server: ['HTTP_ACCEPT' => 'application/json']);
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Vary', 'Accept');
        self::assertSame(['models' => ['mistral-large-4', 'mistral-large-latest'], 'status' => 'ready'],
            json_decode((string) $this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR));

        $this->browser->request('GET', $path);
        self::assertSelectorExists('optgroup[label="Mistral"] option[value="mistral-large-latest"]');
        self::assertSelectorNotExists('select[data-ai-model] option[value="mistral-ocr-latest"]');
        $this->browser->submitForm('Save AI settings', ['provider_choice[provider]' => 'mistral', 'provider_choice[model]' => 'gpt-4o-mini']);
        self::assertResponseStatusCodeSame(422);
        self::assertSelectorTextContains('.form-errors', 'Choose a model available to the saved API key.');
        self::assertSame('openai', $this->configuration()->provider);

        $this->browser->request('GET', $path);
        $this->browser->submitForm('Save AI settings', ['provider_choice[provider]' => 'mistral', 'provider_choice[model]' => 'mistral-large-latest']);
        self::assertResponseRedirects($path, 303);
        self::assertSame('mistral', $this->configuration()->provider);
        self::assertSame('mistral-large-latest', $this->configuration()->model);
        self::assertSame(1, $this->http->getRequestsCount(), 'Saving uses the list the page already loaded.');
    }

    public function testReplacingTheKeyListsItsModelsWithoutChangingTheSavedModel(): void
    {
        $path = '/admin/ai';
        $this->browser->request('GET', $path.'?provider=mistral&refresh=1');
        self::assertSelectorExists('optgroup[label="Mistral"] option[value="mistral-large-latest"]');
        $this->browser->submitForm('Save AI settings', ['provider_choice[provider]' => 'mistral', 'provider_choice[model]' => 'mistral-large-latest']);
        $this->browser->followRedirect();
        $this->browser->submitForm('Save key', ['provider_key[provider]' => 'mistral', 'provider_key[key]' => 'example-mistral-small']);
        self::assertResponseRedirects($path.'?provider=mistral', 303);
        $this->browser->followRedirect();
        // The old key's list is gone and the new key's models are ready; the saved model stays until changed.
        self::assertSelectorExists('select[data-ai-model] option[value="mistral-large-latest"][selected]');
        self::assertSelectorNotExists('select[data-ai-model] option[value="mistral-large-4"]');
        self::assertSelectorExists('select[data-ai-model] option[value="mistral-small-latest"]');
        self::assertSelectorExists('select[data-ai-provider] option[value="mistral"][data-ai-model-state="ready"]');
        self::assertSame(2, $this->http->getRequestsCount());
        self::assertStringNotContainsString('example-mistral-small', (string) $this->browser->getResponse()->getContent());

        $this->browser->request('GET', $path);
        self::assertSelectorExists('select[data-ai-model] option[value="mistral-small-latest"]');
        self::assertSame(2, $this->http->getRequestsCount(), 'The list stays in the session.');
    }

    public function testAKeyTheProviderRefusesIsReportedWhenSaved(): void
    {
        $this->browser->request('GET', '/admin/ai');
        $this->browser->submitForm('Save key', ['provider_key[provider]' => 'anthropic', 'provider_key[key]' => 'revoked-key']);
        self::assertResponseRedirects('/admin/ai?provider=anthropic', 303);
        $this->browser->followRedirect();
        self::assertSelectorTextContains('[role="alert"]', 'API key saved, but Anthropic refused it.');
        self::assertSelectorExists('select[data-ai-provider] option[value="anthropic"][data-ai-model-state="denied"]');
        self::assertSelectorExists('[data-ai-key-status="anthropic"]');
        self::assertStringNotContainsString('provider diagnostic', (string) $this->browser->getResponse()->getContent());
    }

    public function testAFreshSiteOffersTheModelsOfItsFirstKeyWithoutARefresh(): void
    {
        // A fresh site with only a Mistral key: the screen from the bug report.
        $entities = self::getContainer()->get(EntityManagerInterface::class);
        $entities->getConnection()->executeStatement('DELETE FROM ai_settings');
        $entities->clear();
        $this->providerKeys->keys = ['mistral' => 'example-mistral-large'];
        $this->browser->request('GET', '/admin/ai');
        self::assertSelectorTextContains('[data-ai-status]', 'Not set up');
        self::assertSelectorTextContains('[data-ai-next-step]', 'Next: choose a model');
        self::assertSelectorExists('select[data-ai-provider] option[value="mistral"][selected][data-ai-model-state="refresh"]');
        self::assertSelectorExists('select[name="provider_key[provider]"] option[value="mistral"][selected][data-ai-key-saved]');
        // cms.js loads the list by itself; the status line is there to say so.
        self::assertSelectorTextContains('[data-ai-model-status]', 'Models for this provider load from its saved API key.');
        self::assertSame(0, $this->http->getRequestsCount());

        $this->browser->request('GET', '/admin/ai?provider=mistral&refresh=1', server: ['HTTP_ACCEPT' => 'application/json']);
        $this->browser->request('GET', '/admin/ai');
        $this->browser->submitForm('Save AI settings', ['provider_choice[model]' => 'mistral-large-latest']);
        self::assertResponseRedirects('/admin/ai', 303);
        $configuration = $this->configuration();
        self::assertSame(['mistral', 'mistral-large-latest', true], [$configuration->provider, $configuration->model, $configuration->enabled]);
    }

    public function testADeniedKeyExplainsWhyNoModelsAreListed(): void
    {
        $this->providerKeys->keys['anthropic'] = 'revoked-key';
        $this->browser->request('GET', '/admin/ai?provider=anthropic&refresh=1', server: ['HTTP_ACCEPT' => 'application/json']);
        self::assertSame(['models' => [], 'status' => 'denied'], json_decode((string) $this->browser->getResponse()->getContent(), true, flags: JSON_THROW_ON_ERROR));
        $this->browser->request('GET', '/admin/ai?provider=anthropic&refresh=1');
        self::assertSelectorTextContains('[data-ai-model-status]', 'This API key could not list models.');
        self::assertStringNotContainsString('provider diagnostic', (string) $this->browser->getResponse()->getContent());
    }

    public function testThePickerSaysWhatItIsDoingInTheSitesLanguage(): void
    {
        $crawler = $this->browser->request('GET', '/admin/ai');
        $messages = json_decode((string) $crawler->filter('select[data-ai-model]')->attr('data-ai-model-messages'), true, flags: JSON_THROW_ON_ERROR);
        self::assertSame('Loading models for %provider%…', $messages['loading']);
        self::assertSame('This account lists no compatible models.', $messages['empty']);
        $translator = self::getContainer()->get('translator');
        foreach ($messages as $message) {
            self::assertNotSame($message, $translator->trans($message, [], 'ai_settings', 'fr'), 'No French for: '.$message);
        }
    }

    public function testAModelChosenFromAListThatHasSinceExpiredCanStillBeSaved(): void
    {
        $crawler = $this->browser->request('GET', '/admin/ai?provider=mistral&refresh=1');
        $form = $crawler->selectButton('Save AI settings')->form(['provider_choice[provider]' => 'mistral', 'provider_choice[model]' => 'mistral-large-latest']);
        // Five minutes pass before the choice is saved.
        $session = $this->browser->getRequest()->getSession();
        $lists = $session->get('ai_settings_models');
        $lists['loaded']['mistral'] -= 301;
        $session->set('ai_settings_models', $lists);
        $session->save();
        // Opening the page again would load the list again.
        $this->browser->request('GET', '/admin/ai');
        self::assertSelectorExists('select[data-ai-provider] option[value="mistral"][data-ai-model-state="refresh"]');

        $this->browser->submit($form);
        self::assertResponseRedirects('/admin/ai', 303);
        self::assertSame('mistral-large-latest', $this->configuration()->model);
    }

    private function configuration(): AiConfiguration
    {
        return self::getContainer()->get(AiSettings::class)->configuration();
    }
}
