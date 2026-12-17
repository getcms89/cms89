<?php

declare(strict_types=1);

namespace Cms89\Consent;

use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints as Assert;

final class ConsentController extends AbstractController
{
    #[Route('/admin/plugins/consent', name: 'admin_consent', methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function settings(Request $request, PluginManager $plugins, ConsentPlugin $provider, PluginListContext $list): Response
    {
        $plugin = $plugins->get('consent');
        $durations = [];
        foreach (ConsentPlugin::DURATIONS as $days) {
            $durations[$days.' days'] = $days;
        }
        $builder = $this->createFormBuilder($plugin->settings + ['version' => (string) $plugin->version], ['csrf_token_id' => 'consent'])
            ->add('version', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/^\d+$/D')]])
            ->add('policy', ChoiceType::class, ['label' => 'Default policy', 'choices' => ConsentPlugin::POLICIES, 'constraints' => new Assert\NotBlank()])
            ->add('days', ChoiceType::class, ['label' => 'Remember permissions for', 'choices' => $durations, 'constraints' => new Assert\NotBlank()])
            ->add('position', ChoiceType::class, ['choices' => ['Bottom' => 'bottom', 'Top' => 'top']])
            ->add('theme', ChoiceType::class, ['choices' => ['Match the site' => 'site', 'Light' => 'light', 'Dark' => 'dark']])
            ->add('message', TextareaType::class, ['required' => false, 'label' => 'Additional message', 'attr' => ['maxlength' => 300, 'rows' => 3], 'constraints' => new Assert\Length(max: 300)])
            ->add('privacyUrl', TextType::class, ['required' => false, 'label' => 'Privacy policy link', 'attr' => ['placeholder' => '/privacy'], 'constraints' => new Assert\Length(max: 1024)]);
        foreach (ConsentPlugin::CATEGORIES as $key => $label) {
            $builder->add($key, CheckboxType::class, ['required' => false, 'label' => $label]);
        }
        foreach (ConsentPlugin::POLICIES as $label => $policy) {
            $builder->add($policy.'Countries', TextType::class, ['label' => $label, 'required' => false, 'constraints' => new Assert\Length(max: 1200)]);
        }
        $form = $builder->getForm()->handleRequest($request);
        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();
            $settings = $provider->normalizeSettings($data);
            try {
                ConsentPlugin::regions($settings);
                if ('' !== (string) $data['privacyUrl'] && !$settings['privacyUrl']) {
                    $form->get('privacyUrl')->addError(new FormError('Use a site path beginning with / or a full HTTPS URL.'));
                } else {
                    $plugins->configure('consent', (int) $data['version'], $settings);
                    $this->addFlash('success', 'Consent settings saved.');

                    return $this->redirectToRoute('admin_consent', $list->parameters(), Response::HTTP_SEE_OTHER);
                }
            } catch (PluginConflict|\InvalidArgumentException $e) {
                $form->addError(new FormError($e->getMessage()));
            }
        }

        return $this->render('@Cms89Consent/settings.html.twig', [
            'form' => $form, 'plugin' => $plugin,
        ], new Response(status: $form->isSubmitted() ? 422 : 200, headers: ['Cache-Control' => 'no-store']));
    }
}
