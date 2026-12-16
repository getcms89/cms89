<?php

declare(strict_types=1);

namespace Cms89\CustomScripts\Infrastructure;

use Cms89\CustomScripts\Application\ScriptRevisions;
use Cms89\CustomScripts\Domain\ScriptRevision;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(ScriptRevisions::class)]
final readonly class DoctrineScriptRevisions implements ScriptRevisions
{
    public function __construct(private EntityManagerInterface $em)
    {
    }

    public function load(array $ids): array
    {
        if (!$ids) {
            return [];
        }
        $result = [];
        foreach ($this->em->getRepository(ScriptRevision::class)->findBy(['id' => $ids]) as $revision) {
            $result[$revision->id] = $revision->snapshot;
        }

        return $result;
    }

    public function replace(?ScriptRevision $next, array $discard, callable $publish): void
    {
        // PluginManager flushes the same unit of work under its change lock. This keeps
        // the settings pointer and revisions in one transaction, including on SQLite.
        $retired = [];
        foreach ($discard as $id) {
            $revision = $this->em->getReference(ScriptRevision::class, $id);
            if ($revision) {
                $retired[] = $revision;
                $this->em->remove($revision);
            }
        }
        if ($next) {
            $this->em->persist($next);
        }
        try {
            $publish();
        } catch (\Throwable $e) {
            // A stale form fails the version check before flush. Undo only our pending changes.
            if ($this->em->isOpen()) {
                if ($next) {
                    $this->em->detach($next);
                }
                foreach ($retired as $revision) {
                    $this->em->persist($revision);
                }
            }

            throw $e;
        }
    }
}
