<?php

declare(strict_types=1);

namespace Cms89\Classifieds\UI;

use Cms89\Classifieds\Application\ListingWorkflow;
use Cms89\Classifieds\Domain\Category;
use Cms89\Classifieds\Domain\Listing;
use Cms89\Classifieds\Domain\ListingContent;
use Cms89\Classifieds\Domain\Topic;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\DataMapperInterface;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\FileType;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Contracts\Translation\TranslatorInterface;

final class ListingType extends AbstractType implements DataMapperInterface
{
    public function __construct(private readonly TranslatorInterface $translator)
    {
    }

    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        /** @var Category $category */
        $category = $options['category'];
        $label = fn (string $key): string => $this->translator->trans($key, domain: 'classifieds', locale: $options['language']);
        $choices = static fn (string $prefix, array $values): array => array_combine(array_map(static fn (string $value): string => $label($prefix.$value), $values), $values);

        $builder->setDataMapper($this)
            ->add('title', TextType::class, ['label' => $label('form.title'), 'empty_data' => '', 'attr' => ['maxlength' => 120]])
            ->add('description', TextareaType::class, [
                'label' => $label('form.description'), 'empty_data' => '', 'help' => $label('form.description_help'),
                'attr' => ['maxlength' => 3000, 'rows' => 6],
            ]);

        if (self::requiresCondition($category, $options['topic'])) {
            $builder->add('itemCondition', ChoiceType::class, [
                'label' => $label('form.condition'), 'placeholder' => $label('form.choose'),
                'choices' => $choices('condition.', ListingContent::ITEM_CONDITIONS),
            ]);
        }
        $amount = ['inputmode' => 'decimal'];
        match ($category) {
            Category::General => null,
            Category::Rental => $builder->add('price', TextType::class, [
                'label' => $label('form.rental_price').' ('.$options['currency'].')',
                'required' => false, 'empty_data' => null, 'attr' => $amount,
            ])->add('rentalPeriod', ChoiceType::class, [
                'label' => $label('form.rental_period'), 'required' => false, 'placeholder' => $label('form.no_period'),
                'choices' => $choices('rental_period.', ListingContent::RENTAL_PERIODS),
            ]),
            Category::Sale => $builder->add('price', TextType::class, [
                'label' => $label('form.price').' ('.$options['currency'].')', 'attr' => $amount,
            ]),
            Category::Donation => $builder->add('pickup', TextType::class, [
                'label' => $label('form.pickup'), 'attr' => ['maxlength' => 240],
            ]),
            Category::Wanted => $builder->add('maxBudget', TextType::class, [
                'label' => $label('form.budget').' ('.$options['currency'].')', 'required' => false, 'empty_data' => null, 'attr' => $amount,
            ]),
            Category::Help => $builder->add('helpDirection', ChoiceType::class, [
                'label' => $label('form.direction'), 'placeholder' => $label('form.choose'), 'choices' => $choices('direction.', ListingContent::HELP_DIRECTIONS),
            ])->add('availability', TextType::class, [
                'label' => $label('form.availability'), 'required' => false, 'attr' => ['maxlength' => 120],
            ]),
        };

        if (null === $options['version'] && ($builder->has('price') || $builder->has('maxBudget'))) {
            $builder->add('currency', HiddenType::class, ['mapped' => false, 'data' => $options['currency']]);
        }
        if (null !== $options['topic']) {
            $this->addTopicFields($builder, $options['topic'], $options['previous_topic_values'], $label('form.topic_details'), $label('form.choose'));
        }

