<?php

declare(strict_types=1);

namespace Cms89\Classifieds\UI;

use Cms89\Classifieds\ClassifiedsPlugin;
use Cms89\Classifieds\Domain\Topic;
use Cms89\Classifieds\Domain\TopicConflict;
use Cms89\Classifieds\Domain\TopicField;
use Cms89\Classifieds\Domain\TopicRepository;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\String\Slugger\SluggerInterface;
use Symfony\Contracts\Translation\TranslatorInterface;

#[Route('/admin/plugins/classifieds/topics', name: 'admin_classifieds_topics')]
#[IsGranted('ROLE_ADMIN')]
final class TopicAdminController extends AbstractController
{
    public function __construct(
        private readonly TopicRepository $topics,
        private readonly PluginListContext $context,
        private readonly PluginManager $plugins,
        private readonly TranslatorInterface $translations,
        private readonly SluggerInterface $slugger,
    ) {
    }

    #[Route('', name: '', methods: ['GET'])]
    public function index(): Response
    {
        return $this->renderPage('topics', ['topics' => $this->topics->all()]);
    }

    #[Route('/new', name: '_new', methods: ['GET', 'POST'], priority: 1)]
    public function create(Request $request): Response
    {
        return $this->topicForm($request);
    }

    #[Route('/{slug}', name: '_edit', requirements: ['slug' => Topic::SLUG], methods: ['GET', 'POST'])]
    public function edit(string $slug, Request $request): Response
    {
        return $this->topicForm($request, $this->find($slug));
    }

    #[Route('/{slug}/fields/new', name: '_field_new', requirements: ['slug' => Topic::SLUG], methods: ['GET', 'POST'])]
    public function createField(string $slug, Request $request): Response
    {
        return $this->fieldForm($request, $this->find($slug));
    }

    #[Route('/{slug}/fields/{key}', name: '_field_edit', requirements: ['slug' => Topic::SLUG, 'key' => '[a-z][a-z0-9_]{0,31}'], methods: ['GET', 'POST'])]
    public function editField(string $slug, string $key, Request $request): Response
    {
        $topic = $this->find($slug);

        return $this->fieldForm($request, $topic, $topic->getFields()[$key] ?? throw $this->createNotFoundException());
    }

    private function topicForm(Request $request, ?Topic $topic = null): Response
    {
        $data = ['label' => $topic?->getLabel() ?? '', 'description' => $topic?->getDescription() ?? '', 'active' => $topic?->isActive() ?? true];
        $language = $this->plugins->settings(ClassifiedsPlugin::ID)['locale'];
        $form = $this->createForm(TopicSettingsType::class, $data, [
            'language' => $language, 'version' => $topic?->getVersion(),
            'csrf_token_id' => 'classifieds_topic_'.($topic?->getSlug() ?? 'new'),
        ])->handleRequest($request);
        $status = Response::HTTP_OK;
        if ($form->isSubmitted()) {
            $status = Response::HTTP_UNPROCESSABLE_ENTITY;
            if ($form->isValid()) {
                $data = $form->getData();
                try {
                    if (null === $topic) {
                        $topicToSave = new Topic($this->availableSlug($data['label'], $language), ...$data);
                        $this->topics->save($topicToSave);
                    } else {
                        $topic->revise(...$data);
                        $this->topics->save($topic, (int) $form->get('version')->getData());
                        $topicToSave = $topic;
                    }
                    $this->addFlash('success', $this->text('saved', $language));

                    return $this->redirectToRoute('admin_classifieds_topics_edit', ['slug' => $topicToSave->getSlug()] + $this->context->parameters(), Response::HTTP_SEE_OTHER);
                } catch (TopicConflict) {
                    $status = Response::HTTP_CONFLICT;
                    $form->addError(new FormError($this->text('conflict', $language)));
                } catch (UserFacingError) {
                    $form->addError(new FormError($this->text('invalid', $language)));
                }
            }
        }

        return $this->renderPage('topic', ['topic' => $topic, 'form' => $form->createView(), 'field_limit' => Topic::FIELD_LIMIT], $status);
    }

    private function fieldForm(Request $request, Topic $topic, ?TopicField $field = null): Response
    {
        $language = $this->plugins->settings(ClassifiedsPlugin::ID)['locale'];
        $data = [
            'label' => $field->label ?? '', 'type' => $field->type ?? 'text', 'required' => $field->required ?? false,
            'choices' => implode("\n", $field->choices ?? []),
        ];
        $form = $this->createForm(TopicFieldType::class, $data, [
            'language' => $language, 'version' => $topic->getVersion(),
            'csrf_token_id' => 'classifieds_topic_'.$topic->getSlug().'_'.($field->key ?? 'field'),
        ])->handleRequest($request);
        $status = Response::HTTP_OK;

        if ($form->isSubmitted()) {
            $status = Response::HTTP_UNPROCESSABLE_ENTITY;
            if ($form->isValid()) {
                $data = $form->getData();
                $choices = 'choice' === $data['type']
                    ? array_values(array_filter(array_map(trim(...), preg_split('/\R/u', $data['choices']) ?: []), static fn (string $value): bool => '' !== $value))
                    : [];
                if (!TopicField::validChoices($data['type'], $choices)
                    || array_any($choices, static fn (string $choice): bool => mb_strlen($choice) > 100)) {
                    $form->get('choices')->addError(new FormError($this->text('invalid_choices', $language)));
                } else {
                    try {
                        $topic->setField(new TopicField($field->key ?? 'field_'.bin2hex(random_bytes(6)), $data['label'], $data['type'], $data['required'], $choices));
                        $this->topics->save($topic, (int) $form->get('version')->getData());
                        $this->addFlash('success', $this->text('field_saved', $language));

                        return $this->redirectToRoute('admin_classifieds_topics_edit', ['slug' => $topic->getSlug()] + $this->context->parameters(), Response::HTTP_SEE_OTHER);
                    } catch (TopicConflict) {
                        $status = Response::HTTP_CONFLICT;
                        $form->addError(new FormError($this->text('conflict', $language)));
                    } catch (UserFacingError) {
                        $form->addError(new FormError($this->text('invalid_field', $language)));
                    }
                }
            }
        }

        return $this->renderPage('topic_field', ['topic' => $topic, 'field' => $field, 'form' => $form->createView()], $status);
    }

    private function find(string $slug): Topic
    {
        return $this->topics->find($slug) ?? throw $this->createNotFoundException();
    }

    private function availableSlug(string $name, string $language): string
    {
        $slug = trim(substr($this->slugger->slug($name, '-', $language)->lower()->toString(), 0, 68), '-');
        if ('' === $slug || 'new' === $slug || null !== $this->topics->find($slug)) {
            return ($slug ?: 'topic').'-'.bin2hex(random_bytes(4));
        }

        return $slug;
    }

    private function text(string $key, string $language): string
    {
        return $this->translations->trans('topics.'.$key, domain: 'classifieds', locale: $language);
    }

    private function renderPage(string $template, array $parameters, int $status = Response::HTTP_OK): Response
    {
        return $this->render('@Cms89Classifieds/admin/'.$template.'.html.twig', $parameters + [
            'board' => $this->plugins->settings(ClassifiedsPlugin::ID), 'plugin_context' => $this->context->parameters(),
        ], new Response(status: $status, headers: ['Cache-Control' => 'private, no-store']));
    }
}
