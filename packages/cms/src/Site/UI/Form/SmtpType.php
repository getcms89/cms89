<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\EmailType;
use Symfony\Component\Form\Extension\Core\Type\PasswordType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Validator\Constraints as Assert;

/** @extends AbstractType<array<string, mixed>> */
final class SmtpType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('host', TextType::class, ['label' => 'SMTP server', 'attr' => ['placeholder' => 'smtp.example.org'], 'constraints' => [new Assert\NotBlank(), new Assert\Hostname()]])
            ->add('port', ChoiceType::class, ['label' => 'Port and encryption', 'choices' => ['465 · TLS' => 465, '587 · STARTTLS' => 587], 'constraints' => [new Assert\NotNull()]])
            ->add('username', TextType::class, ['label' => 'SMTP username', 'attr' => ['autocomplete' => 'off'], 'constraints' => [new Assert\NotBlank(), new Assert\Length(max: 254), new Assert\Regex('/^[^\r\n\0]+$/D')]])
            ->add('password', PasswordType::class, ['label' => 'SMTP password', 'required' => false, 'trim' => false, 'attr' => ['autocomplete' => 'new-password'], 'help' => 'Leave blank to keep the saved password for the same server, port and username.', 'constraints' => [new Assert\Length(max: 4096)]])
            ->add('email', EmailType::class, ['label' => 'Sender email', 'constraints' => [new Assert\NotBlank(), new Assert\Email(), new Assert\Length(max: 254)]])
            ->add('name', TextType::class, ['label' => 'Sender name', 'required' => false, 'constraints' => [new Assert\Length(max: 120), new Assert\Regex('/^[^\r\n\0]+$/D')]])
            ->add('test', SubmitType::class, ['label' => 'Send test email'])
            ->add('save', SubmitType::class, ['label' => 'Save SMTP settings']);
    }
}
