<?php

declare(strict_types=1);

namespace Cms89\EditorialReview\Application;

use Cms89\Cms\Ai\Contracts\AiConfiguration;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Publishing\Contracts\PublicationOperations;
use Cms89\Cms\Publishing\Contracts\ReviewDraft as SavedDraft;
use Cms89\Cms\Publishing\Contracts\ReviewDrafts;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\EditorialReview\Domain\DraftChanged;
use Cms89\EditorialReview\Domain\DraftReview;
use Cms89\EditorialReview\Domain\DraftReviews;
use Cms89\EditorialReview\Domain\ReviewUnavailable;
use Cms89\EditorialReview\EditorialReviewPlugin;
use Symfony\Component\Lock\LockFactory;

final readonly class ReviewDraft
{
    public function __construct(
        private PluginManager $plugins,
        private ReviewDrafts $drafts,
        private AiReviewer $reviewer,
        private DraftReviews $reviews,
        private LockFactory $locks,
        private AiSettings $ai,
        private PublicationOperations $publishing,
    ) {
    }

    public function latest(string $type, string $id): ?array
    {
        if (!$this->plugins->isEnabled(EditorialReviewPlugin::ID) || null === $draft = $this->drafts->find($type, $id)) {
            throw new \OutOfBoundsException('Editorial review is unavailable for this draft.');
        }

        $record = $this->record($type, $id);
        if (null === $record || $record->version > $draft->version
            || ($record->version === $draft->version && $record->contentHash !== hash('sha256', $draft->text))) {
            return null;
        }

        return $record->report();
    }

    public function run(string $type, string $id, int $version): array
    {
        $lock = $this->locks->createLock('editorial-review.'.$type.'.'.$id, 90);
        if (!$lock->acquire()) {
            throw new UserFacingError('A review of this draft is already running. Try again shortly.');
        }
        try {
            $plugin = $this->plugins->get(EditorialReviewPlugin::ID);
            if (!$this->plugins->isEnabled(EditorialReviewPlugin::ID) || null === $draft = $this->drafts->find($type, $id)) {
                throw new \OutOfBoundsException('Editorial review is unavailable for this draft.');
            }
            if ($draft->version !== $version) {
                throw new DraftChanged();
            }
            $configuration = $this->ai->configuration();
            if (!$configuration->enabled || '' === $configuration->model) {
                throw new ReviewUnavailable('Ask an administrator to turn on AI in AI settings.');
            }
            $hash = hash('sha256', $draft->text);
            $record = $this->record($type, $id);
            if ($record?->version === $version && $record->contentHash === $hash && $record->settingsVersion === $plugin->version
                && $record->reviewConfiguration() === $configuration->revision()
                && $configuration->keySaved) {
                return $record->report();
            }

            try {
                $key = $this->ai->key($configuration);
            } catch (\Throwable) {
                throw new ReviewUnavailable('The provider key is unavailable. Ask an administrator to check AI settings.');
            }
            if (null === $key) {
                throw new ReviewUnavailable('Ask an administrator to save an API key in AI settings.');
            }
            // No publication lock or database transaction is held while the provider is working.
            $findings = $this->reviewer->review($configuration->provider, $configuration->model, $key, $draft->text);

            return $this->store($type, $id, $draft, $hash, $plugin->version, $configuration, $findings);
        } finally {
            $lock->release();
        }
    }

    private function store(
        string $type,
        string $id,
        SavedDraft $draft,
        string $hash,
        int $usageVersion,
        AiConfiguration $configuration,
        array $findings,
    ): array {
        $lock = $this->locks->createLock(PluginManager::CHANGE_LOCK);
        $lock->acquire(true);
        try {
            return $this->publishing->withContentLock($type, $id, function () use ($type, $id, $draft, $hash, $usageVersion, $configuration, $findings): array {
                $current = $this->plugins->get(EditorialReviewPlugin::ID);
                if (!$this->plugins->isEnabled(EditorialReviewPlugin::ID)) {
                    throw new \OutOfBoundsException('Editorial review was turned off.');
                }
                $revision = $configuration->revision();
                if ($current->version !== $usageVersion || $this->ai->configuration()->revision() !== $revision) {
                    throw new UserFacingError('AI settings changed. Request the review again.');
                }
                $latest = $this->drafts->find($type, $id);
                if (null === $latest) {
                    throw new \OutOfBoundsException('This draft was deleted.');
                }
                if ($latest->version !== $draft->version || $latest->text !== $draft->text) {
                    throw new DraftChanged();
                }
                $record = $this->record($type, $id);
                $report = ['configuration' => $revision, 'items' => $findings];
                if (null === $record) {
                    $record = new DraftReview($type, $id, $draft->version, $usageVersion, $hash, $report);
                } else {
                    $record->replace($draft->version, $usageVersion, $hash, $report);
                }
                $this->reviews->save($record);

                return $record->report();
            });
        } finally {
            $lock->release();
        }
    }

    private function record(string $type, string $id): ?DraftReview
    {
        return $this->reviews->find($type, $id);
    }
}
