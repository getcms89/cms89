<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\UI\Twig;

use Cms89\Cms\Content\Application\DynamicBlocks;
use Cms89\Cms\Content\Contracts\DocumentOutline;
use Cms89\Cms\Media\Contracts\ExternalEmbed;
use Cms89\Cms\Media\Contracts\ExternalVideo;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\String\Slugger\SluggerInterface;
use Twig\Attribute\AsTwigFunction;
use Twig\Environment;

final readonly class DocumentBlocks
{
    public function __construct(private DynamicBlocks $blocks, private SluggerInterface $slugger)
    {
    }

    #[AsTwigFunction('document_block', isSafe: ['html'])]
    public function render(Environment $twig, string $name, array $settings, array $context = []): string
    {
        $view = $this->blocks->present($name, $settings, $context);

        return null === $view ? '' : $twig->render($view->template, $view->parameters);
    }

    /**
     * @param array<string, mixed> $document
     *
     * @return array{array<string, mixed>, list<array{title: string, anchor: string, level: int}>}
     */
    #[AsTwigFunction('document_outline')]
    public function outline(array $document, string $prefix = ''): array
    {
        if (!self::containsOutline($document)) {
            return [$document, []];
        }

        [$prepared, $outline] = (new DocumentOutline($this->slugger->slug(...)))->prepare($document, $prefix);

        return [$prepared, $outline];
    }

    /** @param array<string, mixed> $node */
    private static function containsOutline(array $node): bool
    {
        return 'tableOfContents' === $node['type'] || array_any($node['content'] ?? [], self::containsOutline(...));
    }

    #[AsTwigFunction('document_context')]
    public function context(array $document, array $context = []): array
    {
        // Historical blocks render as placeholders and may predate the current plugin schema.
        $hasPagination = !($context['historyPreview'] ?? false) && $this->blocks->hasPagination($document);
        if (($context['pageNumber'] ?? 1) > 1 && !$hasPagination) {
            throw new NotFoundHttpException();
        }

        // A page may start with a two-column cover. Posts already prioritise their featured image.
        if (isset($context['pageSlug'], $document['content'][0])) {
            $context['leadImage'] = self::leadImage($document['content'][0]);
        }

        return [...$context, 'hasPagination' => $hasPagination];
    }

    /** @param array<string, mixed> $node */
    private static function leadImage(array $node): ?string
    {
        if ('image' === $node['type']) {
            return $node['attrs']['src'];
        }
        if (in_array($node['type'], ['section', 'columns', 'column'], true)) {
            foreach ($node['content'] as $child) {
                if (null !== $src = self::leadImage($child)) {
                    return $src;
                }
            }
        }

        return null;
    }

    #[AsTwigFunction('composer_embed')]
    public function embed(string $source): ?array
    {
        try {
            return (array) ExternalEmbed::fromUrl($source);
        } catch (UserFacingError) {
            return null;
        }
    }

    #[AsTwigFunction('video_embed_url')]
    public function videoEmbedUrl(string $source): string
    {
        try {
            return ExternalVideo::fromUrl($source)->embedUrl;
        } catch (UserFacingError) {
            return '';
        }
    }
}
