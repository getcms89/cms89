<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\UI\Http;

use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Ai\Contracts\AiUsageProvider;
use Cms89\Cms\Plugins\Contracts\BrowserPluginInstaller;
use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginInstaller;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PluginMissing;
use Cms89\Cms\Plugins\Contracts\PluginView;
use Cms89\Cms\Plugins\UI\Form\PluginSwitchType;
use Cms89\Cms\Plugins\UI\Form\PluginUploadType;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Http\OptionalRoute;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormFactoryInterface;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Csrf\CsrfTokenManagerInterface;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
#[Route('/admin/plugins')]
final class PluginAdminController extends AbstractController
{
    /** @param iterable<AiUsageProvider> $aiUsages */
    public function __construct(
        private readonly PluginManager $plugins,
        private readonly PluginInstaller $installer,
        private readonly OptionalRoute $routes,
        private readonly FormFactoryInterface $forms,
        private readonly AiSettings $ai,
        #[AutowireIterator('app.plugin_ai_usage')] private readonly iterable $aiUsages,
    ) {
    }

    #[Route('', name: 'admin_plugins', methods: ['GET'])]
    public function index(
        #[MapQueryString(validationFailedStatusCode: 400)] PluginQuery $query = new PluginQuery(),
    ): Response {
        return $this->screen($query);
    }

    #[Route('/upload', name: 'admin_plugin_upload', methods: ['POST'])]
    #[IsGranted('IS_AUTHENTICATED_FULLY')]
    public function upload(Request $request, CsrfTokenManagerInterface $tokens): Response
    {
        if (!$this->installer->available()) {
            throw $this->createAccessDeniedException();
        }
        $form = $this->uploadForm();
        $form->handleRequest($request);
        if (!$form->isSubmitted()) {
            $form->addError(new FormError('Choose a plugin ZIP file.'));
        } elseif ($form->isValid()) {
            $file = $form->get('archive')->getData();
            if ($file instanceof UploadedFile) {
                try {
                    if ('cli' !== PHP_SAPI && $this->installer instanceof BrowserPluginInstaller) {
                        $csrf = $tokens->getToken('plugin_finish')->getValue();

                        return $this->render('@plugins/finish.html.twig', [
                            'csrf' => $csrf,
                            'ticket' => $this->installer->stage(null, $file->getPathname(), $csrf), 'action' => 'installation',
                        ], new Response(headers: ['Cache-Control' => 'private, no-store']));
                    }
                    $id = $this->installer->install($file->getPathname());
                    $this->addFlash('success', 'Plugin installed. Enable it when you are ready.');

                    return $this->redirectToRoute('admin_plugins', ['_fragment' => 'plugin-'.$id], 303);
                } catch (UserFacingError $error) {
                    $form->addError(new FormError($error->getMessage()));
                }
            }
        }

        return $this->screen(new PluginQuery(), status: 422, upload: $form);
    }

    /** @return FormInterface<array<string, mixed>> */
    private function uploadForm(): FormInterface
    {
        return $this->createForm(PluginUploadType::class, null, [
            'action' => $this->generateUrl('admin_plugin_upload'),
            'csrf_token_id' => 'plugin_upload',
        ]);
    }

    #[Route('/{id}/{action}', name: 'admin_plugin_switch', methods: ['POST'], requirements: ['id' => '[a-z][a-z0-9]*(?:-[a-z0-9]+)*', 'action' => 'enable|disable'])]
    public function change(
        string $id,
        string $action,
        Request $request,
        #[MapQueryString(validationFailedStatusCode: 400)] PluginQuery $query = new PluginQuery(),
    ): Response {
        try {
            $plugin = $this->plugins->get($id);
        } catch (PluginMissing) {
            throw $this->createNotFoundException();
        }
        $form = $this->switchForm($plugin, $query);
        $form->handleRequest($request);
        if (!$form->isSubmitted()) {
            $form->addError(new FormError('The plugin action was missing. Try again.'));
        }
        if (!$form->isSubmitted() || !$form->isValid()) {
            return $this->screen($query, $id, $form, 422);
        }
        $data = $form->getData();
        try {
            if ('enable' === $action) {
                $this->plugins->enable($id, (int) $data['version']);
            } else {
                $this->plugins->disable($id, (int) $data['version']);
            }
        } catch (PluginConflict|UserFacingError $error) {
            $form->addError(new FormError($error->getMessage()));

            return $this->screen($query, $id, $form, $error instanceof PluginConflict ? 409 : 422);
        }
        $this->addFlash('success', $plugin->name.('enable' === $action
            ? ' enabled. Its features are now available.'
            : ' disabled. Its content, settings and saved data are kept.'));
        if ('enable' === $action && $this->usesAi($id)) {
            $ai = $this->ai->configuration();
            $warning = match (true) {
                '' === $ai->provider => 'Its AI features need a provider. Choose one and save its API key in AI settings.',
                !$ai->enabled => 'Its AI features stay off until you turn AI back on in AI settings.',
                !$ai->keySaved => 'Its AI features need an API key. Add one in AI settings.',
                default => null,
            };
            if (null !== $warning) {
                $this->addFlash('warning', $warning);
            }
        }

        return $this->redirectToRoute('admin_plugins', $query->parameters(), 303);
    }

