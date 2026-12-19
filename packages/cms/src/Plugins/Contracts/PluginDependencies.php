<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Contracts;

final class PluginDependencies
{
    /**
     * Resolve CMS dependencies from both installation sources, including disabled plugins.
     *
     * @param iterable<PluginDefinition>            $definitions
     * @param (callable(string): list<string>)|null $requirements Resolve package edges during deployment and activation
     *
     * @return array<string,string> A cycle blocking each affected plugin
     */
    public static function cycles(iterable $definitions, ?callable $requirements = null): array
    {
        $edges = $packages = [];
        foreach ($definitions as $definition) {
            $edges[$definition->id] = $definition->requires;
            $packages[$definition->package][] = $definition->id;
        }
        if ($requirements) {
            foreach ($packages as $package => $ids) {
                $dependencies = array_intersect_key($packages, array_flip($requirements($package)));
                foreach ($ids as $id) {
                    $edges[$id] = array_merge($edges[$id], ...array_values($dependencies));
                }
            }
        }
        $stack = $done = $problems = [];
        $visit = static function (string $id) use (&$visit, &$stack, &$done, &$problems, $edges): ?string {
            if (isset($stack[$id])) {
                $path = array_slice(array_keys($stack), $stack[$id]);
                $path[] = $id;

                return 'Circular plugin dependency: '.implode(' -> ', $path).'.';
            }
            if (!isset($done[$id])) {
                $stack[$id] = count($stack);
                foreach ($edges[$id] ?? [] as $dependency) {
                    if (null !== $reason = $visit($dependency)) {
                        $problems[$id] = $reason;
                    }
                }
                unset($stack[$id]);
                $done[$id] = true;
            }

            return $problems[$id] ?? null;
        };
        foreach (array_keys($edges) as $id) {
            $visit($id);
        }

        return $problems;
    }
}
