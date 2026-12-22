<?php

declare(strict_types=1);

namespace Cms89\Cms\Comments\Application;

final readonly class CommentSettingsView
{
    public function __construct(
        public bool $requireApproval,
        public int $version,
        public int $cooldownSeconds,
        public int $minuteLimit,
        public int $hourlyLimit,
        public int $ipMinuteLimit,
        public int $ipHourlyLimit,
        public int $duplicateWindowSeconds,
    ) {
    }

    /** @return array<string, int> */
    public function protection(): array
    {
        return [
            'cooldownSeconds' => $this->cooldownSeconds,
            'minuteLimit' => $this->minuteLimit,
            'hourlyLimit' => $this->hourlyLimit,
            'ipMinuteLimit' => $this->ipMinuteLimit,
            'ipHourlyLimit' => $this->ipHourlyLimit,
            'duplicateWindowSeconds' => $this->duplicateWindowSeconds,
        ];
    }
}
