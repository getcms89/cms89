<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Rendering;

use Cms89\Cms\Site\Contracts\SiteIdentity;
use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeTemplateValidator;
use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;
use Twig\Markup;
use Twig\Node\Expression\ConstantExpression;
use Twig\Node\ForNode;
use Twig\Node\IncludeNode;
use Twig\Node\ModuleNode;
use Twig\Node\Node;

#[AsAlias(ThemeTemplateValidator::class)]
final readonly class ValidatedThemeTemplates implements ThemeTemplateValidator
{
    public function __construct(private ThemeSandboxFactory $factory, private ?ThemeAreaConfiguration $areas = null)
    {
    }

    public function validate(Theme $theme): void
    {
        try {
            $this->areas?->normalizeDefaults($theme);
            $runtime = $this->factory->create($theme);
            $environment = $runtime['environment'];
            $dependencies = [];
            $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($theme->directory, \FilesystemIterator::SKIP_DOTS));
            foreach ($iterator as $file) {
                if (!$file->isFile() || !str_ends_with($file->getFilename(), '.twig')) {
                    continue;
                }
                $name = str_replace(DIRECTORY_SEPARATOR, '/', substr($file->getPathname(), strlen($theme->directory) + 1));
                if (count($dependencies) >= 100 || $file->getSize() > 65536) {
                    throw new ThemeInvalid('Keep theme templates below 64 KB and use at most 100 templates.');
                }
                $source = $environment->getLoader()->getSourceContext($name);
                $tree = $environment->parse($environment->tokenize($source));
                $references = [];
                $this->inspect($tree, $references);
                $dependencies[$name] = array_values(array_unique($references));
                // Compile and check policy without executing template expressions.
                $environment->load($name)->unwrap($environment)->ensureSecurityChecked();
            }
            foreach (array_keys($dependencies) as $name) {
                $this->dependencies($name, $dependencies, []);
            }
            if (isset($theme->templates['layout'])) {
                $marker = 'cms89-content-'.bin2hex(random_bytes(12));
                $empty = new Markup('', 'UTF-8');
                $runtime['budget']->begin();
                $html = $runtime['sandbox']->render($theme->templates['layout'], [
                    'site' => [...SiteIdentity::defaults(), 'homeUrl' => '/'],
                    'settings' => $theme->defaults,
                    'slots' => ['content' => new Markup($marker, 'UTF-8'), 'header' => $empty, 'footer' => $empty, 'navigation' => $empty, 'account' => $empty, 'brand' => $empty, 'contactLinks' => $empty, 'accountLink' => $empty, 'feedLink' => $empty],
                ]);
                if (!str_contains($html, $marker)) {
                    throw new ThemeInvalid('The layout template must render slots.content so pages remain visible.');
                }
                if (strlen($html) > 1000000) {
                    throw new ThemeInvalid('The theme layout produces too much output.');
                }
            }
        } catch (ThemeInvalid $error) {
            throw $error;
        } catch (\Throwable $error) {
            throw new ThemeInvalid('Theme template validation failed: '.$error->getMessage(), previous: $error);
        }
    }

    private function inspect(Node $node, array &$references, int $loopDepth = 0): void
    {
        if ($node instanceof ForNode && ++$loopDepth > 2) {
            throw new ThemeInvalid('Theme templates support at most two nested loops.');
        }
        if ($node instanceof IncludeNode) {
            $references[] = $this->reference($node->getNode('expr'));
        }
        if ($node instanceof ModuleNode && $node->hasNode('parent')) {
            $references[] = $this->reference($node->getNode('parent'));
        }
        foreach ($node as $child) {
            $this->inspect($child, $references, $loopDepth);
        }
    }

    private function reference(Node $node): string
    {
        if (!$node instanceof ConstantExpression || !is_string($node->getAttribute('value'))) {
            throw new ThemeInvalid('Use a literal file name in theme includes and extends.');
        }
        $name = $node->getAttribute('value');
        if (!preg_match('#^(templates|parts)/[a-zA-Z0-9][a-zA-Z0-9/._-]*\.twig$#D', $name) || str_contains($name, '..') || str_contains($name, '//')) {
            throw new ThemeInvalid('Include only templates/ or parts/ files in the same theme.');
        }

        return $name;
    }

    private function dependencies(string $name, array $graph, array $parents): void
    {
        if (in_array($name, $parents, true) || count($parents) >= 8) {
            throw new ThemeInvalid('Theme includes must not form cycles or exceed eight levels.');
        }
        if (!array_key_exists($name, $graph)) {
            throw new ThemeInvalid('The theme refers to a missing template: '.$name);
        }
        $parents[] = $name;
        foreach ($graph[$name] as $dependency) {
            $this->dependencies($dependency, $graph, $parents);
        }
    }
}
