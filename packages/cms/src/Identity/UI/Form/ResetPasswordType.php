<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints as Assert;

final class ResetPasswordType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('token', HiddenType::class, ['empty_data' => '', 'constraints' => [new Assert\NotBlank(), new Assert\Regex('/^[a-f0-9]{32}\.[a-f0-9]{64}$/D')]])
            ->add('plainPassword', ConfirmedPasswordType::class);
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        // Labels and help texts are in the site's language: the page runs #[InSiteLanguage].
        $resolver->setDefault('translation_domain', 'site_member');
    }
}
