<?php

declare(strict_types=1);

namespace Cms89\Events\UI;

use Cms89\Events\Application\CalendarSettings;
use Cms89\Events\Domain\EventCover;
use Cms89\Events\Domain\EventDetails;
use Cms89\Events\Domain\EventStatus;
use Cms89\Events\Domain\Organizer;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Event\PreSubmitEvent;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\DateTimeType;
use Symfony\Component\Form\Extension\Core\Type\FileType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\Extension\Core\Type\UrlType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormEvents;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints as Assert;

final class EventForm extends AbstractType
{
    public function __construct(private readonly CalendarSettings $settings)
    {
    }

    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $translate = $this->settings->labels();
        $date = ['widget' => 'single_text', 'input' => 'datetime_immutable', 'model_timezone' => 'UTC', 'view_timezone' => $options['timezone']];
        $builder
            ->add('timezone', HiddenType::class, ['mapped' => false, 'data' => $options['timezone']])
            ->add('title', TextType::class, ['label' => $translate('Event title'), 'attr' => ['maxlength' => 160]])
            ->add('startsAt', DateTimeType::class, $date + ['label' => $translate('Starts')])
            ->add('endsAt', DateTimeType::class, $date + ['label' => $translate('Ends'), 'required' => false])
            ->add('timeUnconfirmed', CheckboxType::class, [
                'label' => $translate('Time to be confirmed'), 'required' => false,
                'help' => $translate('Only the date is shown in the calendar until a time is set.'),
            ])
            ->add('location', TextType::class, ['label' => $translate('Place or address'), 'attr' => ['maxlength' => 255]])
            ->add('description', TextareaType::class, ['label' => $translate('Description'), 'attr' => ['maxlength' => 5000, 'rows' => 6]])
            ->add('url', UrlType::class, ['label' => $translate('Information or booking link'), 'required' => false, 'default_protocol' => 'https']);
        $timezone = new \DateTimeZone($options['timezone']);
        $builder->addEventListener(FormEvents::PRE_SUBMIT, static function (PreSubmitEvent $event) use ($timezone): void {
            $data = $event->getData();
            if (!is_array($data) || !is_string($data['timeUnconfirmed'] ?? null) || '' === $data['timeUnconfirmed']) {
                return;
            }

            $start = $data['startsAt'] ?? null;
            if (is_string($start) && preg_match('/\A([1-9]\d{3}-\d{2}-\d{2})(?:T\d{2}:\d{2}(?::00)?)?\z/D', $start, $match)) {
                // Some time zones start the day at 01:00. Never normalize an invalid date into another day.
                $day = \DateTimeImmutable::createFromFormat('!Y-m-d', $match[1], $timezone);
                $data['startsAt'] = $match[1].'T'.($day && $day->format('Y-m-d') === $match[1] ? $day->format('H:i') : '00:00');
            }
            $data['endsAt'] = '';
            $event->setData($data);
        });
        foreach (['startsAt', 'endsAt'] as $field) {
            $builder->get($field)->addEventListener(FormEvents::PRE_SUBMIT, function (PreSubmitEvent $event) use ($timezone): void {
                $this->checkLocalTime($event, $timezone);
            });
        }
        if (null !== $options['version']) {
            $builder->add('version', HiddenType::class, ['mapped' => false, 'data' => (string) $options['version'],
                'constraints' => [new Assert\NotBlank(), new Assert\Regex('/\A[1-9]\d{0,8}\z/D')], ]);
        }
        if ($options['administrator']) {
            $builder->add('status', ChoiceType::class, [
                'mapped' => false, 'data' => $options['status'], 'choices' => EventStatus::cases(),
                'choice_label' => fn (EventStatus $status): string => $translate('status.'.$status->value),
                'choice_value' => static fn (?EventStatus $status): ?string => $status?->value,
                'label' => $translate('Publication status'),
                'constraints' => [new Assert\NotNull()],
            ]);
        } elseif (null === $options['version']) {
            $builder->add('organizer', ChoiceType::class, [
                'mapped' => false, 'choices' => array_values($options['organizers']),
                'data' => 1 === count($options['organizers']) ? reset($options['organizers']) : null,
                'choice_label' => static fn (Organizer $organizer): string => $organizer->name.' · '.$organizer->address,
                'choice_value' => static fn (?Organizer $organizer): ?string => $organizer?->reference,
                'choice_translation_domain' => false,
                'label' => $translate('Organizer'),
                'placeholder' => $translate('Choose a directory entry'),
                'constraints' => [new Assert\NotNull()],
            ]);
        }
        $this->addCoverFields($builder, $options['administrator'], $options['cover'], $translate);
        $builder->add('save', SubmitType::class, ['label' => $translate($options['administrator'] ? 'Save event' : 'Submit for review'),
            'attr' => ['class' => 'button'], ]);
        if (!$options['administrator'] && null !== $options['version'] && EventStatus::Cancelled !== $options['status']) {
            $builder->add('cancel', SubmitType::class, ['label' => $translate('Cancel event'), 'attr' => ['class' => 'button button-secondary']]);
        }
    }

    private function addCoverFields(FormBuilderInterface $builder, bool $administrator, ?EventCover $cover, \Closure $translate): void
    {
        if ($administrator) {
            $builder->add('coverPicker', EventCoverPickerType::class, [
                'mapped' => false, 'required' => false, 'data' => $cover,
                'invalid_message' => $translate('Choose an available image from the media library.'),
            ]);

            return;
        }
        $builder->add('coverFile', FileType::class, [
            'mapped' => false, 'required' => false, 'label' => $translate('Cover image'),
            'help' => $translate('JPEG, PNG or WebP, up to 2 MB.'),
            'attr' => ['accept' => 'image/jpeg,image/png,image/webp'],
            'constraints' => [new Assert\Image(maxSize: '2M', maxPixels: 20000000, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'])],
        ])->add('coverAlt', TextType::class, [
            'mapped' => false, 'required' => false, 'label' => $translate('Image description'),
            'help' => $translate('Describe the useful information shown in the image.'),
            'data' => $cover->alt ?? '', 'empty_data' => '', 'attr' => ['maxlength' => EventCover::ALT_LIMIT],
            'constraints' => [new Assert\Length(max: EventCover::ALT_LIMIT)],
        ]);
        if (null !== $cover) {
            $builder->add('removeCover', CheckboxType::class, [
                'mapped' => false, 'required' => false, 'label' => $translate('Remove the current image'),
            ]);
        }
    }

    private function checkLocalTime(PreSubmitEvent $event, \DateTimeZone $timezone): void
    {
        $submitted = $event->getData();
        if (null === $submitted || '' === $submitted) {
            return;
        }

        $minute = 'Y-m-d\TH:i';
        $date = is_string($submitted) && preg_match('/\A[1-9]\d{3}-\d{2}-\d{2}T\d{2}:\d{2}(?::00)?\z/D', $submitted)
            ? \DateTimeImmutable::createFromFormat('!'.$minute, substr($submitted, 0, 16), $timezone)
            : false;
        if (false === $date || $date->format($minute) !== substr($submitted, 0, 16)) {
            $event->getForm()->addError(new FormError($this->settings->translate('Choose a valid date and time in the calendar time zone.')));

            return;
        }

        $original = $event->getForm()->getData();
        if ($original instanceof \DateTimeImmutable && $original->setTimezone($timezone)->format($minute) === $date->format($minute)) {
            // An unchanged local time on the day clocks go back keeps its original offset.
            $event->setData($original->setTimezone($timezone)->format('Y-m-d\TH:i:sP'));
        }
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'data_class' => EventDetails::class, 'translation_domain' => false, 'timezone' => 'UTC',
            'administrator' => false, 'version' => null, 'status' => EventStatus::Pending, 'organizers' => [], 'cover' => null,
        ])->setAllowedTypes('timezone', 'string')->setAllowedTypes('administrator', 'bool')
            ->setAllowedTypes('version', ['null', 'int'])->setAllowedTypes('status', EventStatus::class)
            ->setAllowedTypes('organizers', 'array')->setAllowedTypes('cover', ['null', EventCover::class]);
    }
}
