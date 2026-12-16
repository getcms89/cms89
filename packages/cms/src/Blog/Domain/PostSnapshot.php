<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Domain;

/** A post's editable state, stored for schedules, previews and revisions. */
final readonly class PostSnapshot
{
    /**
     * @param array<string, mixed>                                $document      Normalized by Content's document format
     * @param array<string, mixed>|null                           $featuredImage
     * @param list<string>                                        $taxonomyIds
     * @param array<string, mixed>                                $seo
     * @param array{seriesId: string|null, showToc: bool}|array{} $reading
     */
    public function __construct(
        public string $title,
        public string $slug,
        public array $document,
        public string $text,
        public bool $showTitle,
        public bool $showDate,
        public string $excerpt,
        public ?array $featuredImage,
        public array $taxonomyIds,
        public array $seo,
        public array $reading,
    ) {
    }

    /** JSON objects can be reordered by the database. List positions and scalar types still matter. */
    public static function sameValue(mixed $left, mixed $right): bool
    {
        if ($left === $right) {
            return true;
        }
        if (!is_array($left) || !is_array($right) || count($left) !== count($right)) {
            return false;
        }
        foreach ($left as $key => $value) {
            if (!array_key_exists($key, $right) || !self::sameValue($value, $right[$key])) {
                return false;
            }
        }

        return true;
    }

    /**
     * The stored form; EditPosts reads it back and derives the text from the document again.
     *
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'title' => $this->title, 'slug' => $this->slug, 'document' => $this->document,
            'showTitle' => $this->showTitle, 'showDate' => $this->showDate,
            'excerpt' => $this->excerpt, 'featuredImage' => $this->featuredImage,
            'taxonomyIds' => $this->taxonomyIds, 'seo' => $this->seo, 'reading' => $this->reading,
        ];
    }
}
