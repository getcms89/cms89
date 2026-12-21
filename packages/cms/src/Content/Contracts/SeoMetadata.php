<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Contracts;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Shared\JsonValue;

final class SeoMetadata
{
    public static function defaults(): array
    {
        return ['title' => '', 'description' => '', 'socialTitle' => '', 'socialDescription' => '', 'socialImage' => null, 'noIndex' => false];
    }

    /**
     * @param array<string, mixed> $draft
     * @param array<string, mixed> $published
     */
    public static function matches(array $draft, array $published): bool
    {
        return JsonValue::equals($draft ?: self::defaults(), $published ?: self::defaults());
    }

    public static function normalize(array $data, DocumentFormat $documents): array
    {
        $defaults = self::defaults();
        if ([] !== array_diff(array_keys($data), array_keys($defaults))) {
            throw new UserFacingError('Unsupported search or sharing setting.');
        }
        $data = [...$defaults, ...$data];
        foreach (['title' => 200, 'description' => 500, 'socialTitle' => 200, 'socialDescription' => 500] as $field => $limit) {
            if (!is_string($data[$field]) || mb_strlen($data[$field]) > $limit) {
                throw new UserFacingError('Search and sharing text is too long or invalid.');
            }
            $data[$field] = trim($data[$field]);
        }
        if (!is_bool($data['noIndex'])) {
            throw new UserFacingError('Choose a valid search indexing preference.');
        }
        if (null !== $data['socialImage']) {
            if (!is_array($data['socialImage'])) {
                throw new UserFacingError('Choose a social image from the media library.');
            }
            $document = $documents->normalize(['version' => 1, 'type' => 'doc', 'content' => [['type' => 'image', 'attrs' => $data['socialImage']]]]);
            $data['socialImage'] = $document['content'][0]['attrs'];
        }

        return $data;
    }
}
