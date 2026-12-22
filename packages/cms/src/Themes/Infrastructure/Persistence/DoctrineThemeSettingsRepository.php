<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Persistence;

use Cms89\Cms\Themes\Application\ThemeAreaConfiguration;
use Cms89\Cms\Themes\Application\ThemeSidebarConfiguration;
use Cms89\Cms\Themes\Contracts\ThemeConflict;
use Cms89\Cms\Themes\Domain\ThemeSettings;
use Cms89\Cms\Themes\Domain\ThemeSettingsRepository;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\OptimisticLockException;
use Symfony\Component\DependencyInjection\Attribute\AsAlias;

#[AsAlias(ThemeSettingsRepository::class)]
final readonly class DoctrineThemeSettingsRepository implements ThemeSettingsRepository
{
    public function __construct(
        private EntityManagerInterface $em,
        private ThemeAreaConfiguration $areas,
        private ThemeSidebarConfiguration $sidebars,
    ) {
    }

    public function get(): ?ThemeSettings
    {
        return $this->em->find(ThemeSettings::class, 'appearance');
    }

    public function save(ThemeSettings $settings): void
    {
        try {
            $this->em->getConnection()->transactional(function () use ($settings): void {
                $this->em->persist($settings);
                $this->em->flush();
                $this->rebuildMediaReferences($settings);
            });
        } catch (\Throwable $error) {
            $this->em->clear();

            throw $error instanceof OptimisticLockException || $error instanceof UniqueConstraintViolationException ? new ThemeConflict() : $error;
        }
    }

    private function rebuildMediaReferences(ThemeSettings $settings): void
    {
        $references = [];
        foreach ($settings->getAreasById() as $themeId => $areas) {
            if (!is_string($themeId) || !preg_match('/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/D', $themeId) || strlen($themeId) > 40 || !is_array($areas)) {
                continue;
            }
            foreach ($this->areas->mediaReferenceIds($areas) as $assetId) {
                $references[$themeId][$assetId] = ['draft' => 1, 'published' => 0];
            }
        }
        foreach ($settings->getVariationsById() as $themeId => $variations) {
            if (!is_string($themeId) || !preg_match('/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/D', $themeId) || strlen($themeId) > 40 || !is_array($variations)) {
                continue;
            }
            foreach ($this->sidebars->mediaReferenceIds($variations) as $assetId) {
                $references[$themeId][$assetId] ??= ['draft' => 0, 'published' => 0];
                $references[$themeId][$assetId]['draft'] = 1;
            }
        }
        foreach (array_unique([...$this->areas->mediaReferenceIds($settings->getActiveAreas()), ...$this->sidebars->mediaReferenceIds($settings->getActiveVariations())]) as $assetId) {
            $themeId = $settings->getActiveId();
            $references[$themeId][$assetId] ??= ['draft' => 0, 'published' => 0];
            $references[$themeId][$assetId]['published'] = 1;
        }
        $connection = $this->em->getConnection();
        $connection->executeStatement('DELETE FROM theme_area_media_references');
        foreach ($references as $themeId => $assets) {
            foreach ($assets as $assetId => $flags) {
                $connection->insert('theme_area_media_references', ['theme_id' => $themeId, 'asset_id' => $assetId, ...$flags]);
            }
        }
    }
}
