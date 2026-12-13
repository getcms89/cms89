<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Validator\Constraints as Assert;

final class ConnectionType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder->add('name', TextType::class, ['label' => 'Connection name', 'help' => 'For example, My desktop assistant. This name appears in the activity log.', 'attr' => ['maxlength' => 100, 'autocomplete' => 'off'], 'constraints' => [new Assert\NotBlank(), new Assert\Length(max: 100)]])
            ->add('permissions', ChoiceType::class, ['label' => 'Access', 'constraints' => [new Assert\NotBlank()], 'choices' => ['Read pages, posts and media' => 'read', 'Read and edit drafts' => 'draft', 'Read, edit drafts and share previews' => 'preview'], 'data' => 'read', 'help' => 'Shared previews can be read by anyone with the link. Publishing is unavailable through this integration.'])
            ->add('extras', ExtraPermissionsType::class)
            ->add('days', ChoiceType::class, ['label' => 'Expires after', 'choices' => ['1 day' => 1, '7 days' => 7, '30 days' => 30, '90 days' => 90, '6 months' => 182, '1 year' => 365], 'data' => 90, 'help' => 'You can revoke it at any time. Any change to your account also ends it.'])
            ->add('create', SubmitType::class, ['label' => 'Create token', 'attr' => ['class' => 'button']]);
    }
}
