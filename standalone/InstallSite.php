<?php

declare(strict_types=1);

namespace App;

use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Domain\UserRepository;
use Cms89\Cms\Site\Contracts\SiteConfiguration;
use Doctrine\DBAL\Connection;
use Symfony\Component\DependencyInjection\Attribute\Autoconfigure;

#[Autoconfigure(public: true)]
final readonly class InstallSite
{
    public function __construct(
        public Connection $database,
        private SiteConfiguration $site,
        private CreateAdministrator $create,
        private UserRepository $users,
    ) {
    }

    public function initialize(array $identity, string $email, #[\SensitiveParameter] string $password): void
    {
        $this->database->transactional(function () use ($identity, $email, $password): void {
            // A retry after a failed configuration write must never add another administrator.
            if ([] === $this->users->all()) {
                ($this->create)($email, $password);
                $this->site->saveIdentity(0, $identity);
            }
        });
    }
}
