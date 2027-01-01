<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Infrastructure\History;

use Cms89\Cms\Content\Contracts\EditConflict;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Contracts\PageMissing;
use Cms89\Cms\Content\Contracts\PageSidebarPolicy;
use Cms89\Cms\Content\Contracts\SidebarPreference;
use Cms89\Cms\History\Contracts\RevisionConflict;
use Cms89\Cms\History\Contracts\RevisionContentMissing;
use Cms89\Cms\History\Contracts\RevisionDocument;
use Cms89\Cms\History\Contracts\RevisionRestorePreview;
use Cms89\Cms\History\Contracts\RevisionSource;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

#[AutoconfigureTag('app.revision_source')]
final readonly class PageRevisionSource implements RevisionSource, RevisionRestorePreview
{
    public function __construct(
        private PageEditor $editor,
        private UrlGeneratorInterface $urls,
        private ?PageSidebarPolicy $sidebars = null,
    ) {
    }

    public function name(): string
    {
        return 'page';
    }

    public function current(string $id): RevisionDocument
    {
        try {
            return $this->document($this->editor->get($id));
        } catch (PageMissing) {
            throw new RevisionContentMissing();
        }
    }

    public function previewRestore(RevisionDocument $current, array $snapshot): array
    {
        try {
            $snapshot['document'] = $this->editor->validateDocument($snapshot['document']);
        } catch (UserFacingError) {
            // Keep obsolete blocks reviewable. Saving still requires a valid document.
        }
        $snapshot['sidebar'] = $this->restorableSidebar($current->id, $snapshot) ?? $current->snapshot['sidebar'];

        return $snapshot;
    }

    /**
     * @param array<string, mixed> $snapshot
     *
     * @return array<string, mixed>|null
     */
    private function restorableSidebar(string $id, array $snapshot): ?array
    {
        if (!array_key_exists('sidebar', $snapshot)) {
            return null;
        }
        $sidebar = SidebarPreference::normalize($snapshot['sidebar']);
        if (null === $this->sidebars) {
            return $sidebar;
        }

        try {
            $routeKey = $this->editor->get($id)->routeKey;
        } catch (PageMissing) {
            throw new RevisionContentMissing();
        }
        $restored = [];
        foreach (SidebarPreference::areas($sidebar) as $choice) {
            try {
                $choice = $this->sidebars->validate($choice, $id, $routeKey);
                if ([] !== $choice) {
                    $restored[$choice['area']] = $choice;
                }
            } catch (UserFacingError) {
                // An unavailable region falls back without discarding other restored choices.
            }
        }

        return isset($sidebar['areas'])
            ? SidebarPreference::normalize(['areas' => $restored])
            : (reset($restored) ?: []);
    }

    public function restore(string $id, int $version, array $snapshot): RevisionDocument
    {
        $snapshot['sidebar'] = $this->restorableSidebar($id, $snapshot);

        return $this->save($id, $version, $snapshot);
    }

    public function restorePreviewed(RevisionDocument $current, array $snapshot): RevisionDocument
    {
        return $this->save($current->id, $current->version, $snapshot);
    }

    /** @param array<string, mixed> $snapshot */
    private function save(string $id, int $version, array $snapshot): RevisionDocument
    {
        try {
            $item = $this->editor->save(
                $id, $version, $snapshot['title'], $snapshot['slug'], $snapshot['document'],
                showTitle: $snapshot['showTitle'] ?? true,
                showDate: $snapshot['showDate'] ?? true,
                seo: $snapshot['seo'] ?? [],
                sidebar: $snapshot['sidebar'],
            );

            return $this->document($item);
        } catch (EditConflict) {
            throw new RevisionConflict();
        } catch (PageMissing) {
            throw new RevisionContentMissing();
        }
    }

    private function document(EditorPage $item): RevisionDocument
    {
        $snapshot = [
            'title' => $item->title, 'slug' => $item->slug, 'document' => $item->document,
            'showTitle' => $item->showTitle, 'showDate' => $item->showDate,
            'seo' => $item->seo, 'sidebar' => $item->sidebar,
        ];

        return new RevisionDocument($item->id, $item->title, $item->version, $snapshot, $this->urls->generate('admin_editor_edit', ['id' => $item->id]));
    }
}
