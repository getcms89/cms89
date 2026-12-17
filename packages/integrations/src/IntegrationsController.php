<?php

declare(strict_types=1);

namespace Cms89\Integrations;

use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints as Assert;

final class IntegrationsController extends AbstractController
{
    #[Route('/admin/plugins/integrations', name: 'admin_integrations', methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function settings(Request $request, PluginManager $plugins, IntegrationsPlugin $provider, PluginListContext $list): Response
    {
        $plugin = $plugins->get('integrations');
        $builder = $this->createFormBuilder($plugin->settings + ['version' => (string) $plugin->version], ['csrf_token_id' => 'integrations'])
            ->add('version', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/^\d+$/D')]]);
        foreach (IntegrationsPlugin::PROVIDERS as $key => $name) {
            $builder->add($key.'Enabled', CheckboxType::class, ['required' => false, 'label' => 'Enable '.$name])
                ->add($key.'Consent', CheckboxType::class, ['required' => false, 'label' => 'Follow site consent policy']);
        }
        foreach (IntegrationsPlugin::FIELDS as $key => [$label, $pattern, $example]) {
            $builder->add($key, TextType::class, ['label' => $label, 'required' => false, 'attr' => ['placeholder' => $example],
                'constraints' => [new Assert\Length(max: 255), new Assert\Regex($pattern, message: 'Check the format. Example — '.$example)]]);
        }
        $form = $builder->getForm()->handleRequest($request);
        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();
            $settings = $provider->normalizeSettings($data);
            $complete = true;
            foreach (IntegrationsPlugin::PROVIDERS as $key => $name) {
                if ($data[$key.'Enabled'] && !$settings[$key.'Enabled']) {
                    $complete = false;
                    $form->get($key)->addError(new FormError('Complete the settings for '.$name.'.'));
                }
            }
            if ($complete) {
                try {
                    $plugins->configure('integrations', (int) $data['version'], $settings);
                    $this->addFlash('success', 'Integration settings saved.');

                    return $this->redirectToRoute('admin_integrations', $list->parameters(), Response::HTTP_SEE_OTHER);
                } catch (PluginConflict $e) {
                    $form->addError(new FormError($e->getMessage()));
                }
            }
        }

        return $this->render('@Cms89Integrations/settings.html.twig', [
            'form' => $form, 'plugin' => $plugin, 'providers' => IntegrationsPlugin::PROVIDERS,
        ], new Response(status: $form->isSubmitted() ? 422 : 200, headers: ['Cache-Control' => 'no-store']));
    }
}
