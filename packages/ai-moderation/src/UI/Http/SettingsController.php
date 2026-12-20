<?php

declare(strict_types=1);

namespace Cms89\AiModeration\UI\Http;

use Cms89\AiModeration\Application\SaveModerationSettings;
use Cms89\AiModeration\UI\Form\SettingsType;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class SettingsController extends AbstractController
{
    public function __construct(
        private readonly PluginManager $plugins,
        private readonly AiSettings $ai,
        private readonly SaveModerationSettings $settings,
    ) {
    }

    #[Route('/admin/plugins/ai-moderation', name: 'admin_ai_moderation', methods: ['GET', 'POST'])]
    public function settings(Request $request, PluginListContext $list): Response
    {
        $plugin = $this->plugins->get('ai-moderation');
        $context = $list->parameters();
        $form = $this->createForm(SettingsType::class, array_intersect_key($plugin->settings, array_flip(['rules', 'action', 'processing'])) + [
            'version' => (string) $plugin->version,
        ])->handleRequest($request);
        $status = $form->isSubmitted() ? Response::HTTP_UNPROCESSABLE_ENTITY : Response::HTTP_OK;
        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();
            try {
                $this->settings->savePolicy((int) $data['version'], $data['rules'], $data['action'], $data['processing']);
                $this->addFlash('success', 'AI moderation settings saved.');

                return $this->redirectToRoute('admin_ai_moderation', $context, Response::HTTP_SEE_OTHER);
            } catch (PluginConflict $error) {
                $form->addError(new FormError($error->getMessage()));
                $status = Response::HTTP_CONFLICT;
            } catch (UserFacingError $error) {
                $form->addError(new FormError($error->getMessage()));
            }
        }

        return $this->render('@Cms89AiModeration/settings.html.twig', [
            'plugin' => $plugin, 'active' => $this->plugins->isEnabled('ai-moderation'),
            'form' => $form->createView(), 'plugin_context' => $context, 'ai' => $this->ai->configuration(),
        ], new Response(status: $status, headers: ['Cache-Control' => 'private, no-store']));
    }
}
