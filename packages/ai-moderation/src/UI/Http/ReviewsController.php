<?php

declare(strict_types=1);

namespace Cms89\AiModeration\UI\Http;

use Cms89\AiModeration\Application\AssessmentPage;
use Cms89\AiModeration\Application\ReviewComments;
use Cms89\AiModeration\Application\ReviewQueue;
use Cms89\AiModeration\Domain\AssessmentConflict;
use Cms89\AiModeration\UI\Form\ReviewActionType;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class ReviewsController extends AbstractController
{
    #[Route('/admin/plugins/ai-moderation/reviews', name: 'admin_ai_moderation_reviews', methods: ['GET'])]
    public function index(
        ReviewComments $reviews,
        ReviewQueue $queue,
        CommentModeration $comments,
        PluginManager $plugins,
        #[MapQueryString] ReviewsQuery $query = new ReviewsQuery(),
    ): Response {
        if (null !== $query->id) {
            $assessment = $reviews->find($query->id) ?? throw $this->createNotFoundException();
            $page = new AssessmentPage([$assessment], 1, 1, 20);
        } else {
            $page = in_array($query->filter, ['flagged', 'failed'], true)
                ? $queue->page($query->filter, $query->page)
                : $reviews->list($query->filter, $query->page);
            if ($query->page > 1 && [] === $page->items) {
                throw $this->createNotFoundException();
            }
        }
        $cards = [];
        $snapshots = $comments->forIds(array_map(static fn ($assessment) => $assessment->getCommentId(), $page->items));
        foreach ($page->items as $assessment) {
            $comment = $snapshots[$assessment->getCommentId()] ?? null;
            $actions = [];
            if (null !== $comment) {
                foreach ($this->actions($comment->status, $assessment->getState()) as $action => $label) {
                    $actions[$action] = [
                        'label' => $label,
                        'form' => $this->actionForm($assessment->getCommentId(), $assessment->getVersion(), $action, $comment->version, $query)->createView(),
                    ];
                }
            }
            $cards[] = [
                'assessment' => $assessment, 'comment' => $comment, 'actions' => $actions,
                'retry' => $this->actionForm($assessment->getCommentId(), $assessment->getVersion(), 'retry', query: $query)->createView(),
                'dismiss' => $this->actionForm($assessment->getCommentId(), $assessment->getVersion(), 'dismiss', query: $query)->createView(),
            ];
        }

        return $this->render('@Cms89AiModeration/reviews.html.twig', [
            'cards' => $cards, 'reviews' => $page, 'counts' => [...$reviews->counts(), ...$queue->counts()], 'filter' => $query->filter,
            'single_review' => null !== $query->id, 'plugin' => $plugins->get('ai-moderation'),
            'active' => $plugins->isEnabled('ai-moderation'),
            'page_count' => max(1, (int) ceil($page->total / $page->perPage)),
        ], new Response(headers: ['Cache-Control' => 'private, no-store']));
    }

    #[Route('/admin/plugins/ai-moderation/reviews/{id}/{action}', name: 'admin_ai_moderation_review_action', methods: ['POST'], requirements: ['id' => '[a-f0-9]{32}', 'action' => 'retry|dismiss|approve|unapprove|spam|trash|restore'])]
    public function action(
        string $id,
        string $action,
        Request $request,
        ReviewComments $reviews,
        ReviewQueue $queue,
    ): Response {
        $form = $this->actionForm($id, null, $action);
        $form->handleRequest($request);
        if (!$form->isSubmitted() || !$form->isValid()) {
            throw $this->createAccessDeniedException('Reload the review before trying this action.');
        }
        $assessment = $reviews->find($id) ?? throw $this->createNotFoundException();
        $data = $form->getData();
        try {
            if ($assessment->getVersion() !== (int) $data['version']) {
                throw new AssessmentConflict();
            }
            if ('dismiss' === $action) {
                $reviews->dismiss($id, (int) $data['version']);
                $this->addFlash('success', 'Review closed. The comment’s publication status was kept.');
            } elseif ('retry' === $action) {
                $reviews->queue($id, (int) $data['version']);
                if ('failed' === $reviews->find($id)?->getState()) {
                    $this->addFlash('error', 'The check could not be started. Add an API key for the selected provider, then retry.');
                } else {
                    $this->addFlash('success', 'Another AI review was requested.');
                }
            } else {
                if ((int) $data['commentVersion'] < 1) {
                    throw $this->createAccessDeniedException('Reload the comment before moderating it.');
                }
                $reviews->decide($id, (int) $data['version'], (int) $data['commentVersion'], $action);
                $this->addFlash('success', match ($action) {
                    'approve' => 'Comment approved and review closed.',
                    'unapprove', 'restore' => 'Comment moved to Pending and review closed.',
                    'spam' => 'Comment marked as spam and review closed.',
                    'trash' => 'Comment moved to Trash and review closed.',
                    default => throw $this->createNotFoundException(),
                });
            }
        } catch (AssessmentConflict $error) {
            return $this->render('@Cms89AiModeration/conflict.html.twig', ['message' => $error->getMessage()], new Response(status: Response::HTTP_CONFLICT, headers: ['Cache-Control' => 'no-store']));
        } catch (UserFacingError $error) {
            $this->addFlash('error', $error->getMessage());
        }
        $filter = $data['filter'] ?: 'flagged';
        if ('1' === $data['focused']) {
            return $this->redirectToRoute('admin_ai_moderation_reviews', ['filter' => 'all', 'id' => $id], Response::HTTP_SEE_OTHER);
        }
        $counts = [...$reviews->counts(), ...$queue->counts()];
        $lastPage = max(1, (int) ceil(($counts[$filter] ?? 0) / 20));
        $page = min(max(1, (int) $data['page']), $lastPage);

        return $this->redirectToRoute('admin_ai_moderation_reviews', ['filter' => $filter, ...($page > 1 ? ['page' => $page] : [])], Response::HTTP_SEE_OTHER);
    }

    private function actionForm(
        string $id,
        ?int $version,
        string $action,
        ?int $commentVersion = null,
        ?ReviewsQuery $query = null,
    ): FormInterface {
        $query ??= new ReviewsQuery();

        return $this->createForm(ReviewActionType::class, null === $version ? null : [
            'version' => $version, 'commentVersion' => $commentVersion,
            'filter' => $query->filter, 'page' => (string) $query->page, 'focused' => null !== $query->id ? '1' : '0',
        ], [
            'action' => $this->generateUrl('admin_ai_moderation_review_action', ['id' => $id, 'action' => $action]),
            'csrf_token_id' => 'ai_review_'.$action.'_'.$id,
        ]);
    }

    /** @return array<string, string> */
    private function actions(string $status, string $reviewState): array
    {
        return match ($status) {
            'approved' => ['unapprove' => 'Move to Pending', ...('flagged' === $reviewState ? ['approve' => 'Keep published'] : []), 'spam' => 'Spam', 'trash' => 'Trash'],
            'pending' => ['approve' => 'Approve', 'spam' => 'Spam', 'trash' => 'Trash'],
            'spam' => ['restore' => 'Restore to Pending', 'trash' => 'Trash'],
            'trash' => ['restore' => 'Restore to Pending'],
            default => [],
        };
    }
}
