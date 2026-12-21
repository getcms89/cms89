<?php

declare(strict_types=1);

namespace Cms89\Events\UI\Http;

use Cms89\Cms\Content\Contracts\BlockPage;
use Cms89\Cms\Content\Contracts\BlockPages;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Events\Application\CalendarSettings;
use Cms89\Events\Application\DirectoryOrganizers;
use Cms89\Events\Application\EventCoverMedia;
use Cms89\Events\Domain\Event;
use Cms89\Events\Domain\EventConflict;
use Cms89\Events\Domain\EventCover;
use Cms89\Events\Domain\EventDetails;
use Cms89\Events\Domain\Events;
use Cms89\Events\Domain\EventStatus;
use Cms89\Events\Domain\Organizer;
use Cms89\Events\EventsPlugin;
use Cms89\Events\UI\CalendarSettingsForm;
use Cms89\Events\UI\EventForm;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Target;
use Symfony\Component\Form\ClickableInterface;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\HttpKernel\Exception\TooManyRequestsHttpException;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class ManageEventsController extends AbstractController
{
    private const TIMEZONE_LOCK = 'cms89.events.timezone';

    public function __construct(
        private readonly LockFactory $locks,
        private readonly Events $events,
        private readonly PluginListContext $list,
        private readonly PluginManager $plugins,
        private readonly CalendarSettings $settings,
        private readonly BlockPages $pages,
        private readonly DirectoryOrganizers $directory,
        private readonly CurrentIdentity $identity,
        private readonly EventCoverMedia $covers,
        #[Target('cms89_events_cover_uploads.limiter')] private readonly RateLimiterFactoryInterface $coverUploads,
    ) {
    }

    #[Route('/admin/plugins/events', name: 'admin_events', alias: 'admin_events_index', methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function index(
        Request $request,
        #[MapQueryString(validationFailedStatusCode: Response::HTTP_BAD_REQUEST)] EventManagementQuery $query = new EventManagementQuery(),
    ): Response {
        $plugin = $this->plugins->get(EventsPlugin::ID);
        $form = $this->createForm(CalendarSettingsForm::class, [...$plugin->settings, 'version' => (string) $plugin->version])->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $timezoneLock = null;
            try {
                $values = $form->getData();
                $save = fn () => $this->plugins->configure(EventsPlugin::ID, (int) $values['version'], array_diff_key($values, ['version' => true]));
                if ($plugin->settings['timezone'] !== $values['timezone']) {
                    $timezoneLock = $this->locks->createLock(self::TIMEZONE_LOCK);
                    if (!$timezoneLock->acquire()) {
                        throw new PluginConflict();
                    }
                    $this->events->changeCalendarTimezone(new \DateTimeZone($plugin->settings['timezone']), new \DateTimeZone($values['timezone']), $save);
                } else {
                    $save();
                }
                $this->addFlash('success', $this->settings->translate('Calendar settings saved.'));

                return $this->redirectToRoute('admin_events', $query->parameters() + $this->list->parameters(), status: Response::HTTP_SEE_OTHER);
            } catch (PluginConflict|UserFacingError $error) {
                $form->addError(new FormError($error->getMessage()));
            } finally {
                $timezoneLock?->release();
            }
        }

        $counts = array_fill_keys(EventManagementQuery::STATUSES, 0);
        $records = [];
        $search = trim($query->q);
        foreach ($this->events->forManagement() as $event) {
            $status = $event->status()->value;
            ++$counts['all'];
            ++$counts[$status];
            if (('all' === $query->status || $status === $query->status)
                && ('' === $search || false !== mb_stripos($event->details()->title.' '.$event->organizerName(), $search))) {
                $records[] = $event;
            }
        }
        usort($records, static fn (Event $a, Event $b): int => (EventStatus::Pending === $b->status()) <=> (EventStatus::Pending === $a->status()));

        return $this->render('@Cms89Events/admin.html.twig', $this->view() + [
            'plugin' => $plugin, 'plugin_context' => $this->list->parameters(),
            'settingsForm' => $form->createView(), 'events' => $records, 'counts' => $counts, 'filters' => $query,
            'list_context' => $query->parameters() + $this->list->parameters(),
        ], new Response(status: $form->isSubmitted() ? Response::HTTP_UNPROCESSABLE_ENTITY : Response::HTTP_OK));
    }

    #[Route('/admin/plugins/events/new', name: 'admin_events_new', methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function newEvent(
        Request $request,
        #[MapQueryString(validationFailedStatusCode: Response::HTTP_BAD_REQUEST)] EventManagementQuery $query = new EventManagementQuery(),
    ): Response {
        return $this->edit($request, null, true, listContext: $query->parameters());
    }

    #[Route('/admin/plugins/events/{id}/edit', name: 'admin_events_edit', requirements: ['id' => '[a-f0-9]{32}'], methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function adminEdit(
        Request $request,
        string $id,
        #[MapQueryString(validationFailedStatusCode: Response::HTTP_BAD_REQUEST)] EventManagementQuery $query = new EventManagementQuery(),
    ): Response {
        return $this->edit($request, $this->events->find($id) ?? throw $this->createNotFoundException(), true, listContext: $query->parameters());
    }

    #[Route('/account/events', name: 'events_mine', methods: ['GET'])]
    #[IsGranted('ROLE_USER')]
    public function mine(
        #[MapQueryString(validationFailedStatusCode: Response::HTTP_BAD_REQUEST)] EventManagementQuery $query = new EventManagementQuery(),
    ): Response {
        $this->ensureEnabled();
        $organizers = $this->directory->owned();
        $counts = array_fill_keys(EventManagementQuery::STATUSES, 0);
        $records = [];
        foreach ($this->events->forManagement(array_keys($organizers)) as $event) {
            $status = $event->status()->value;
            ++$counts['all'];
            ++$counts[$status];
            if ('all' === $query->status || $status === $query->status) {
                $records[] = $event;
            }
        }

        return $this->render('@Cms89Events/mine.html.twig', $this->view() + [
            'events' => $records, 'counts' => $counts, 'selected' => $query->status,
            'can_submit' => [] !== $organizers, 'calendarUrl' => $this->calendarUrl(),
            'breadcrumb_parents' => $this->accountBreadcrumbs(),
        ], new Response(headers: ['Cache-Control' => 'private, no-store', 'X-Robots-Tag' => 'noindex']));
    }

    #[Route('/features/events/propose', name: 'events_participate', methods: ['GET'])]
    #[Route('/{pageSlug}/events/propose', name: 'events_page_participate', requirements: ['pageSlug' => BlockPage::SLUG], methods: ['GET'])]
    public function participate(?string $pageSlug = null): Response
    {
        $this->ensureEnabled();

        return $this->proposalGuide($this->mount($pageSlug));
    }

    #[Route('/account/events/new', name: 'events_new', methods: ['GET', 'POST'])]
    #[Route('/{pageSlug}/events/new', name: 'events_page_new', requirements: ['pageSlug' => BlockPage::SLUG], methods: ['GET', 'POST'])]
    public function propose(Request $request, ?string $pageSlug = null): Response
    {
        $this->ensureEnabled();
        $mount = $this->mount($pageSlug);
        if (!$this->isGranted('ROLE_USER')) {
            return $this->redirectToRoute('cms89_login', ['_target_path' => $this->submissionUrl($mount)], Response::HTTP_SEE_OTHER);
        }

        $organizers = $this->directory->owned();
        if ([] === $organizers) {
            if (!$request->isMethod('GET')) {
                throw $this->createAccessDeniedException();
            }

            return $this->proposalGuide($mount, false);
        }

        return $this->edit($request, null, false, $organizers, $mount);
    }

    #[Route('/account/events/{id}/edit', name: 'events_edit', requirements: ['id' => '[a-f0-9]{32}'], methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_USER')]
    public function editOwned(Request $request, string $id): Response
    {
        $this->ensureEnabled();
        $organizers = $this->directory->owned();
        $event = $this->events->find($id);
        if (null === $event || EventStatus::Cancelled === $event->status() || !isset($organizers[$event->organizerReference()])) {
            throw $this->createNotFoundException();
        }

        return $this->edit($request, $event, false);
    }

    /** @param array<string, Organizer> $organizers */
    private function edit(
        Request $request,
        ?Event $event,
        bool $administrator,
        array $organizers = [],
        ?BlockPage $mount = null,
        array $listContext = [],
    ): Response {
        $pluginContext = $administrator ? $this->list->parameters() : [];
        $listContext += $pluginContext;
        $location = 1 === count($organizers) ? reset($organizers)->address : '';
        $data = $event?->details() ?? new EventDetails(location: $location);
        $timezone = $this->settings->timezone();
        $form = $this->createForm(EventForm::class, $data, [
            'timezone' => $timezone,
            'csrf_token_id' => 'event:'.($administrator ? 'staff:' : 'member:').($event?->id() ?? 'new'),
            'administrator' => $administrator, 'version' => $event?->version(), 'organizers' => $organizers, 'cover' => $event?->cover(),
            'status' => $event?->status() ?? ($administrator ? EventStatus::Published : EventStatus::Pending),
        ])->handleRequest($request);

        $responseStatus = $form->isSubmitted() ? Response::HTTP_UNPROCESSABLE_ENTITY : Response::HTTP_OK;
        if ($form->isSubmitted() && $form->isValid()) {
            $timezoneLock = $this->locks->createLock(self::TIMEZONE_LOCK);
            try {
                // A form bound before a calendar change still contains dates in the previous timezone.
                if ($form->get('timezone')->getData() !== $timezone || !$timezoneLock->acquireRead() || $timezone !== $this->settings->timezone()) {
                    throw new EventConflict();
                }
                $version = null !== $event ? (int) $form->get('version')->getData() : null;
                $cancelButton = $form->has('cancel') ? $form->get('cancel') : null;
                $cancel = $cancelButton instanceof ClickableInterface && $cancelButton->isClicked();
                $status = $administrator ? $form->get('status')->getData() : EventStatus::Pending;
                $organizer = $event || $administrator ? null : $form->get('organizer')->getData();
                $target = $event ?? new Event($data, $organizer?->reference, $organizer->name ?? $this->settings->organizer(), $status);
                $this->events->save($target, $version, function () use ($administrator, $target, $version, $cancel, $data, $status, $form): void {
                    if (!$administrator && !$this->directory->stillOwns($target->organizerReference())) {
                        throw $this->createNotFoundException();
                    }
                    if ($cancel) {
                        $target->setStatus(EventStatus::Cancelled);

                        return;
                    }

                    $cover = $this->submittedCover($form, $target->cover(), $administrator);
                    if (null !== $version) {
                        $target->edit($data, $status);
                    }
                    $target->setCover($cover);
                });

                $message = match ($target->status()) {
                    EventStatus::Cancelled => 'Event cancelled.',
                    EventStatus::Pending => 'Event submitted for review.',
                    default => 'Event saved.',
                };
                $this->addFlash('success', $this->settings->translate($message));

                return $this->redirectToRoute($administrator ? 'admin_events' : 'events_mine', $listContext, status: Response::HTTP_SEE_OTHER);
            } catch (EventConflict) {
                $responseStatus = Response::HTTP_CONFLICT;
                $form->addError(new FormError($this->settings->translate('This event changed. Reload before editing again.')));
            } catch (UserFacingError $error) {
                $form->addError(new FormError($this->settings->translate($error->getMessage())));
            } finally {
                $timezoneLock->release();
            }
        }

        $calendarUrl = null === $event && !$administrator ? $mount->url ?? $this->calendarUrl() : null;
        $parents = match (true) {
            $administrator => [],
            null !== $calendarUrl => [['label' => $mount->page->title ?? $this->settings->heading(), 'url' => $calendarUrl]],
            default => [...$this->accountBreadcrumbs(), ['label' => $this->settings->translate('My events'), 'url' => $this->generateUrl('events_mine')]],
        };

        return $this->render('@Cms89Events/edit.html.twig', $this->view() + [
            'event' => $event, 'plugin_context' => $pluginContext, 'list_context' => $listContext, 'administrator' => $administrator, 'eventForm' => $form->createView(),
            'conflict' => Response::HTTP_CONFLICT === $responseStatus, 'calendarUrl' => $calendarUrl, 'breadcrumb_parents' => $parents,
        ], new Response(status: $responseStatus, headers: ['Cache-Control' => 'private, no-store', 'X-Robots-Tag' => 'noindex']));
    }

    private function submittedCover(FormInterface $form, ?EventCover $current, bool $administrator): ?EventCover
    {
        if ($administrator) {
            return $this->covers->validateSelection($form->get('coverPicker')->getData(), $current);
        }
        $file = $form->get('coverFile')->getData();
        $alt = $form->get('coverAlt')->getData();
        if ($file instanceof UploadedFile) {
            $key = $this->identity->id() ?? throw $this->createAccessDeniedException();
            $limit = $this->coverUploads->create($key)->consume();
            if (!$limit->isAccepted()) {
                throw new TooManyRequestsHttpException(max(1, $limit->getRetryAfter()->getTimestamp() - time()));
            }

            return $this->covers->upload($file, $alt);
        }

        return null === $current || ($form->has('removeCover') && $form->get('removeCover')->getData())
            ? null : new EventCover($current->assetId, $alt);
    }

    private function proposalGuide(?BlockPage $mount, ?bool $canSubmit = null): Response
    {
        $calendarUrl = $mount->url ?? $this->calendarUrl();
        $contact = null;
        if ($this->plugins->isEnabled('contact-form')) {
            $contact = $this->pages->placements('contact.form')[0]->url ?? null;
        }

        return $this->render('@Cms89Events/propose.html.twig', $this->view() + [
            'calendarUrl' => $calendarUrl, 'submissionUrl' => $this->submissionUrl($mount), 'contactUrl' => $contact,
            'can_submit' => $canSubmit ?? $this->directory->hasOwned(), 'directory_available' => $this->directory->available(),
            'breadcrumb_parents' => [['label' => $mount->page->title ?? $this->settings->heading(), 'url' => $calendarUrl]],
        ], new Response(headers: ['Cache-Control' => 'private, no-store']));
    }

    private function mount(?string $pageSlug): ?BlockPage
    {
        return null === $pageSlug ? null : ($this->pages->mount($pageSlug, EventsPlugin::CALENDAR_BLOCK) ?? throw $this->createNotFoundException());
    }

    private function ensureEnabled(): void
    {
        if (!$this->plugins->isEnabled(EventsPlugin::ID)) {
            throw $this->createNotFoundException();
        }
    }

    private function submissionUrl(?BlockPage $mount): string
    {
        return null === $mount
            ? $this->generateUrl('events_new')
            : $this->generateUrl('events_page_new', ['pageSlug' => $mount->page->slug]);
    }

    private function calendarUrl(): string
    {
        return $this->pages->placements(EventsPlugin::CALENDAR_BLOCK)[0]->url ?? $this->generateUrl('events_index');
    }

    /** @return list<array{label: string, url: string}> */
    private function accountBreadcrumbs(): array
    {
        return [['label' => $this->settings->translate('My account'), 'url' => $this->generateUrl('member_account')]];
    }

    /** @return array{timezone: string, language: string} */
    private function view(): array
    {
        return ['timezone' => $this->settings->timezone(), 'language' => $this->settings->language()];
    }
}
