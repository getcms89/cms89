<?php

declare(strict_types=1);

namespace Cms89\Cms\Ai\UI\Http;

use Cms89\Cms\Ai\Application\ConfigureAi;
use Cms89\Cms\Ai\Application\CurrentAiSettings;
use Cms89\Cms\Ai\Contracts\AiConfiguration;
use Cms89\Cms\Ai\Contracts\AiSettingsChanged;
use Cms89\Cms\Ai\Contracts\AiUsageProvider;
use Cms89\Cms\Ai\UI\Form\ProviderChoiceType;
use Cms89\Cms\Ai\UI\Form\ProviderKeyType;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PluginMissing;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Http\OptionalRoute;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\DependencyInjection\Attribute\Target;
use Symfony\Component\Form\ClickableInterface;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryParameter;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Contracts\Translation\TranslatorInterface;

/** One page for the provider, model and keys that every server-side AI feature uses. */
#[IsGranted('ROLE_ADMIN')]
final class AiSettingsController extends AbstractController
{
    private const array PRIVATE_HEADERS = ['Cache-Control' => 'private, no-store', 'X-Robots-Tag' => 'noindex', 'Vary' => 'Accept'];
    private const string MODEL_SESSION = 'ai_settings_models';

    /** @param iterable<AiUsageProvider> $usages */
    public function __construct(
        private readonly CurrentAiSettings $ai,
        private readonly ConfigureAi $configure,
        private readonly PluginManager $plugins,
        private readonly OptionalRoute $routes,
        #[AutowireIterator('app.plugin_ai_usage')] private readonly iterable $usages,
        private readonly TranslatorInterface $translations,
    ) {
    }

    #[Route('/admin/ai', name: 'admin_ai_settings', methods: ['GET', 'POST'])]
    public function settings(
        Request $request,
        #[MapQueryParameter] ?string $provider = null,
        #[MapQueryParameter] bool $refresh = false,
    ): Response {
        $configuration = $this->ai->configuration();
        $provider = isset(AiConfiguration::PROVIDERS[$provider ?? '']) ? $provider : null;
        $refreshProvider = $refresh && $request->isMethod('GET') ? $provider : null;
        $accounts = $this->accounts($request, $configuration, $refreshProvider);
        if (null !== $refreshProvider && 'json' === $request->getPreferredFormat()) {
            return $this->json($accounts[$refreshProvider], headers: self::PRIVATE_HEADERS);
        }

        $keys = $savedKeys = [];
        foreach (AiConfiguration::PROVIDERS as $id => $name) {
            $savedKeys[$id] = $this->ai->hasKey($id);
            $keys[$id] = ['name' => $name, 'saved' => $savedKeys[$id]];
        }
        // Before AI is set up, both forms start on the provider whose key was just saved, or the first with a key.
        $firstKey = array_search(true, $savedKeys, true);
        $suggested = $provider ?? (false === $firstKey ? null : $firstKey);

        $action = $this->generateUrl('admin_ai_settings');
        $choiceForm = $this->createForm(ProviderChoiceType::class, [
            'revision' => $configuration->revision(),
            'provider' => $refreshProvider ?? ('' === $configuration->provider ? $suggested ?? '' : $configuration->provider),
            'model' => null === $refreshProvider || $refreshProvider === $configuration->provider ? $configuration->model : '',
            'enabled' => $configuration->enabled,
        ], [
            'action' => $action, 'csrf_token_id' => 'ai-provider-choice', 'account_models' => $accounts,
            'saved_provider' => $configuration->provider, 'saved_model' => $configuration->model,
        ])->handleRequest($request);
        $keyForm = $this->createForm(ProviderKeyType::class, [
            'revision' => $configuration->revision(),
            'provider' => $provider ?? ('' === $configuration->provider ? $suggested ?? array_key_first(AiConfiguration::PROVIDERS) : $configuration->provider),
        ], ['action' => $action, 'csrf_token_id' => 'ai-provider-key', 'saved_keys' => $savedKeys])->handleRequest($request);

        $status = Response::HTTP_OK;
        foreach ([$choiceForm, $keyForm] as $form) {
            if (!$form->isSubmitted()) {
                continue;
            }
            $status = Response::HTTP_UNPROCESSABLE_ENTITY;
            if (!$form->isValid()) {
                break;
            }
            try {
                if ($form === $choiceForm) {
                    $this->choose($form);

                    return $this->redirectToRoute('admin_ai_settings', status: Response::HTTP_SEE_OTHER);
                }
                $saved = $this->changeKey($request, $form);

                return $this->redirectToRoute('admin_ai_settings', ['provider' => $saved], Response::HTTP_SEE_OTHER);
            } catch (AiSettingsChanged) {
                $status = Response::HTTP_CONFLICT;
                $form->addError(new FormError($this->translations->trans('AI settings changed. Reload this page and try again.', domain: 'ai_settings')));
            } catch (UserFacingError $error) {
                $form->addError(new FormError($this->translations->trans($error->getMessage(), domain: 'ai_settings')));
            }
            break;
        }

        return $this->render('@ai/settings.html.twig', [
            'configuration' => $configuration,
            'status' => $this->status($configuration),
            'choice_form' => $choiceForm->createView(),
            'key_form' => $keyForm->createView(),
            'test_form' => $this->testForm($configuration)->createView(),
            'keys' => $keys,
            'usages' => $this->usages($configuration),
        ], new Response(status: $status, headers: self::PRIVATE_HEADERS));
    }