        $builder->add('author', TextType::class, [
            'label' => $label('form.author'), 'empty_data' => '', 'help' => $label('form.author_help'), 'attr' => ['maxlength' => 60],
        ])->add('photos', FileType::class, [
            'label' => $label('form.photos'), 'help' => $label('form.photos_help'), 'mapped' => false, 'required' => false, 'multiple' => true,
            'attr' => ['accept' => 'image/jpeg,image/png,image/webp'],
            'constraints' => [new Assert\Count(max: Listing::PHOTO_LIMIT), new Assert\All([ListingWorkflow::photoConstraint()])],
        ]);
        if (null !== $options['version']) {
            $builder->add('version', HiddenType::class, [
                'mapped' => false, 'data' => (string) $options['version'],
                'constraints' => [new Assert\Regex('/\A[1-9][0-9]{0,8}\z/')],
            ]);
            if ([] !== $options['photos']) {
                $builder->add('removePhotos', ChoiceType::class, [
                    'label' => $label('form.remove_photos'), 'mapped' => false, 'multiple' => true, 'expanded' => true, 'required' => false,
                    'choices' => array_combine(array_map(static fn (int $number): string => $label('form.photo').' '.$number, range(1, count($options['photos']))), $options['photos']),
                ]);
            }
        }
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setRequired(['category', 'language', 'currency']);
        $resolver->setAllowedTypes('category', Category::class);
        $resolver->setDefaults([
            'data_class' => ListingContent::class,
            'translation_domain' => false,
            'csrf_token_id' => 'classifieds_listing',
            'validation_groups' => static fn (Options $options): array => [
                'Default', $options['category']->name,
                ...(self::requiresCondition($options['category'], $options['topic']) ? ['ItemCondition'] : []),
            ],
            'version' => null,
            'photos' => [],
            'topic' => null,
            'previous_topic_values' => [],
        ]);
        $resolver->setAllowedTypes('version', ['null', 'int']);
        $resolver->setAllowedTypes('photos', 'array');
        $resolver->setAllowedTypes('topic', ['null', Topic::class]);
        $resolver->setAllowedTypes('previous_topic_values', 'array');
    }

    private static function requiresCondition(Category $category, ?Topic $topic): bool
    {
        return null === $topic && in_array($category, [Category::Donation, Category::Sale], true);
    }

    public function mapDataToForms(mixed $viewData, \Traversable $forms): void
    {
        foreach ($forms as $name => $form) {
            if ($form->getConfig()->getMapped()) {
                $form->setData($viewData?->{$name});
            }
        }
    }

    public function mapFormsToData(\Traversable $forms, mixed &$viewData): void
    {
        $data = [];
        foreach ($forms as $name => $form) {
            if ($form->getConfig()->getMapped() && $form->isSubmitted() && $form->isSynchronized()) {
                $data[$name] = $form->getData();
            }
        }

        $viewData = new ListingContent(...$data);
    }

    /** @param array<string, string|null> $previous */
    private function addTopicFields(
        FormBuilderInterface $builder,
        Topic $topic,
        array $previous,
        string $label,
        string $placeholder,
    ): void {
        $builder->add('topicVersion', HiddenType::class, [
            'mapped' => false, 'data' => (string) $topic->getVersion(),
            'constraints' => [new Assert\NotBlank(), new Assert\Regex('/\A[1-9][0-9]{0,8}\z/')],
        ]);
        if ([] === $topic->getFields()) {
            return;
        }
        $values = $builder->create('topicValues', FormType::class, ['label' => $label]);
        foreach ($topic->getFields() as $key => $field) {
            $constraints = [new Assert\Length(max: $field->maxLength())];
            if ($field->required) {
                $constraints[] = new Assert\NotBlank();
            }
            $type = 'long_text' === $field->type ? TextareaType::class : TextType::class;
            $options = [
                'label' => $field->label, 'required' => $field->required, 'constraints' => $constraints,
                'empty_data' => null, 'attr' => ['maxlength' => $field->maxLength()],
            ];
            $pattern = $field->pattern();
            if (null !== $pattern) {
                $options['constraints'][] = new Assert\Regex($pattern);
                $options['attr']['inputmode'] = 'integer' === $field->type ? 'numeric' : 'decimal';
            }
            if ('choice' === $field->type) {
                $choices = array_unique([...$field->choices, ...(isset($previous[$key]) ? [$previous[$key]] : [])]);
                $type = ChoiceType::class;
                $options['placeholder'] = $placeholder;
                $options['choices'] = array_values($choices);
                $options['choice_label'] = static fn (string $choice): string => $choice;
                unset($options['attr']);
            }
            $values->add($key, $type, $options);
        }
        $builder->add($values);
    }

    public function getBlockPrefix(): string
    {
        return 'classifieds_listing';
    }
}