    /** @param FormInterface<array<string, mixed>>|null $upload */
    private function screen(
        PluginQuery $query,
        ?string $submittedId = null,
        ?FormInterface $submitted = null,
        int $status = 200,
        ?FormInterface $upload = null,
    ): Response {
        $installed = $this->plugins->all();
        $names = $dependents = [];
        foreach ($installed as $plugin) {
            $names[$plugin->id] = $plugin->name;
            if ($plugin->enabled && !$plugin->blockedByCycle) {
                foreach ($plugin->requires as $dependency) {
                    $dependents[$dependency][$plugin->id] = $plugin->name;
                }
            }
        }

        $search = trim($query->q);
        $counts = ['all' => 0, 'enabled' => 0, 'disabled' => 0];
        $cards = [];
        foreach ($installed as $plugin) {
            $pluginStatus = $plugin->enabled ? 'enabled' : 'disabled';
            $matchesSearch = '' === $search || false !== mb_stripos($plugin->name.' '.$plugin->id.' '.$plugin->description, $search);
            if ($matchesSearch) {
                ++$counts['all'];
                ++$counts[$pluginStatus];
            }
            $matchesFilter = $matchesSearch && ('all' === $query->status || $pluginStatus === $query->status);
            if (!$matchesFilter && $plugin->id !== $submittedId) {
                continue;
            }

            $requirements = [];
            foreach ($plugin->requires as $id) {
                $requirements[$id] = $names[$id] ?? null;
            }
            $cards[] = [
                'plugin' => $plugin,
                'zip' => null !== $this->installer->revision($plugin->id),
                'form' => $this->switchForm($plugin, $query)->createView(),
                'errors' => $plugin->id === $submittedId ? $submitted?->createView() : null,
                'matches_filter' => $matchesFilter,
                'settings_url' => $this->routes->generate($plugin->settingsRoute, ['_query' => $query->context()]),
                'requirements' => $requirements,
                'dependents' => $dependents[$plugin->id] ?? [],
            ];
        }

        return $this->render('@plugins/index.html.twig', [
            'upload' => $this->installer->available() && $this->isGranted('IS_AUTHENTICATED_FULLY')
                ? ($upload ?? $this->uploadForm())->createView() : null,
            'cards' => $cards,
            'counts' => $counts,
            'installed_count' => count($installed),
            'query' => $query,
            'search' => $search,
        ], new Response(status: $status, headers: ['Cache-Control' => 'private, no-store']));
    }

    private function switchForm(PluginView $plugin, PluginQuery $query): FormInterface
    {
        return $this->forms->createNamed('plugin_switch_'.$plugin->id, PluginSwitchType::class, ['version' => $plugin->version], [
            'action' => $this->generateUrl('admin_plugin_switch', [
                'id' => $plugin->id,
                'action' => $plugin->enabled ? 'disable' : 'enable',
                ...$query->parameters(),
            ]),
            'csrf_token_id' => 'plugin_switch_'.$plugin->id,
        ]);
    }

    private function usesAi(string $pluginId): bool
    {
        foreach ($this->aiUsages as $usage) {
            if ($usage->aiUsage()->pluginId === $pluginId) {
                return true;
            }
        }

        return false;
    }
}
