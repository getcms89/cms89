<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\UI;

use Cms89\Cms\Identity\Contracts\MemberNavigationProvider;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Twig\Attribute\AsTwigFunction;

final readonly class MemberNavigation
{
    /** @param iterable<MemberNavigationProvider> $providers */
    public function __construct(#[AutowireIterator('app.member_navigation')] private iterable $providers)
    {
    }

    /** @return list<array{label: string, route: string, icon?: string}> */
    #[AsTwigFunction('member_sections')]
    public function links(): array
    {
        $links = [];
        foreach ($this->providers as $provider) {
            array_push($links, ...$provider->links());
        }

        return $links;
    }
}
