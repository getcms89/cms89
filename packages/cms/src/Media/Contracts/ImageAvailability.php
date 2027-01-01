<?php

declare(strict_types=1);

namespace Cms89\Cms\Media\Contracts;

interface ImageAvailability
{
    /**
     * @param list<string> $ids
     *
     * @return array<string, bool> image availability by ID, including archived and legacy images
     */
    public function availableImages(array $ids): array;
}
