<?php

declare(strict_types=1);

namespace Cms89\Cms\History\UI\Http;

use Cms89\Cms\History\Application\RestoreRevision;
use Cms89\Cms\History\Application\RevisionComparison;
use Cms89\Cms\History\Application\RevisionQueries;
use Cms89\Cms\History\Contracts\RevisionConflict;
use Cms89\Cms\History\Contracts\RevisionContentMissing;
use Cms89\Cms\History\Contracts\RevisionDocument;
use Cms89\Cms\History\Contracts\RevisionMissing;
use Cms89\Cms\History\Contracts\RevisionView;
use Cms89\Cms\History\UI\Form\RestoreRevisionType;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\Http\EditorOriginQuery;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryString;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_EDITOR')]
#[Route('/admin/history/{type}/{id}', requirements: ['type' => 'page|post', 'id' => '[a-f0-9]{32}'])]
final class HistoryController extends AbstractController
{
    public function __construct(
        private readonly RevisionQueries $revisions,
        private readonly RevisionComparison $comparison,
    ) {
    }

    #[Route('', name: 'admin_history', methods: ['GET'])]
    public function index(
        string $type,
        string $id,
        #[MapQueryString] HistoryQuery $query = new HistoryQuery(),
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] EditorOriginQuery $back = new EditorOriginQuery(),
    ): Response {
        try {
            return $this->screen($type, $id, $query, $back);
        } catch (RevisionContentMissing|RevisionMissing) {
            throw $this->createNotFoundException();
        }
    }

    #[Route('/{revisionId}/restore', name: 'admin_history_restore', methods: ['POST'], requirements: ['revisionId' => '[a-f0-9]{32}'])]
    public function restore(
        string $type,
        string $id,
        string $revisionId,
        Request $request,
        RestoreRevision $restore,
        #[MapQueryString(key: 'back', validationFailedStatusCode: 400)] EditorOriginQuery $back = new EditorOriginQuery(),
    ): Response {
        try {
            $current = $this->revisions->current($type, $id);
            $selected = $this->revisions->get($type, $id, $revisionId);
            $form = $this->restoreForm($type, $current, $selected, $back);
            $form->handleRequest($request);
            if (!$form->isSubmitted() || !$form->isValid()) {
                return $this->screen($type, $id, new HistoryQuery($revisionId), $back, $form, 'This revision could not be restored. Check the form and reload if your session expired.', 422);
            }
            try {
                $document = $restore($type, $id, $revisionId, (int) $form->get('version')->getData(), $form->has('skipUnavailable') && $form->get('skipUnavailable')->getData());
                $this->addFlash('success', 'Revision restored to the draft. Review it and publish when ready.');

                return $this->redirect($this->editorUrl($type, $document, $back), Response::HTTP_SEE_OTHER);
            } catch (RevisionConflict $e) {
                return $this->screen($type, $id, new HistoryQuery($revisionId), $back, $form, $e->getMessage(), Response::HTTP_CONFLICT);
            } catch (UserFacingError $e) {
                return $this->screen($type, $id, new HistoryQuery($revisionId), $back, $form, $e->getMessage(), Response::HTTP_UNPROCESSABLE_ENTITY);
            }
        } catch (RevisionContentMissing|RevisionMissing) {
            throw $this->createNotFoundException();
        }
    }

    private function screen(
        string $type,
        string $id,
        HistoryQuery $query,
        EditorOriginQuery $back,
        ?FormInterface $form = null,
        ?string $error = null,
        int $status = 200,
    ): Response {
        [$current, $revisions] = $this->revisions->overview($type, $id);
        $byId = array_column($revisions, null, 'id');
        $selected = $query->revision ? ($byId[$query->revision] ?? throw new RevisionMissing()) : ($revisions[0] ?? null);
        $baseline = $query->compare ? ($byId[$query->compare] ?? throw new RevisionMissing()) : null;
        if (null !== $selected && null === $form) {
            $form = $this->restoreForm($type, $current, $selected, $back);
        }

        return $this->render('@history/index.html.twig', [
            'type' => $type, 'current' => $current, 'revisions' => $revisions, 'selected' => $selected,
            'editor_url' => $this->editorUrl($type, $current, $back), 'origin_params' => $back->parameters(),
            'baseline' => $baseline, 'comparison' => null === $selected ? [] : $this->comparison->compare(null === $baseline ? $current->snapshot : $baseline->snapshot, $selected->snapshot, $current->valueLabels),
            'restore_form' => $form?->createView(), 'error' => $error,
        ], new Response(status: $status, headers: ['Cache-Control' => 'no-store']));
    }

    private function restoreForm(
        string $type,
        RevisionDocument $current,
        RevisionView $selected,
        EditorOriginQuery $back,
    ): FormInterface {
        $id = $current->id;
        $revisionId = $selected->id;

        return $this->createForm(RestoreRevisionType::class, ['version' => (string) $current->version], [
            'missing_assignments' => $selected->snapshot !== $current->withoutUnavailableAssignments($selected->snapshot),
            'action' => $this->generateUrl('admin_history_restore', ['type' => $type, 'id' => $id, 'revisionId' => $revisionId, ...$back->parameters()]),
            'csrf_token_id' => 'restore_revision_'.$revisionId,
        ]);
    }

    private function editorUrl(string $type, RevisionDocument $current, EditorOriginQuery $back): string
    {
        $parameters = $back->parameters();
        if ([] === $parameters) {
            return $current->editUrl;
        }

        $panel = $back->editorPanel();

        return $this->generateUrl('post' === $type ? 'admin_post_editor_edit' : 'admin_editor_edit', [
            'id' => $current->id, ...$parameters, ...(null === $panel ? [] : ['_fragment' => $panel]),
        ]);
    }
}
