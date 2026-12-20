<?php

declare(strict_types=1);

namespace Cms89\Classifieds\UI;

use Cms89\Classifieds\Application\ListingWorkflow;
use Cms89\Classifieds\Domain\Category;
use Cms89\Classifieds\Domain\Listing;
use Cms89\Classifieds\Domain\ListingConflict;
use Cms89\Classifieds\Domain\ListingContent;
use Cms89\Classifieds\Domain\ListingRepository;
use Cms89\Classifieds\Domain\ListingStatus;
use Cms89\Classifieds\Domain\PhotoStorageUnavailable;
use Cms89\Classifieds\Domain\Topic;
use Cms89\Classifieds\Domain\TopicRepository;
use Cms89\Cms\Content\Contracts\BlockPage;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Target;
use Symfony\Component\Form\ClickableInterface;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Exception\TooManyRequestsHttpException;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Contracts\Translation\TranslatorInterface;

final class MemberController extends AbstractController
{
    private const array PRIVATE_HEADERS = ['Cache-Control' => 'private, no-store', 'X-Robots-Tag' => 'noindex'];

    public function __construct(
        private readonly BoardView $board,
        private readonly ClassifiedsPages $pages,
        private readonly ListingRepository $listings,
        private readonly TopicRepository $topics,
        private readonly CurrentIdentity $identity,
        private readonly ListingWorkflow $workflow,
        private readonly TranslatorInterface $translations,
        #[Target('cms89_classifieds_submission.limiter')] private readonly RateLimiterFactoryInterface $submissions,
    ) {
    }

    #[Route('/classifieds/new', name: 'cms89_classifieds_choose', methods: ['GET'])]
    #[Route('/{pageSlug}/listings/new', name: 'cms89_classifieds_page_choose', requirements: ['pageSlug' => BlockPage::SLUG], methods: ['GET'])]
    public function choose(
        #[MapQueryString] SubmissionQuery $query = new SubmissionQuery(),
        ?string $pageSlug = null,
    ): Response {
        $board = $this->board->settings();
        $mount = $this->pages->mount($pageSlug);
        $parameters = self::parameters(['intent' => $query->intent, 'topic' => $query->topic, 'select' => $query->select ? '1' : null]);
        if (!$this->isGranted('ROLE_USER')) {
            return $this->redirectToRoute('cms89_login', ['_target_path' => $this->submissionUrl('choose', $mount, $parameters)]);
        }

        $topics = $this->topics->all(activeOnly: true);
        $topic = $this->activeTopic($query->topic);
        $category = Category::tryFrom($query->intent) ?? Category::General;
        if ($query->select && (null !== $topic || [] === $topics)) {
            return $this->redirect($this->submissionUrl('create', $mount, self::parameters(['category' => $category->value, 'topic' => $query->topic])));
        }

        $view = $this->pages->present($mount, '@Cms89Classifieds/choose.html.twig', [
            'board' => $board, 'categories' => Category::cases(), 'topics' => $topics, 'intent' => $category->value,
            'selected_topic' => $topic, 'selection_url' => $this->submissionUrl('choose', $mount),
        ]);

        return $this->render($view->template, $view->parameters, new Response(headers: self::PRIVATE_HEADERS));
    }

    #[Route('/classifieds/new/{category}', name: 'cms89_classifieds_create', methods: ['GET', 'POST'])]
    #[Route('/{pageSlug}/listings/new/{category}', name: 'cms89_classifieds_page_create', requirements: ['pageSlug' => BlockPage::SLUG], methods: ['GET', 'POST'])]
    public function create(
        Category $category,
        Request $request,
        #[MapQueryString] SubmissionQuery $query = new SubmissionQuery(),
        ?string $pageSlug = null,
    ): Response {
        $mount = $this->pages->mount($pageSlug);
        $this->board->settings();
        if (!$this->isGranted('ROLE_USER')) {
            $parameters = self::parameters(['category' => $category->value, 'topic' => $query->topic]);

            return $this->redirectToRoute('cms89_login', ['_target_path' => $this->submissionUrl('create', $mount, $parameters)], Response::HTTP_SEE_OTHER);
        }

        $topic = $this->activeTopic($query->topic);
        if (null === $topic && [] !== $this->topics->all(activeOnly: true)) {
            return $this->redirect($this->submissionUrl('choose', $mount, ['intent' => $category->value]), Response::HTTP_SEE_OTHER);
        }

        return $this->editForm($request, $category, mount: $mount, topic: $topic);
    }

