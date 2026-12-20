<?php

declare(strict_types=1);

namespace Cms89\Cms\Identity\UI;

use Cms89\Cms\Identity\Contracts\MemberNavigationProvider;
use Cms89\Cms\Shared\Http\OptionalRoute;
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
use Twig\Attribute\AsTwigFunction;

final readonly class MemberNavigation
{
    /** @param iterable<MemberNavigationProvider> $providers */
    public function __construct(
        #[AutowireIterator('app.member_navigation')] private iterable $providers,
        private OptionalRoute $routes,
    ) {
    }

    /** @return list<array{label: string, route: string, url: string, icon?: string}> */
    #[AsTwigFunction('member_sections')]
    public function links(): array
    {
        $links = [];
        foreach ($this->providers as $provider) {
            foreach ($provider->links() as $link) {
                if (null !== $url = $this->routes->generate($link['route'])) {
                    $links[] = ['url' => $url] + $link;
                }
            }
        }

        return $links;
    }
}
