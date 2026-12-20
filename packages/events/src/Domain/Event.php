<?php

declare(strict_types=1);

namespace Cms89\Events\Domain;

use Cms89\Cms\Shared\Error\UserFacingError;

class Event
{
    private string $id;

    private ?string $organizerReference;

    private string $organizerName;

    private string $title;

    private string $description;

    private string $location;

    private \DateTimeImmutable $startsAt;

    private ?\DateTimeImmutable $endsAt;

    private bool $timeUnconfirmed = false;

    private ?string $url;

    private ?string $coverAssetId = null;

    private ?string $coverAlt = null;

    private EventStatus $status;

    private int $version = 1;

    private \DateTimeImmutable $updatedAt;

    public function __construct(
        EventDetails $details,
        ?string $organizerReference,
        string $organizerName,
        EventStatus $status,
    ) {
        $this->id = bin2hex(random_bytes(16));
        $this->organizerReference = $organizerReference;
        $this->organizerName = $organizerName;
        $this->edit($details, $status);
    }

    public function edit(EventDetails $details, EventStatus $status): void
    {
        $utc = new \DateTimeZone('UTC');
        $this->title = $details->title;
        $this->description = $details->description;
        $this->location = $details->location;
        $this->startsAt = ($details->startsAt ?? throw new UserFacingError('Choose an event start date.'))->setTimezone($utc);
        $this->timeUnconfirmed = $details->timeUnconfirmed;
        $this->endsAt = $this->timeUnconfirmed ? null : $details->endsAt?->setTimezone($utc);
        $this->url = $details->url;
        $this->setStatus($status);
    }

    /** An event without a confirmed time represents a calendar day, not an instant. */
    public function changeCalendarTimezone(\DateTimeZone $from, \DateTimeZone $to): void
    {
        if (!$this->timeUnconfirmed) {
            return;
        }

        $utc = new \DateTimeZone('UTC');
        $start = new \DateTimeImmutable($this->startsAt->format('Y-m-d H:i:s'), $utc);
        $day = $start->setTimezone($from)->format('Y-m-d');
        $this->startsAt = (new \DateTimeImmutable($day, $to))->setTimezone($utc);
        $this->updatedAt = new \DateTimeImmutable('now', $utc);
    }

    public function setStatus(EventStatus $status): void
    {
        $this->status = $status;
        $this->updatedAt = new \DateTimeImmutable('now', new \DateTimeZone('UTC'));
    }

    public function cover(): ?EventCover
    {
        return null === $this->coverAssetId ? null : new EventCover($this->coverAssetId, $this->coverAlt ?? '');
    }

    public function setCover(?EventCover $cover): void
    {
        $this->coverAssetId = $cover?->assetId;
        $this->coverAlt = $cover?->alt;
    }

    public function id(): string
    {
        return $this->id;
    }

    public function organizerReference(): ?string
    {
        return $this->organizerReference;
    }

    public function organizerName(): string
    {
        return $this->organizerName;
    }

    public function status(): EventStatus
    {
        return $this->status;
    }

    public function updatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function version(): int
    {
        return $this->version;
    }

    public function details(): EventDetails
    {
        $utc = new \DateTimeZone('UTC');

        return new EventDetails($this->title, $this->description, $this->location,
            new \DateTimeImmutable($this->startsAt->format('Y-m-d H:i:s'), $utc),
            null === $this->endsAt ? null : new \DateTimeImmutable($this->endsAt->format('Y-m-d H:i:s'), $utc),
            $this->url, $this->timeUnconfirmed);
    }
}
