<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * What the editor allows an AI app on the sign-in page. The default suits an assistant that writes drafts.
 *
 * @extends AbstractType<array<string, mixed>>
 */
final class ConsentType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder->add('permissions', ChoiceType::class, ['label' => 'It can', 'constraints' => [new Assert\NotBlank()], 'expanded' => true, 'choices' => ['Read your pages, posts and media' => 'read', 'Read and write drafts for you to review' => 'draft', 'Read, write drafts and share preview links' => 'preview'], 'data' => 'draft', 'help' => 'It can never publish, delete or change settings. It stays connected while you use it, and you can disconnect it any time under Extensions → AI connections.'])
            ->add('extras', ExtraPermissionsType::class)
            ->add('allow', SubmitType::class, ['label' => 'Allow', 'attr' => ['class' => 'button']])
            ->add('deny', SubmitType::class, ['label' => 'Cancel', 'validate' => false, 'attr' => ['class' => 'button button-secondary']]);
    }
}
