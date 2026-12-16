<?php

declare(strict_types=1);

namespace Cms89\Cms\Blog\Contracts;

interface PublicationCalendar
{
    /** @return array<string,\DateTimeImmutable> Publication times of up to 20 preceding live posts keyed by ID. */
    public function preceding(\DateTimeImmutable $publication): array;
}
