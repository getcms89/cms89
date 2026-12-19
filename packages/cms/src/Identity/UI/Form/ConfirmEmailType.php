<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints as Assert;

/** @extends AbstractType<array<string, string>> */
final class ConfirmEmailType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        foreach (['currentCode' => 'Code for your current address', 'newCode' => 'Code for your new address'] as $field => $label) {
            $builder->add($field, TextType::class, [
                'label' => $label, 'empty_data' => '',
                'attr' => ['autocomplete' => 'off', 'maxlength' => 10, 'spellcheck' => 'false'],
                'constraints' => [new Assert\NotBlank(), new Assert\Regex('/^[a-f0-9]{10}$/iD')],
            ]);
        }
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        // Labels and help texts are in the site's language: the page runs #[InSiteLanguage].
        $resolver->setDefault('translation_domain', 'site_member');
    }
}