    #[Route('/admin/ai/test', name: 'admin_ai_test', methods: ['POST'])]
    public function test(Request $request, #[Target('ai_provider_test.limiter')] RateLimiterFactoryInterface $limiter): Response
    {
        $form = $this->testForm($this->ai->configuration())->handleRequest($request);
        if (!$form->isSubmitted() || !$form->isValid()) {
            throw $this->createAccessDeniedException('Reload AI settings before testing the connection.');
        }
        try {
            if (!$limiter->create('admin')->consume()->isAccepted()) {
                throw new UserFacingError('Too many tests in a short time. Try again later.');
            }
            $this->configure->test((string) $form->get('revision')->getData());
            $this->addFlash('success', $this->translations->trans('Connection works. The provider answered with the saved model.', domain: 'ai_settings'));
        } catch (AiSettingsChanged) {
            $this->addFlash('error', $this->translations->trans('AI settings changed. Reload this page and try again.', domain: 'ai_settings'));
        } catch (UserFacingError $error) {
            $this->addFlash('error', $this->translations->trans($error->getMessage(), domain: 'ai_settings'));
        }

        return $this->redirectToRoute('admin_ai_settings', status: Response::HTTP_SEE_OTHER);
    }

    /** @param FormInterface<array<string, mixed>> $form */
    private function choose(FormInterface $form): void
    {
        /** @var array{revision: string, provider: string, model?: string, enabled?: bool} $data */
        $data = $form->getData();
        $this->configure->choose($data['revision'], $data['provider'], (string) ($data['model'] ?? ''), (bool) ($data['enabled'] ?? false));
        $this->addFlash('success', $this->translations->trans('AI settings saved.', domain: 'ai_settings'));
    }

    /**
     * Saves or removes a key. A saved key lists its models straight away, so the next step is ready.
     *
     * @param FormInterface<array<string, mixed>> $form
     *
     * @return string the provider whose key changed
     */
    private function changeKey(Request $request, FormInterface $form): string
    {
        /** @var array{revision: string, provider: string, key?: string} $data */
        $data = $form->getData();
        $provider = $data['provider'];
        $remove = $form->get('remove');
        if ($remove instanceof ClickableInterface && $remove->isClicked()) {
            if ('' !== trim($data['key'] ?? '')) {
                throw new UserFacingError('To remove the saved key, leave the API key field empty.');
            }
            $this->configure->removeKey($data['revision'], $provider);
            $this->addFlash('success', $this->translations->trans('API key removed.', domain: 'ai_settings'));

            return $provider;
        }
        $this->configure->saveKey($data['revision'], $provider, $data['key'] ?? '');
        $account = $this->accounts($request, $this->ai->configuration(), $provider)[$provider];
        $parameters = ['%provider%' => AiConfiguration::PROVIDERS[$provider]];
        if ('denied' === $account['status']) {
            $this->addFlash('error', $this->translations->trans('API key saved, but %provider% refused it. Check the key and save it again.', $parameters, 'ai_settings'));
        } else {
            $this->addFlash('success', $this->translations->trans('API key saved.', domain: 'ai_settings'));
        }

        return $provider;
    }

    /**
     * Model lists stay in the session, so opening the page never waits on a provider. A list loads
     * again when the page opens a few minutes after it was loaded, but a model chosen from it can
     * still be saved: ConfigureAi::choose checks the choice with the provider anyway.
     *
     * @return array<string, array{models: list<string>, status: string}>
     */
    private function accounts(Request $request, AiConfiguration $configuration, ?string $refresh): array
    {
        $session = $request->getSession();
        $saved = $session->get(self::MODEL_SESSION, []);
        $revision = $configuration->revision();
        if (!is_array($saved) || ($saved['revision'] ?? null) !== $revision || !is_array($saved['loaded'] ?? null)) {
            $saved = ['revision' => $revision, 'accounts' => [], 'loaded' => []];
        }
        if ($request->isMethod('GET')) {
            foreach ($saved['loaded'] as $id => $loaded) {
                if ($loaded <= time() - 300) {
                    unset($saved['accounts'][$id]);
                }
            }
        }
        if (null !== $refresh) {
            $saved['accounts'][$refresh] = $this->configure->models($refresh, true);
            $saved['loaded'][$refresh] = time();
            $session->set(self::MODEL_SESSION, $saved);
        }
        $accounts = $saved['accounts'];
        foreach (AiConfiguration::PROVIDERS as $id => $name) {
            $accounts[$id] ??= ['models' => [], 'status' => $this->ai->hasKey($id) ? 'refresh' : 'missing'];
        }

        return $accounts;
    }

    /** @return FormInterface<array<string, mixed>> */
    private function testForm(AiConfiguration $configuration): FormInterface
    {
        return $this->createFormBuilder(['revision' => $configuration->revision()], [
            'action' => $this->generateUrl('admin_ai_test'), 'csrf_token_id' => 'ai-connection-test',
        ])->add('revision', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/\A[a-f0-9]{64}\z/D')]])->getForm();
    }

    /** @return 'not-set'|'off'|'key-needed'|'ready' */
    private function status(AiConfiguration $configuration): string
    {
        return match (true) {
            '' === $configuration->provider => 'not-set',
            !$configuration->enabled => 'off',
            !$configuration->keySaved => 'key-needed',
            default => 'ready',
        };
    }

    /** @return list<array{id: string, name: string, description: string, status: string, url: ?string}> */
    private function usages(AiConfiguration $configuration): array
    {
        $usages = [];
        foreach ($this->usages as $provider) {
            $usage = $provider->aiUsage();
            try {
                $plugin = $this->plugins->get($usage->pluginId);
            } catch (PluginMissing) {
                continue;
            }
            // Plugins without settings of their own get no link: this page is where they are configured.
            $route = $usage->settingsRoute ?? $plugin->settingsRoute;
            $usages[] = [
                'id' => $plugin->id,
                'name' => $plugin->name,
                'description' => $usage->description,
                'status' => match (true) {
                    !$this->plugins->isEnabled($plugin->id) => 'Plugin disabled',
                    'not-set' === $this->status($configuration) => 'Waiting for a provider',
                    !$configuration->enabled => 'AI off',
                    !$configuration->keySaved => 'API key needed',
                    default => 'Ready',
                },
                'url' => $this->routes->generate($route, $usage->routeParameters),
            ];
        }
        usort($usages, static fn (array $a, array $b): int => strnatcasecmp($a['name'], $b['name']));

        return $usages;
    }
}
