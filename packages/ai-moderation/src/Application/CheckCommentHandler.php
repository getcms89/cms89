<?php

declare(strict_types=1);

namespace Cms89\AiModeration\Application;

use Cms89\AiModeration\Domain\Assessment;
use Cms89\AiModeration\Domain\AssessmentConflict;
use Cms89\AiModeration\Domain\AssessmentRepository;
use Cms89\Cms\Ai\Contracts\AiConfiguration;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Ai\Contracts\AiSettingsChanged;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Comments\Contracts\CommentSnapshot;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Plugins\Contracts\PluginView;
use Symfony\Component\DependencyInjection\Attribute\Target;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;

#[AsMessageHandler]
final readonly class CheckCommentHandler
{
    public function __construct(
        private AssessmentRepository $assessments,
        private CommentModeration $comments,
        private PluginManager $plugins,
        private AiSettings $ai,
        private CommentClassifier $classifier,
        private LockFactory $locks,
        #[Target('cms89_ai_checks.limiter')] private RateLimiterFactoryInterface $limiter,
    ) {
    }

    public function __invoke(CheckComment $message): void
    {
        $lock = $this->locks->createLock('ai-comment-review-'.$message->commentId, 60);
        if (!$lock->acquire()) {
            throw new \RuntimeException('This comment is already being checked. Retry shortly.');
        }
        try {
            $assessment = $this->assessments->find($message->commentId);
            if (!$this->active($assessment, $message)) {
                return;
            }
            $plugin = $this->plugins->get('ai-moderation');
            $comment = $this->comments->get($message->commentId);
            $configuration = $this->ai->configuration();
            if (!$this->current($assessment, $plugin, $comment, $configuration)) {
                $this->skip($assessment);

                return;
            }
            try {
                $key = $this->ai->key($configuration);
            } catch (AiSettingsChanged $error) {
                throw $error;
            } catch (\Throwable) {
                $key = null;
            }
            if (null === $key || '' === $key) {
                $assessment->fail('Add an API key for the selected provider, then retry this check.');
                $this->assessments->save($assessment);

                return;
            }
            if (!$this->limiter->create('site')->consume()->isAccepted()) {
                $assessment->fail('The hourly moderation limit was reached. Retry this check later.');
                $this->assessments->save($assessment);

                return;
            }
            $assessment->start();
            $this->assessments->save($assessment);
            try {
                $result = $this->classifier->classify(
                    $assessment->getProvider(), $assessment->getModel(), $key,
                    $plugin->settings['rules'], $comment->body,
                );
            } catch (\Throwable) {
                $latest = $this->assessments->find($message->commentId);
                if ($this->active($latest, $message)) {
                    $latest->fail('The provider could not complete this check. Check the API key, model and service availability, then retry.');
                    $this->assessments->save($latest);
                }
                // Never attach provider exceptions: HTTP diagnostics may contain credentials.
                throw new \RuntimeException('AI moderation provider check failed.');
            }

            $this->apply($message, $result);
        } catch (AssessmentConflict) {
            // A newer manual action or check owns this assessment.
        } finally {
            $lock->release();
        }
    }

    private function apply(CheckComment $message, AssessmentResult $result): void
    {
        // Settings and disable operations share this short lock. No network call is made here.
        $guard = $this->locks->createLock(PluginManager::CHANGE_LOCK);
        if (!$guard->acquire(true)) {
            throw new \RuntimeException('Plugin settings are busy. Retry this check.');
        }
        try {
            $this->assessments->transactional(function () use ($message, $result): void {
                $assessment = $this->assessments->find($message->commentId);
                if (!$this->active($assessment, $message)) {
                    return;
                }
                $plugin = $this->plugins->get('ai-moderation');
                $comment = $this->comments->get($message->commentId);
                if (!$this->current($assessment, $plugin, $comment, $this->ai->configuration())) {
                    $this->skip($assessment);

                    return;
                }
                $assessment->complete($result->flagged, $result->categories, $result->reason);
                $this->assessments->save($assessment);
                if ($result->flagged && 'hold' === $plugin->settings['action'] && 'approved' === $comment->status) {
                    $this->comments->hold($comment->id, $comment->version);
                }
            });
        } finally {
            $guard->release();
        }
    }

    /** @phpstan-assert-if-true Assessment $assessment */
    private function active(?Assessment $assessment, CheckComment $message): bool
    {
        return null !== $assessment && hash_equals($assessment->getGeneration(), $message->generation)
            && in_array($assessment->getState(), ['queued', 'checking', 'failed'], true);
    }

    /** @phpstan-assert-if-true CommentSnapshot $comment */
    private function current(
        Assessment $assessment,
        PluginView $plugin,
        ?CommentSnapshot $comment,
        AiConfiguration $configuration,
    ): bool {
        return $this->plugins->isEnabled('ai-moderation') && $configuration->enabled
            && $plugin->version === $assessment->getPluginVersion()
            && $configuration->provider === $assessment->getProvider()
            && $configuration->model === $assessment->getModel()
            && null !== $comment && $comment->version === $assessment->getCommentVersion()
            && !in_array($comment->status, ['spam', 'trash'], true)
            && hash_equals($assessment->getBodyHash(), hash('sha256', $comment->body));
    }

    private function skip(Assessment $assessment): void
    {
        $assessment->skip('The comment or plugin settings changed. Queue a new check if needed.');
        $this->assessments->save($assessment);
    }
}
