<?php

declare(strict_types=1);

namespace Cms89\Events\Application;

use Cms89\Cms\Identity\Contracts\ActiveAccounts;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Directory\Contracts\OwnerBusinesses;
use Cms89\Events\Domain\Organizer;

final readonly class DirectoryOrganizers
{
    public function __construct(
        private CurrentIdentity $identity,
        private ActiveAccounts $accounts,
        private PluginManager $plugins,
        private ?OwnerBusinesses $directory = null,
    ) {
    }

    public function available(): bool
    {
        return null !== $this->directory && $this->plugins->isEnabled('directory');
    }

    /** Recheck and lock the assigned entry inside the event write transaction. */
    public function stillOwns(?string $reference): bool
    {
        $owner = $this->identity->id();

        return null !== $reference && null !== $owner && null !== $this->directory
            && null !== $this->accounts->emailById($owner) && $this->directory->stillOwns($owner, $reference);
    }

    public function hasOwned(): bool
    {
        $owner = $this->identity->id();
        if (null === $this->directory || null === $owner || null === $this->accounts->emailById($owner)) {
            return false;
        }

        // Older Directory releases only expose the full list.
        return method_exists($this->directory, 'hasPublishedForOwner')
            ? $this->directory->hasPublishedForOwner($owner)
            : [] !== $this->directory->publishedForOwner($owner);
    }

    /** @return array<string, Organizer> */
    public function owned(): array
    {
        $owner = $this->identity->id();
        if (null === $this->directory || null === $owner || null === $this->accounts->emailById($owner)) {
            return [];
        }

        $organizers = [];
        foreach ($this->directory->publishedForOwner($owner) as $business) {
            $organizers[$business->id] = new Organizer($business->id, $business->name, $business->address);
        }

        return $organizers;
    }
}
