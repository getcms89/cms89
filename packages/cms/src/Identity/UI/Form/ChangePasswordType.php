<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\PasswordType;
use Symfony\Component\Form\Extension\Core\Type\RepeatedType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints as Assert;

/** @extends AbstractType<array<string, int|string>> */
final class ChangePasswordType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('currentPassword', PasswordType::class, [
                'label' => 'Current password', 'trim' => false, 'empty_data' => '',
                'constraints' => [new Assert\NotBlank()],
                'attr' => ['autocomplete' => 'current-password'],
            ])
            ->add('version', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/^[1-9][0-9]{0,9}$/D')]])
            ->add('plainPassword', RepeatedType::class, [
                'type' => PasswordType::class, 'invalid_message' => 'The passwords must match.',
                'options' => ['trim' => false, 'empty_data' => '', 'attr' => ['autocomplete' => 'new-password']],
                'first_options' => ['label' => 'New password', 'help' => 'Use at least 12 characters and at most 72 bytes.'],
                'second_options' => ['label' => 'Confirm password'],
                'constraints' => [new Assert\NotBlank()],
            ]);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        // Labels and help texts are in the site's language: the page runs #[InSiteLanguage].
        $resolver->setDefault('translation_domain', 'site_member');
    }
}
