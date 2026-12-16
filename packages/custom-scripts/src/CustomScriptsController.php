<?php

declare(strict_types=1);

namespace Cms89\CustomScripts;

use Cms89\Cms\Identity\Contracts\ActiveAccounts;
use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\CustomScripts\Application\ScriptRevisions;
use Cms89\CustomScripts\Domain\ScriptRevision;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\ClickableInterface;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryParameter;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints as Assert;

#[IsGranted('ROLE_ADMIN')]
final class CustomScriptsController extends AbstractController
{
    #[Route('/admin/plugins/custom-scripts/{id}', name: 'admin_custom_scripts', requirements: ['id' => '[a-f0-9]{32}'], methods: ['GET', 'POST'])]
    public function edit(Request $request, PluginManager $plugins, CustomScriptsPlugin $provider, ActiveAccounts $accounts, ScriptRevisions $revisions, PluginListContext $list, ?string $id = null,
        #[MapQueryParameter] ?string $revision = null): Response
    {
        $author = $accounts->idByEmail($this->getUser()?->getUserIdentifier() ?? '') ?? '';
        if (!$provider->canEdit($author)) {
            return $this->render('@Cms89CustomScripts/access.html.twig', ['author' => $author], new Response(status: 403, headers: ['Cache-Control' => 'no-store']));
        }
        $plugin = $plugins->get('custom-scripts');
        $items = $plugin->settings['items'];
        $current = null === $id ? null : ($items[$id] ?? throw $this->createNotFoundException());
        $ids = null === $current ? [] : [$current['revision'], ...$current['history']];
        $snapshots = $revisions->load($ids);
        $history = [];
        foreach ($current['history'] ?? [] as $key) {
            if (isset($snapshots[$key])) {
                $history[$key] = $snapshots[$key];
            }
        }
        $initial = null === $current ? null : ($snapshots[$current['revision']] ?? throw $this->createNotFoundException());
        if (null !== $revision) {
            $initial = $history[$revision] ?? throw $this->createNotFoundException();
        }
        $initial ??= ['name' => '', 'code' => '', 'category' => 'functional', 'position' => 'footer', 'enabled' => false, 'path' => ''];
        unset($initial['author'], $initial['time']);
        $builder = $this->createFormBuilder($initial + ['version' => (string) $plugin->version], ['csrf_token_id' => 'custom-script:'.$id])
            ->add('version', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/^\d+$/D')]])
            ->add('name', TextType::class, ['label' => 'Public name', 'constraints' => [new Assert\NotBlank(), new Assert\Length(max: 80)]])
            ->add('position', ChoiceType::class, ['constraints' => [new Assert\NotNull()], 'choices' => ['Head' => 'head', 'Start of body' => 'body', 'End of body' => 'footer']])
            ->add('category', ChoiceType::class, ['constraints' => [new Assert\NotNull()], 'label' => 'Consent category', 'choices' => ['Functional' => 'functional', 'Analytics' => 'analytics', 'Marketing' => 'marketing', 'Essential — always run' => 'essential']])
            ->add('path', TextType::class, ['required' => false, 'label' => 'Exact page path · leave blank for all pages', 'attr' => ['placeholder' => '/blog/my-post'],
                'constraints' => [new Assert\Length(max: 512), new Assert\Regex('~^/(?!/)[^\s?#]*$~D')]])
            ->add('code', TextareaType::class, ['label' => 'JavaScript only, without script tags', 'trim' => false, 'attr' => ['rows' => 12, 'spellcheck' => 'false'],
                'constraints' => [new Assert\NotBlank(normalizer: 'trim'), new Assert\Length(max: 16000), new Assert\Regex('~</?script\b~i', match: false, message: 'Remove HTML script tags.')]])
            ->add('enabled', CheckboxType::class, ['required' => false]);
        if (null !== $current) {
            $builder->add('delete', SubmitType::class, ['label' => 'Delete script and history', 'attr' => ['class' => 'button button-secondary']]);
        }
        $form = $builder->getForm()->handleRequest($request);
        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();
            $version = (int) $data['version'];
            unset($data['version']);
            $delete = $form->has('delete') ? $form->get('delete') : null;
            $next = null;
            $target = $id;
            $discard = $ids;
            if ($delete instanceof ClickableInterface && $delete->isClicked()) {
                unset($items[$id]);
                $target = null;
            } elseif (null === $id && count($items) >= CustomScriptsPlugin::LIMIT) {
                $form->addError(new FormError('Remove a script before adding another.'));
            } else {
                $target ??= bin2hex(random_bytes(16));
                $next = new ScriptRevision(bin2hex(random_bytes(16)), $data + ['author' => $author, 'time' => gmdate('Y-m-d H:i:s')]);
                $discard = array_slice($ids, CustomScriptsPlugin::HISTORY);
                $items[$target] = [
                    'revision' => $next->id, 'history' => array_slice($ids, 0, CustomScriptsPlugin::HISTORY),
                    'name' => $data['name'], 'category' => $data['category'], 'position' => $data['position'],
                    'path' => $data['path'], 'enabled' => $data['enabled'], 'author' => $author,
                ];
            }
            if ($form->isValid()) {
                try {
                    $revisions->replace($next, $discard, function () use ($plugins, $version, $items): void {
                        $plugins->configure('custom-scripts', $version, ['items' => $items]);
                    });
                    $this->addFlash('success', 'Custom scripts saved.');

                    return $this->redirectToRoute('admin_custom_scripts', ['id' => $target] + $list->parameters(), Response::HTTP_SEE_OTHER);
                } catch (PluginConflict $e) {
                    $form->addError(new FormError($e->getMessage()));
                }
            }
        }

        return $this->render('@Cms89CustomScripts/settings.html.twig', [
            'plugin_context' => $list->parameters(),
            'form' => $form, 'plugin' => $plugin, 'history' => $history, 'revision' => $revision, 'id' => $id, 'provider' => $provider,
        ], new Response(status: $form->isSubmitted() ? 422 : 200, headers: ['Cache-Control' => 'no-store']));
    }
}