    #[Route('/account/classifieds', name: 'cms89_classifieds_mine', methods: ['GET'])]
    #[IsGranted('ROLE_USER')]
    public function mine(#[MapQueryString] PagedQuery $query = new PagedQuery()): Response
    {
        $board = $this->board->settings();
        $result = $this->listings->mine($this->ownerId(), $query->page);

        return $this->render('@Cms89Classifieds/mine.html.twig', [
            'board' => $board, 'listings' => $result['items'], 'now' => new \DateTimeImmutable(), 'page' => $query->page,
            'has_next' => $result['total'] > $query->page * ListingRepository::PAGE_SIZE,
        ], new Response(headers: self::PRIVATE_HEADERS));
    }

    #[Route('/account/classifieds/{id}/edit', name: 'cms89_classifieds_edit', requirements: ['id' => '[a-f0-9]{32}'], methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_USER')]
    public function edit(
        string $id,
        Request $request,
        #[MapQueryString] SubmissionQuery $query = new SubmissionQuery(),
    ): Response {
        $board = $this->board->settings();
        $listing = $this->ownListing($id);
        $current = $listing->getTopic();
        $topic = '' === $query->topic || $current?->getSlug() === $query->topic ? $current : $this->activeTopic($query->topic);
        $category = Category::tryFrom($query->intent) ?? $listing->getCategory();
        if ($query->changeTopic && $request->isMethod('GET') && $listing->isEditable(new \DateTimeImmutable())) {
            return $this->render('@Cms89Classifieds/choose.html.twig', [
                'board' => $board, 'listing' => $listing, 'topics' => $this->topics->all(activeOnly: true),
                'categories' => Category::cases(), 'intent' => $category->value, 'selected_topic' => $topic,
                'selection_url' => $this->generateUrl('cms89_classifieds_edit', ['id' => $id]),
            ], new Response(headers: self::PRIVATE_HEADERS));
        }

        return $this->editForm($request, $category, $listing, topic: $topic);
    }

    #[Route('/account/classifieds/{id}/withdraw', name: 'cms89_classifieds_withdraw', requirements: ['id' => '[a-f0-9]{32}'], methods: ['POST'])]
    #[IsGranted('ROLE_USER')]
    public function withdraw(string $id, Request $request): Response
    {
        $board = $this->board->settings();
        $listing = $this->ownListing($id);
        $form = $this->withdrawalForm($listing, $board['locale'])->handleRequest($request);
        $button = $form->get('withdrawn');
        if (!$form->isSubmitted() || !$form->isValid() || !$button instanceof ClickableInterface || !$button->isClicked()) {
            return $this->editForm($request, $listing->getCategory(), $listing, $form, Response::HTTP_UNPROCESSABLE_ENTITY, topic: $listing->getTopic());
        }

        try {
            $this->workflow->moderate($listing, ListingStatus::Withdrawn, (int) $form->get('version')->getData(), new \DateTimeImmutable(), $board['lifetime']);
        } catch (UserFacingError|ListingConflict) {
            $form->addError(new FormError($this->text('form.conflict', $board['locale'])));

            return $this->editForm($request, $listing->getCategory(), $listing, $form, Response::HTTP_CONFLICT, topic: $listing->getTopic());
        }
        $this->addFlash('success', $this->text('form.withdrawn', $board['locale']));

        return $this->redirectToRoute('cms89_classifieds_mine', status: Response::HTTP_SEE_OTHER);
    }

    private function editForm(
        Request $request,
        Category $category,
        ?Listing $listing = null,
        ?FormInterface $withdraw = null,
        int $status = Response::HTTP_OK,
        ?BlockPage $mount = null,
        ?Topic $topic = null,
    ): Response {
        $board = $this->board->settings();
        $now = new \DateTimeImmutable();
        if (null !== $listing && !$listing->isEditable($now) && null === $withdraw) {
            return $this->render('@Cms89Classifieds/uneditable.html.twig', ['board' => $board], new Response(status: Response::HTTP_CONFLICT, headers: self::PRIVATE_HEADERS));
        }

        if (null === $withdraw && $request->isMethod('POST')) {
            $limit = $this->submissions->create($this->ownerId())->consume();
            if (!$limit->isAccepted()) {
                throw new TooManyRequestsHttpException(max(1, $limit->getRetryAfter()->getTimestamp() - time()));
            }
        }

        $current = $listing?->getTopic();
        $topicChanged = null !== $listing && $current?->getSlug() !== $topic?->getSlug();
        $typeChanged = null !== $listing && $listing->getCategory() !== $category;
        $content = $listing?->content(!$topicChanged, !$typeChanged);
        $form = $this->createForm(ListingType::class, $content ?? new ListingContent(author: $this->identity->username() ?? ''), [
            'category' => $category, 'currency' => $listing?->getCurrency() ?? $board['currency'], 'language' => $board['locale'],
            'version' => $listing?->getVersion(), 'photos' => $listing?->getPhotos() ?? [],
            'topic' => $topic, 'previous_topic_values' => $content->topicValues ?? [],
            'csrf_token_id' => 'classifieds_listing_'.($listing ? $listing->getId().'_' : '').$category->value.($topic ? '_'.$topic->getSlug() : ''),
        ]);
        if (null === $withdraw) {
            $form->handleRequest($request);
        }
        if ($form->isSubmitted()) {
            $status = Response::HTTP_UNPROCESSABLE_ENTITY;
            if ($form->isValid() && $form->has('currency') && $form->get('currency')->getData() !== $board['currency']) {
                $status = Response::HTTP_CONFLICT;
                $form->addError(new FormError($this->text('form.currency_changed', $board['locale'])));
            }
            if ($form->isValid() && null !== $topic && (int) $form->get('topicVersion')->getData() !== $topic->getVersion()) {
                $status = Response::HTTP_CONFLICT;
                $form->addError(new FormError($this->text('form.topic_changed', $board['locale'])));
            }
            if ($form->isValid()) {
                try {
                    $new = $listing ?? new Listing($this->ownerId(), $category, $board['currency'], $now, $form->getData(), $topic);
                    $this->workflow->save($new, $form->getData(), $form->get('photos')->getData() ?? [],
                        $form->has('removePhotos') ? ($form->get('removePhotos')->getData() ?? []) : [], $now,
                        null !== $listing ? (int) $form->get('version')->getData() : null, $topic, $category,
                    );
                    $this->addFlash('success', $this->text('form.saved', $board['locale']));

                    return $this->redirectToRoute('cms89_classifieds_mine', status: Response::HTTP_SEE_OTHER);
                } catch (ListingConflict) {
                    $status = Response::HTTP_CONFLICT;
                    $form->addError(new FormError($this->text('form.conflict', $board['locale'])));
                } catch (PhotoStorageUnavailable) {
                    $status = Response::HTTP_SERVICE_UNAVAILABLE;
                    $form->addError(new FormError($this->text('form.photo_failed', $board['locale'])));
                } catch (UserFacingError $error) {
                    $form->addError(new FormError($error->getMessage()));
                }
            }
        }
        $withdraw ??= null !== $listing ? $this->withdrawalForm($listing, $board['locale']) : null;

        $view = $this->pages->present($mount, '@Cms89Classifieds/form.html.twig', [
            'board' => $board, 'listing' => $listing, 'category' => $category, 'listing_form' => $form->createView(), 'withdraw_form' => $withdraw?->createView(),
            'topic' => $topic, 'topic_changed' => $topicChanged, 'type_changed' => $typeChanged,
            'topic_selection' => null === $listing
                ? $this->submissionUrl('choose', $mount, self::parameters(['intent' => $category->value, 'topic' => $topic?->getSlug()]))
                : $this->generateUrl('cms89_classifieds_edit', self::parameters([
                    'id' => $listing->getId(), 'changeTopic' => 1,
                    'topic' => $topicChanged ? $topic?->getSlug() : null, 'intent' => $typeChanged ? $category->value : null,
                ])),
        ]);

        return $this->render($view->template, $view->parameters, new Response(status: $status, headers: self::PRIVATE_HEADERS));
    }

    /** Keep numeric topic slugs, including "0".
     *
     * @param array<string, int|string|null> $parameters
     *
     * @return array<string, int|string>
     */
    private static function parameters(array $parameters): array
    {
        return array_filter($parameters, static fn ($value): bool => null !== $value && '' !== $value);
    }

    /** @param array<string, int|string|null> $parameters */
    private function submissionUrl(string $action, ?BlockPage $mount, array $parameters = []): string
    {
        return null === $mount
            ? $this->generateUrl('cms89_classifieds_'.$action, $parameters)
            : $this->generateUrl('cms89_classifieds_page_'.$action, $parameters + ['pageSlug' => $mount->page->slug]);
    }

    private function activeTopic(string $slug): ?Topic
    {
        if ('' === $slug) {
            return null;
        }
        $topic = $this->topics->find($slug);
        if (null === $topic || !$topic->isActive()) {
            throw $this->createNotFoundException();
        }

        return $topic;
    }

    private function withdrawalForm(Listing $listing, string $locale): FormInterface
    {
        return $this->createForm(DecisionType::class, options: [
            'version' => $listing->getVersion(), 'actions' => ['withdrawn'], 'language' => $locale,
            'csrf_token_id' => 'classifieds_owner_'.$listing->getId(),
            'action' => $this->generateUrl('cms89_classifieds_withdraw', ['id' => $listing->getId()]),
        ]);
    }

    private function ownListing(string $id): Listing
    {
        $listing = $this->listings->find($id);
        if (null === $listing || $listing->getOwnerId() !== $this->ownerId()) {
            throw $this->createNotFoundException();
        }

        return $listing;
    }

    private function ownerId(): string
    {
        return $this->identity->id() ?? throw $this->createAccessDeniedException();
    }

    private function text(string $key, string $locale): string
    {
        return $this->translations->trans($key, domain: 'classifieds', locale: $locale);
    }
}
