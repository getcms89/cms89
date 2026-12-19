<?php

declare(strict_types=1);

namespace Cms89\Directory\Infrastructure;

use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Identity\Contracts\MemberNavigationProvider;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Directory\Application\Catalogue;
use Cms89\Directory\Domain\Entries;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Contracts\Translation\TranslatorInterface;

#[AutoconfigureTag('app.member_navigation')]
final readonly class MemberDirectoryLink implements MemberNavigationProvider
{
    public function __construct(
        private PluginManager $plugins,
        private CurrentIdentity $identity,
        private Entries $entries,
        private Catalogue $catalogue,
        private TranslatorInterface $translator,
    ) {
    }

    public function links(): array
    {
        $id = $this->identity->id();
        if (null === $id || !$this->plugins->isEnabled('directory') || !$this->entries->hasOwner($id)) {
            return [];
        }

        return [[
            'label' => $this->translator->trans('My directory entries', domain: 'directory', locale: $this->catalogue->locale()),
            'route' => 'directory_mine', 'icon' => 'grid',
        ]];
    }
}
