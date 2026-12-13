<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\EmailType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\Extension\Core\Type\TimezoneType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Validator\Constraints as Assert;

final class SiteIdentityType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('name', TextType::class, ['label' => 'Site name', 'constraints' => [new Assert\NotBlank(), new Assert\Length(max: 100)], 'attr' => ['maxlength' => 100]])
            ->add('tagline', TextType::class, ['label' => 'Tagline', 'required' => false, 'empty_data' => '', 'constraints' => [new Assert\Length(max: 240)], 'attr' => ['maxlength' => 240]])
            ->add('contactEmail', EmailType::class, ['label' => 'Public contact email', 'required' => false, 'empty_data' => '', 'constraints' => [new Assert\Email(), new Assert\Length(max: 254)], 'help' => 'Shown as an email link wherever your theme presents contact details.'])
            ->add('logo', IdentityJsonType::class, ['required' => false])
            ->add('icon', IdentityJsonType::class, ['required' => false])
            ->add('sharingImage', IdentityJsonType::class, ['required' => false])
            ->add('language', ChoiceType::class, ['label' => 'Public website language', 'choices' => ['English' => 'en', 'Français' => 'fr'], 'required' => false, 'placeholder' => false])
            ->add('timezone', TimezoneType::class, ['label' => 'Publishing timezone', 'help' => 'Scheduled dates and times use this timezone.'])
            ->add('socialLinks', IdentityJsonType::class)
            ->add('registrationOpen', CheckboxType::class, ['label' => 'Let visitors create an account', 'required' => false, 'help' => 'Adds Sign in and Join links to your site’s header. New accounts must confirm their email address and never get a staff role. People who already have an account can still sign in when this is off.'])
            ->add('writingGuide', TextareaType::class, ['label' => 'Writing guide', 'required' => false, 'empty_data' => '', 'attr' => ['maxlength' => 8000, 'rows' => 6, 'placeholder' => 'Tone, terminology, formatting, citation style and preferred sources…'], 'constraints' => [new Assert\Length(max: 8000)], 'help' => 'Shared with every connected assistant through cms://writing-guide. Leave out passwords and private information.'])
            ->add('version', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/^[0-9]{1,10}$/D')]])
            ->add('registrationVersion', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/^[0-9]{1,10}$/D')]]);
    }
}
