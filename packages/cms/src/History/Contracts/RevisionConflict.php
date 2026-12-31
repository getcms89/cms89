<?php

declare(strict_types=1);

namespace Cms89\Cms\History\Contracts;

final class RevisionConflict extends \RuntimeException
{
    public const string PREVIEW_CHANGED = 'The available sidebar or post assignments changed. Review the updated preview before restoring.';

    public function __construct(string $message = 'The draft changed since you opened its history. Reload before restoring a revision.')
    {
        parent::__construct($message);
    }
}
