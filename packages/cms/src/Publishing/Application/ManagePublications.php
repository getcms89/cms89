<?php

declare(strict_types=1);

namespace Cms89\Cms\Publishing\Application;

use Cms89\Cms\Publishing\Contracts\PublicationDraft;
use Cms89\Cms\Publishing\Contracts\PublicationWorkflow;
use Cms89\Cms\Publishing\Contracts\ScheduleConflict;
use Cms89\Cms\Publishing\Domain\DraftPreview;
use Cms89\Cms\Publishing\Domain\PublicationRepository;
use Cms89\Cms\Publishing\Domain\ScheduledPublication;
use Cms89\Cms\Shared\Error\UserFacingError;
use Psr\Log\LoggerInterface;
use Symfony\Component\Clock\ClockInterface;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Symfony\Component\Lock\LockFactory;

#[AsAlias(PublicationWorkflow::class)]
final class ManagePublications implements PublicationWorkflow
{
    private ?string $executing = null;

    public function __construct(
        private readonly PublicationSources $sources,
        private readonly PublicationRepository $records,
        private readonly ClockInterface $clock,
        private readonly LockFactory $locks,
        private readonly LoggerInterface $logger,
        private readonly PreviewUrls $previewUrls,
    ) {
    }

    public function state(string $type, string $id): array
    {
        $schedule = $this->records->schedule($type, $id);
        $preview = $this->records->preview($type, $id);

        return [
            'schedule' => self::scheduleState($schedule),
            'preview' => null === $preview || !$preview->isActive($this->clock->now()) ? null : [
                'id' => $preview->id,
                'expiresAt' => $preview->expiresAt->format(DATE_ATOM),
                'version' => $preview->sourceVersion,
                'url' => $this->previewUrls->url($preview->id, $preview->expiresAt),
            ],
        ];
    }

    /** @return array{at: string, status: string, version: int, revision: string, title: string, error: ?string}|null */
    private static function scheduleState(?ScheduledPublication $schedule): ?array
    {
        return null === $schedule ? null : [
            'at' => $schedule->scheduledAt->format(DATE_ATOM),
            'status' => $schedule->status->value,
            'version' => $schedule->sourceVersion,
            'revision' => $schedule->revision(),
            'title' => $schedule->title,
            'error' => $schedule->error,
        ];
    }

    private function expectSchedule(string $type, string $id, ?string $revision): ?ScheduledPublication
    {
        $schedule = $this->records->schedule($type, $id);
        if ($revision !== $schedule?->revision()) {
            throw new ScheduleConflict(self::scheduleState($schedule));
        }

        return $schedule;
    }

    private function draft(string $type, string $id, int $version): PublicationDraft
    {
        $draft = $this->sources->get($type)->draft($id);
        if ($draft->version !== $version) {
            throw new UserFacingError('The saved draft changed. Reload it before scheduling or sharing.');
        }

        return $draft;
    }

    public function whileUnscheduled(string $type, string $id, callable $save): mixed
    {
        return $this->locked($type, $id, function () use ($type, $id, $save): mixed {
            if (null !== $this->records->schedule($type, $id)) {
                throw new UserFacingError('This draft has a publication schedule. Ask the editor to review it in the CMS before making changes.');
            }

            return $save();
        });
    }

    public function schedule(
        string $type,
        string $id,
        int $version,
        \DateTimeImmutable $at,
        ?string $scheduleRevision = null,
    ): array {
        $this->locked($type, $id, function () use ($type, $id, $at, $version, $scheduleRevision): void {
            $item = $this->expectSchedule($type, $id, $scheduleRevision);
            if ($at <= $this->clock->now()) {
                throw new UserFacingError('Choose a publication time in the future.');
            }
            $draft = $this->draft($type, $id, $version);
            if (null === $item) {
                $item = new ScheduledPublication($type, $id, $draft->title, $draft->version, $draft->snapshot, $at);
            } else {
                $item->reschedule($draft->title, $draft->version, $draft->snapshot, $at);
            }
            $this->records->saveSchedule($item);
        });

        return $this->state($type, $id);
    }

