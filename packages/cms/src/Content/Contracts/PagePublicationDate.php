<?php

declare(strict_types=1);

namespace Cms89\Cms\Content\Contracts;

interface PagePublicationDate
{
    /** The publication time of a live page without loading its document. */
    public function publishedAt(string $id): ?\DateTimeImmutable;
}
