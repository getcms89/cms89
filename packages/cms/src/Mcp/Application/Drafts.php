<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\Application;

use Cms89\Cms\Blog\Contracts\EditConflict as PostConflict;
use Cms89\Cms\Blog\Contracts\EditorPost;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Blog\Contracts\PostMissing;
use Cms89\Cms\Content\Contracts\DocumentFormat;
use Cms89\Cms\Content\Contracts\EditConflict;
use Cms89\Cms\Content\Contracts\EditorPage;
use Cms89\Cms\Content\Contracts\PageEditor;
use Cms89\Cms\Content\Contracts\PageMissing;
use Cms89\Cms\Mcp\Contracts\DraftCatalog;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\JsonValue;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;

use function Symfony\Component\String\u;

final readonly class Drafts
{
    /** Searching both types merges their first results, so it stops at this depth. */
    public const int COMBINED_SEARCH_LIMIT = 1000;

    /** @var array<string, DraftCatalog> */
    private array $catalogs;

    public function __construct(
        private PageEditor $pages,
        private PostEditor $posts,
        private DocumentFormat $documents,
        #[AutowireIterator('app.mcp_draft_catalog')] iterable $catalogs,
    ) {
        $items = [];
        foreach ($catalogs as $catalog) {
            $items[$catalog->type()] = $catalog;
        }
        $this->catalogs = $items;
    }

    private function type(string $type): void
    {
        if (!in_array($type, ['page', 'post'], true)) {
            throw new UserFacingError('Choose page or post.');
        }
    }

    private function item(string $type, string $id): EditorPage|EditorPost
    {
        $this->type($type);
        if (!preg_match('/^[a-f0-9]{32}$/D', $id)) {
            throw new UserFacingError('Use a content ID returned by search_content.');
        }
        try {
            return 'page' === $type ? $this->pages->get($id) : $this->posts->get($id);
        } catch (PageMissing|PostMissing) {
            throw new UserFacingError('This content is no longer available.');
        }
    }

    /** Searches one type, or pages and posts together, most recently updated first, when $type is null. */
    public function search(?string $type, string $query, int $offset, int $limit): array
    {
        if (mb_strlen($query) > 100 || $offset < 0 || $offset > 100000 || $limit < 1 || $limit > 50) {
            throw new UserFacingError('Use a search below 100 characters and a page size from one to fifty.');
        }
        $query = trim($query);
        if (null !== $type) {
            $this->type($type);
            $result = $this->catalogs[$type]->search($query, $offset, $limit);

            return ['type' => $type, ...$result, 'items' => array_map(static fn (array $item): array => ['type' => $type, ...$item], $result['items'])];
        }
        if ($offset + $limit > self::COMBINED_SEARCH_LIMIT) {
            throw new UserFacingError('Set type to page or post to look beyond the first '.self::COMBINED_SEARCH_LIMIT.' results.');
        }
        $items = [];
        $total = 0;
        foreach (['page', 'post'] as $kind) {
            $result = $this->catalogs[$kind]->search($query, 0, $offset + $limit);
            $total += $result['total'];
            foreach ($result['items'] as $item) {
                $items[] = ['type' => $kind, ...$item];
            }
        }
        usort($items, static fn (array $a, array $b): int => [$b['updatedAt'], $a['id']] <=> [$a['updatedAt'], $b['id']]);

        return ['type' => null, 'items' => array_slice($items, $offset, $limit), 'total' => $total, 'offset' => $offset, 'limit' => $limit];
    }

    /**
     * Validates a document the way saving would, after filling in the wrapper clients often leave out.
     *
     * @param array<mixed> $document
     *
     * @return array<string, mixed>
     */
    public function validate(array $document): array
    {
        return $this->documents->normalize(self::document($document));
    }

    /**
     * There is a single document format, so a missing "version" or "type" can only mean that one,
     * and a bare list of blocks is the document's content.
     *
     * @param array<mixed> $document
     *
     * @return array<mixed>
     */
    private static function document(array $document): array
    {
        if ([] !== $document && array_is_list($document)) {
            $document = ['content' => $document];
        }

        return ['version' => 1, 'type' => 'doc', ...$document];
    }

    public function get(string $type, string $id): array
    {
        return ['type' => $type, ...get_object_vars($this->item($type, $id))];
    }

    /** @return array<string, mixed> */
    public function published(string $type, string $id): array
    {
        $draft = $this->get($type, $id);
        $live = $this->catalogs[$type]->published($id) ?? throw new UserFacingError('This content has no published version.');
        $live['publishedAt'] = $live['publishedAt']->format(DATE_ATOM);

        return ['type' => $type, ...$live, ...self::comparison($draft, $live)];
    }

    /**
     * @param array<string, mixed> $draft
     * @param array<string, mixed> $snapshot
     *
     * @return array{draftVersion:int,changedFields:list<string>}
     */
    public static function comparison(array $draft, array $snapshot): array
    {
        $changed = [];
        foreach ($snapshot as $field => $value) {
            if (array_key_exists($field, $draft) && !JsonValue::equals($draft[$field], $value)) {
                $changed[] = $field;
            }
        }

        return ['draftVersion' => $draft['version'], 'changedFields' => $changed];
    }

    private function summary(string $type, EditorPage|EditorPost $item): array
    {
        return ['type' => $type, 'id' => $item->id, 'title' => $item->title, 'slug' => $item->slug, 'version' => $item->version, 'status' => $item->status, 'hasUnpublishedChanges' => $item->hasUnpublishedChanges];
    }

    /** @param array<string, mixed> $metadata */
    public function create(string $type, string $title, ?string $slug, array $document, array $metadata = []): array
    {
        $this->type($type);
        $id = bin2hex(random_bytes(16));
        $slug = null === $slug || '' === trim($slug) ? $this->freeSlug($type, $title) : $slug;
        if (array_intersect(['title', 'document', 'slug'], array_keys($metadata))) {
            throw new UserFacingError('Supply title, slug and document outside metadata.');
        }

        return $this->save($type, $id, 0, [...compact('title', 'slug', 'document'), ...$metadata]);
    }

    /**
     * The title as a slug, by the editor's rule (accents dropped, anything else between words becomes
     * a dash), numbered when another item already has it. Empty when the title has no letters or digits.
     */
    private function freeSlug(string $type, string $title): string
    {
        $base = trim(substr(u($title)->ascii()->lower()->replaceMatches('/[^a-z0-9]+/', '-')->toString(), 0, 150), '-');
        if ('' === $base) {
            return '';
        }
        for ($number = 1; $number <= 50; ++$number) {
            $slug = 1 === $number ? $base : $base.'-'.$number;
            if (!$this->catalogs[$type]->slugInUse($slug)) {
                return $slug;
            }
        }

        return $base.'-'.bin2hex(random_bytes(3));
    }

    public function update(string $type, string $id, int $expectedVersion, array $changes): array
    {
        $item = $this->item($type, $id);
        if ($expectedVersion < 1 || $item->version !== $expectedVersion) {
            throw new UserFacingError('Content changed. Read it again and review the current draft before retrying with a new requestId.');
        }

        return $this->save($type, $id, $expectedVersion, $changes, get_object_vars($item));
    }

    /**
     * @param array<array-key, mixed> $changes
     * @param array<string, mixed>    $current
     *
     * @return array<string, mixed>
     */
    private function save(string $type, string $id, int $expectedVersion, array $changes, array $current = []): array
    {
        $allowed = ['title', 'slug', 'document', 'showTitle', 'showDate', 'seo', ...('page' === $type ? ['sidebar'] : ['excerpt', 'featuredImage', 'taxonomyIds', 'reading'])];
        if (!$changes || array_is_list($changes) || array_diff(array_keys($changes), $allowed)) {
            throw new UserFacingError('Provide supported draft fields only. Publication and status cannot be changed through MCP.');
        }
        foreach ($changes as $key => $value) {
            $valid = match ($key) {
                'title','slug','excerpt' => is_string($value),
                'showTitle','showDate' => is_bool($value),
                'featuredImage' => null === $value || is_array($value),
                default => is_array($value),
            };
            if (!$valid) {
                throw new UserFacingError('Invalid draft field: '.$key.'.');
            }
        }
        if (is_array($changes['document'] ?? null)) {
            $changes['document'] = self::document($changes['document']);
        }
        $values = [...$current, ...$changes];
        foreach (['seo', ...('post' === $type ? ['reading'] : [])] as $field) {
            if (array_key_exists($field, $changes)) {
                $values[$field] = array_replace($current[$field] ?? [], $changes[$field]);
            }
        }
        if ('post' === $type && is_array($changes['featuredImage'] ?? null) && is_array($current['featuredImage'] ?? null)) {
            $values['featuredImage'] = array_replace($current['featuredImage'], $changes['featuredImage']);
        }
        // Null preserves stored defaults without normalizing unrelated settings on a title-only edit.
        $seo = isset($changes['seo']) ? $values['seo'] : null;
        $reading = isset($changes['reading']) ? $values['reading'] : null;
        try {
            $saved = 'page' === $type
                ? $this->pages->save($id, $expectedVersion, $values['title'], $values['slug'], $values['document'], $values['showTitle'] ?? true, $values['showDate'] ?? true, $seo, $changes['sidebar'] ?? null)
                : $this->posts->save($id, $expectedVersion, $values['title'], $values['slug'], $values['document'], $values['showTitle'] ?? true, $values['showDate'] ?? true, $values['excerpt'] ?? '', $values['featuredImage'] ?? null, $values['taxonomyIds'] ?? [], $seo, $reading);
        } catch (EditConflict|PostConflict) {
            throw new UserFacingError('Content changed. Read it again before retrying with a new requestId.');
        }

        return $this->summary($type, $saved);
    }
}
