<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\FileType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Validator\Constraints as Assert;

/** @extends AbstractType<array<string, mixed>> */
final class PluginUploadType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder->add('archive', FileType::class, [
            'label' => 'CMS89 plugin ZIP (up to 10 MB)',
            'constraints' => [new Assert\NotNull(), new Assert\File(maxSize: '10M', extensions: ['zip'])],
            'attr' => ['accept' => '.zip,application/zip'],
        ])->add('trusted', CheckboxType::class, [
            'label' => 'I trust the source of this plugin.',
            'constraints' => [new Assert\IsTrue(message: 'Confirm that you trust this plugin before installing it.')],
        ]);
    }
}
