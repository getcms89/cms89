<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\PasswordType;
use Symfony\Component\Form\Extension\Core\Type\RepeatedType;
use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints as Assert;

/** @extends AbstractType<string> */
final class ConfirmedPasswordType extends AbstractType
{
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'type' => PasswordType::class,
            'invalid_message' => 'The passwords must match.',
            'options' => ['trim' => false, 'empty_data' => '', 'attr' => ['autocomplete' => 'new-password']],
            'password_label' => 'New password',
            'first_options' => static fn (Options $options): array => [
                'label' => $options['password_label'],
                'help' => 'Use at least 12 characters and at most 72 bytes.',
            ],
            'second_options' => ['label' => 'Confirm password'],
            'constraints' => [new Assert\NotBlank()],
        ]);
    }

    public function getParent(): string
    {
        return RepeatedType::class;
    }
}
