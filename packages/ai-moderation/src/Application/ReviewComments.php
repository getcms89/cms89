<?php

declare(strict_types=1);

namespace Cms89\AiModeration\Application;

use Cms89\AiModeration\Domain\Assessment;
use Cms89\AiModeration\Domain\AssessmentConflict;
use Cms89\AiModeration\Domain\AssessmentRepository;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Ai\Contracts\AiSettingsChanged;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Comments\Contracts\CommentReviewActions;
use Cms89\Cms\Comments\Contracts\Event\CommentModerated;
use Cms89\Cms\Comments\Contracts\Event\CommentReviewConfirmed;
use Cms89\Cms\Comments\Contracts\Event\CommentSubmitted;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;

final readonly class ReviewComments
{
    public function __construct(
        private AssessmentRepository $assessments,
        private CommentModeration $comments,
        private PluginManager $plugins,
        private AiSettings $ai,
        private CheckCommentDelivery $delivery,
        private CommentReviewActions $moderation,
    ) {
    }

    #[AsEventListener]
    public function submitted(CommentSubmitted $event): void
    {
        if ($this->plugins->isEnabled('ai-moderation') && $this->ai->configuration()->enabled) {
            $existing = $this->assessments->find($event->commentId);
            if (null === $existing) {
                $this->queue($event->commentId, manual: false);
            }
        }
    }

    #[AsEventListener]
    public function moderated(CommentModerated $event): void
    {
        $assessment = $this->assessments->find($event->commentId);
        if (null === $assessment) {
            return;
        }
        if (in_array($assessment->getState(), ['queued', 'checking', 'failed'], true)) {
            $assessment->skip('The comment was moderated after this check was queued.');
            $this->assessments->save($assessment);
        } elseif (!$event->automatic && 'flagged' === $assessment->getState()) {
            $assessment->dismiss();
            $this->assessments->save($assessment);
        }
    }

    #[AsEventListener]
    public function confirmed(CommentReviewConfirmed $event): void
    {
        $assessment = $this->assessments->find($event->commentId);
        if (null !== $assessment && in_array($assessment->getState(), ['flagged', 'failed', 'queued', 'checking'], true)) {
            $assessment->dismiss();
            $this->assessments->save($assessment);
        }
    }

    public function queue(string $id, ?int $expectedVersion = null, bool $manual = true): void
    {
        if (!$this->plugins->isEnabled('ai-moderation')) {
            throw new UserFacingError('Enable AI comment moderation before requesting a check.');
        }
        $plugin = $this->plugins->get('ai-moderation');
        $comment = $this->comments->get($id);
        if (null === $comment || in_array($comment->status, ['spam', 'trash'], true)) {
            throw new UserFacingError('Choose an existing pending or published comment.');
        }
        $configuration = $this->ai->configuration();
        if (!$configuration->enabled) {
            if (!$manual) {
                return;
            }
            throw new UserFacingError('Turn on AI in AI settings before requesting a check.');
        }
        $this->assessments->transactional(function () use ($comment, $plugin, $configuration, $expectedVersion, $manual): void {
            $assessment = $this->assessments->find($comment->id);
            if (null !== $expectedVersion && $expectedVersion !== ($assessment?->getVersion() ?? 0)) {
                throw new AssessmentConflict();
            }
            if (null === $assessment) {
                $assessment = new Assessment(
                    $comment->id, $comment->version, $plugin->version,
                    $configuration->provider, $configuration->model, hash('sha256', $comment->body),
                );
            } else {
                $assessment->requeue(
                    $comment->version, $plugin->version, $configuration->provider, $configuration->model, hash('sha256', $comment->body),
                );
            }
            try {
                $keyAvailable = '' !== ($this->ai->key($configuration) ?? '');
            } catch (AiSettingsChanged) {
                // A worker can retry after the credential update is fully committed.
                $keyAvailable = true;
            } catch (\Throwable) {
                $keyAvailable = false;
            }
            if (!$keyAvailable) {
                $assessment->fail('Add an API key for the selected provider, then retry this check.');
                $this->assessments->save($assessment);

                return;
            }
            $this->assessments->save($assessment);
            $this->delivery->send(new CheckComment($assessment->getCommentId(), $assessment->getGeneration(), $manual), $plugin->settings['processing']);
        });
    }

    public function decide(string $id, int $reviewVersion, int $commentVersion, string $action): void
    {
        $this->assessments->transactional(function () use ($id, $reviewVersion, $commentVersion, $action): void {
            $assessment = $this->assessments->find($id) ?? throw new UserFacingError('This comment has no AI assessment.');
            if ($assessment->getVersion() !== $reviewVersion || !$this->moderation->moderate($id, $commentVersion, $action)) {
                throw new AssessmentConflict();
            }
            // A real status change already resolved the review through CommentModerated.
            // Confirming "Keep published" is a decision too, even without a status change.
            $latest = $this->assessments->find($id);
            if (in_array($latest->getState(), ['flagged', 'failed', 'queued', 'checking'], true)) {
                $latest->dismiss();
                $this->assessments->save($latest);
            }
        });
    }

    public function dismiss(string $id, ?int $expectedVersion = null): void
    {
        $this->assessments->transactional(function () use ($id, $expectedVersion): void {
            $assessment = $this->assessments->find($id) ?? throw new UserFacingError('This comment has no AI assessment.');
            if (null !== $expectedVersion && $expectedVersion !== $assessment->getVersion()) {
                throw new AssessmentConflict();
            }
            $assessment->dismiss();
            $this->assessments->save($assessment);
        });
    }

    public function find(string $id): ?Assessment
    {
        return $this->assessments->find($id);
    }

    public function list(string $filter = 'flagged', int $page = 1, int $perPage = 20): AssessmentPage
    {
        if (!in_array($filter, ['all', ...Assessment::STATES], true) || $page < 1 || $page > 100000 || $perPage < 1 || $perPage > 100) {
            throw new UserFacingError('Choose a valid review filter and page.');
        }
        $state = 'all' === $filter ? null : $filter;

        return new AssessmentPage(
            $this->assessments->list($state, ($page - 1) * $perPage, $perPage),
            $this->assessments->count($state), $page, $perPage,
        );
    }

    /** @return array<string, int> */
    public function counts(): array
    {
        return $this->assessments->counts();
    }
}
