<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\UI\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\OptionsResolver\OptionsResolver;

/** @extends AbstractType<list<string>> */
final class ExtraPermissionsType extends AbstractType
{
    public function getParent(): string
    {
        return ChoiceType::class;
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'label' => 'Additional access',
            'choices' => [
                'Upload images to the shared media library' => 'upload',
                'Create collections and galleries, and move media' => 'organize',
                'Create categories, tags and post series' => 'taxonomy',
            ],
            'expanded' => true,
            'multiple' => true,
            'required' => false,
            'help' => 'Changes take effect immediately. Category and tag names can appear on public archive pages before you publish a post.',
        ]);
    }

    /**
     * @param array{permissions:'read'|'draft'|'preview', extras:list<string>} $data
     *
     * @return list<string>
     */
    public static function scopes(array $data): array
    {
        $base = match ($data['permissions']) {
            'read' => ['read'],
            'draft' => ['read', 'draft'],
            'preview' => ['read', 'draft', 'preview'],
        };

        return [...$base, ...$data['extras']];
    }
}
