<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\UI\Http;

use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Plugins\Contracts\AiModerationAdvisor;
use Cms89\Cms\Plugins\Contracts\AiModerationSubject;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryParameter;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints as Assert;

#[IsGranted('ROLE_ADMIN')]
final class AiModerationController extends AbstractController
{
    private const array PRIVATE_HEADERS = ['Cache-Control' => 'private, no-store', 'X-Robots-Tag' => 'noindex'];

    public function __construct(
        private readonly PluginManager $plugins,
        private readonly PluginListContext $list,
        #[AutowireIterator('app.ai_moderation_subject')] private readonly iterable $subjects,
        private readonly AiSettings $ai,
        private readonly ?AiModerationAdvisor $advisor = null,
    ) {
    }

    #[Route('/admin/plugins/{pluginId}/ai-review/{id}', name: 'admin_plugin_ai_review', requirements: ['pluginId' => '[a-z0-9-]+', 'id' => '[a-f0-9]{32}'], methods: ['GET', 'POST'])]
    public function review(
        string $pluginId,
        string $id,
        Request $request,
        #[MapQueryParameter] ?string $status = null,
        #[MapQueryParameter] ?string $q = null,
        #[MapQueryParameter] ?int $page = null,
    ): Response {
        $returnContext = [];
        if (null !== $status && preg_match('/\A[a-z_-]{1,24}\z/D', $status)) {
            $returnContext['status'] = $status;
        }
        if (null !== $q && '' !== trim($q)) {
            $returnContext['q'] = mb_substr(trim($q), 0, 100);
        }
        if (null !== $page && $page > 1 && $page <= 10000) {
            $returnContext['page'] = $page;
        }
        $subject = $this->subject($pluginId);
        $submission = $subject->pending($id) ?? throw $this->createNotFoundException();
        $plugin = $this->plugins->get($pluginId);
        $context = $this->list->parameters();
        $configuration = $this->ai->configuration();
        $available = $this->plugins->isEnabled($pluginId) && null !== $this->advisor && $configuration->ready();
        $token = 'plugin-ai-review:'.$pluginId.':'.$id;
        $form = $this->createFormBuilder([
            'revision' => (string) $submission->version,
            'configuration' => $configuration->revision(),
            'usage' => (string) $plugin->version,
        ], ['csrf_token_id' => $token])
            ->add('revision', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/\A\d{1,9}\z/D')]])
            ->add('configuration', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/\A[a-f0-9]{64}\z/D')]])
            ->add('usage', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/\A\d{1,9}\z/D')]])
            ->getForm()->handleRequest($request);
        $status = $form->isSubmitted() ? Response::HTTP_UNPROCESSABLE_ENTITY : Response::HTTP_OK;
        $advice = null;
        $issue = null;

        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();
            if (!$available) {
                $status = Response::HTTP_SERVICE_UNAVAILABLE;
                $issue = 'AI advice is unavailable. You can continue with manual moderation.';
            } elseif ((int) $data['revision'] !== $submission->version || $data['configuration'] !== $configuration->revision()
                || (int) $data['usage'] !== $plugin->version) {
                $status = Response::HTTP_CONFLICT;
                $issue = 'The submission or AI settings changed. Reload this page to review the saved version.';
            } else {
                try {
                    $advice = $this->advisor->assess($configuration, $submission);
                    $latest = $this->plugins->get($pluginId);
                    if ($subject->pending($id)?->version !== $submission->version || !$this->plugins->isEnabled($pluginId) || $latest->version !== $plugin->version) {
                        $advice = null;
                        $status = Response::HTTP_CONFLICT;
                        $issue = 'The submission changed while the provider was reviewing it. Reload to review the saved version.';
                    } elseif ($this->ai->configuration()->revision() !== $configuration->revision()) {
                        $advice = null;
                        $status = Response::HTTP_CONFLICT;
                        $issue = 'The submission or AI settings changed. Reload this page to review the saved version.';
                    } else {
                        $status = Response::HTTP_OK;
                    }
                } catch (\RuntimeException|\DomainException) {
                    // Any provider failure falls back to manual moderation; its message is not shown.
                    $status = Response::HTTP_SERVICE_UNAVAILABLE;
                    $issue = 'The provider could not complete its review. Check the AI settings or continue with manual moderation.';
                }
            }
        }

        return $this->render('@plugins/ai_moderation_review.html.twig', [
            'plugin' => $plugin, 'plugin_context' => $context, 'form' => $form->createView(), 'submission' => $submission,
            'available' => $available, 'review_route' => $subject->reviewRoute(), 'id' => $id,
            'review_context' => $returnContext + $context,
            'provider' => $configuration->providerName(), 'model' => $configuration->model, 'advice' => $advice, 'issue' => $issue,
        ], new Response(status: $status, headers: self::PRIVATE_HEADERS));
    }

    private function subject(string $pluginId): AiModerationSubject
    {
        foreach ($this->subjects as $subject) {
            if ($subject->pluginId() === $pluginId) {
                return $subject;
            }
        }

        throw $this->createNotFoundException();
    }
}
