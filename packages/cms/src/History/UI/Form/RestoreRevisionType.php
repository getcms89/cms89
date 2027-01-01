<?php

declare(strict_types=1);

namespace Cms89\Cms\History\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints as Assert;

final class RestoreRevisionType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder->add('version', HiddenType::class, [
            'constraints' => [new Assert\NotBlank(), new Assert\Regex('/^[1-9][0-9]{0,9}$/D')],
        ]);
        $builder->add('confirmation', HiddenType::class, [
            'constraints' => [new Assert\NotBlank(), new Assert\Regex('/^[a-f0-9]{64}$/D')],
        ]);
        if ($options['missing_assignments']) {
            $builder->add('skipUnavailable', CheckboxType::class, [
                'label' => 'Restore without the categories, tags or series that no longer exist',
                'mapped' => false,
                'constraints' => [new Assert\IsTrue(message: 'Confirm that unavailable assignments can be skipped.')],
            ]);
        }
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults(['csrf_token_id' => 'restore_revision', 'missing_assignments' => false]);
    }
}