    public function cancel(string $type, string $id, ?string $scheduleRevision = null): void
    {
        $this->locked($type, $id, function () use ($type, $id, $scheduleRevision): void {
            if ($item = $this->expectSchedule($type, $id, $scheduleRevision)) {
                $this->records->removeSchedule($item);
            }
        });
    }

    public function publishNow(string $type, string $id, ?string $scheduleRevision, callable $publish): mixed
    {
        return $this->locked($type, $id, function () use ($type, $id, $scheduleRevision, $publish): mixed {
            $this->expectSchedule($type, $id, $scheduleRevision);

            return $publish();
        });
    }

    public function share(string $type, string $id, int $version, int $days = 7): array
    {
        if ($days < 1 || $days > 30) {
            throw new UserFacingError('Preview links can last from one to thirty days.');
        }
        $this->locked($type, $id, function () use ($type, $id, $version, $days): void {
            $draft = $this->draft($type, $id, $version);
            if ($old = $this->records->preview($type, $id)) {
                $this->records->removePreview($old);
            }
            $this->records->savePreview(new DraftPreview($type, $id, $draft->title, $draft->version, $draft->snapshot, $this->clock->now()->modify('+'.$days.' days')));
        });

        return $this->state($type, $id);
    }

    public function revoke(string $type, string $id): void
    {
        $this->locked($type, $id, function () use ($type, $id): void {
            if ($item = $this->records->preview($type, $id)) {
                $this->records->removePreview($item);
            }
        });
    }

    public function changed(string $type, string $id): void
    {
        if ($this->executing === $type.':'.$id) {
            return;
        }
        if ($item = $this->records->schedule($type, $id)) {
            $this->records->removeSchedule($item);
        }
        if ($item = $this->records->preview($type, $id)) {
            $this->records->removePreview($item);
        }
    }

    public function publishDue(): array
    {
        $result = ['published' => 0, 'failed' => 0];
        foreach ($this->records->due($this->clock->now()) as $row) {
            $type = $row['contentType'];
            $id = $row['contentId'];
            $lock = $this->locks->createLock('publishing.'.$type.'.'.$id, 300);
            if (!$lock->acquire()) {
                continue;
            }
            try {
                $published = $this->records->transaction(function () use ($type, $id): bool {
                    $schedule = $this->records->schedule($type, $id);
                    if (null === $schedule || !$schedule->isDue($this->clock->now())) {
                        return false;
                    }
                    $schedule->startPublishing($this->clock->now());
                    $this->records->saveSchedule($schedule);
                    $this->executing = $type.':'.$id;
                    try {
                        // The latest saved draft goes live, so edits saved after scheduling are included.
                        $source = $this->sources->get($type);
                        $source->publish($id, $source->draft($id)->snapshot, $schedule->scheduledAt);
                    } finally {
                        $this->executing = null;
                    }
                    if ($preview = $this->records->preview($type, $id)) {
                        $this->records->removePreview($preview);
                    }
                    $this->records->removeSchedule($schedule);

                    return true;
                });
                if ($published) {
                    ++$result['published'];
                }
            } catch (\Throwable $error) {
                $this->logger->error('Scheduled publication failed.', ['type' => $type, 'id' => $id, 'exception' => $error]);
                $this->recordFailure($type, $id, $error instanceof UserFacingError ? $error->getMessage() : 'Publication could not finish. Check the saved content and schedule it again.');
                ++$result['failed'];
            } finally {
                $lock->release();
            }
        }

        return $result;
    }

    /** Runs after the publishing transaction rolled back, so it starts from the stored schedule. */
    private function recordFailure(string $type, string $id, string $reason): void
    {
        $this->records->discardUnsavedChanges();
        if ($schedule = $this->records->schedule($type, $id)) {
            $schedule->fail($reason);
            $this->records->saveFailure($schedule);
        }
    }

    /**
     * @template T
     *
     * @param callable(): T $action
     *
     * @return T
     */
    private function locked(string $type, string $id, callable $action): mixed
    {
        $lock = $this->locks->createLock('publishing.'.$type.'.'.$id, 300);
        if (!$lock->acquire()) {
            throw new UserFacingError('This publication is being updated. Try again in a moment.');
        }
        try {
            return $this->records->transaction($action);
        } finally {
            $lock->release();
        }
    }
}
