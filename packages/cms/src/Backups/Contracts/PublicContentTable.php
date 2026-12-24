<?php

declare(strict_types=1);

namespace Cms89\Cms\Backups\Contracts;

use Symfony\Component\DependencyInjection\Attribute\Exclude;

/** A plugin's explicit public projection. Only installed code supplies SQL or column names. */
#[Exclude]
final readonly class PublicContentTable
{
    /**
     * @param array<string, mixed>  $defaults   local values never taken from an archive
     * @param array<string, string> $references foreign key field => required archive table
     */
    public function __construct(
        public string $key,
        public string $fields,
        public string $where = '1=1',
        public array $defaults = [],
        public array $references = [],
        public ?string $ownedBy = null,
        public ?\Closure $checkConflicts = null,
    ) {
    }
}
