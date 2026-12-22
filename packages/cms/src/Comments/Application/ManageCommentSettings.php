<?php

declare(strict_types=1);

namespace Cms89\Cms\Comments\Application;

use Cms89\Cms\Comments\Domain\CommentSettings;
use Cms89\Cms\Comments\Domain\CommentSettingsRepository;

final readonly class ManageCommentSettings
{
    public function __construct(private CommentSettingsRepository $settings)
    {
    }

    public function get(): CommentSettingsView
    {
        $settings = $this->settings->get();

        $version = $settings?->getVersion() ?? 0;
        $settings ??= new CommentSettings();

        return new CommentSettingsView($settings->requiresApproval(), $version, ...$settings->protection());
    }

    /** @param array<string, mixed> $protection */
    public function configure(bool $requireApproval, int $version, array $protection = []): void
    {
        $settings = $this->settings->get();
        if (($settings?->getVersion() ?? 0) !== $version) {
            throw new CommentConflict();
        }
        $current = null !== $settings ? [$settings->requiresApproval(), $settings->protection()] : null;
        $settings ??= new CommentSettings();
        $settings->configure($requireApproval, $protection);
        if ($current === [$settings->requiresApproval(), $settings->protection()]) {
            return;
        }
        $this->settings->save($settings);
    }
}
