<?php

declare(strict_types=1);

namespace Cms89\Events\Application;

use Cms89\Events\Domain\Event;
use Cms89\Events\Domain\Events;

final readonly class Calendar
{
    public function __construct(
        private Events $events,
        private CalendarSettings $settings,
        private DirectoryOrganizers $organizers,
    ) {
    }

    /** @return array<string, mixed> Template variables for the calendar. */
    public function present(
        MonthQuery $query,
        string $url,
        bool $preview = false,
        bool $showGrid = true,
        ?string $pageSlug = null,
    ): array {
        $timezone = new \DateTimeZone($this->settings->timezone());
        $now = new \DateTimeImmutable('now', $timezone);
        $today = $now->setTime(0, 0);
        $validMonth = null !== $query->eventsMonth && preg_match(MonthQuery::FORMAT, $query->eventsMonth);
        $period = in_array($query->eventsPeriod, MonthQuery::PERIODS, true) ? $query->eventsPeriod : ($validMonth ? 'month' : 'upcoming');
        $month = $validMonth && 'month' === $period
            ? new \DateTimeImmutable($query->eventsMonth.'-01', $timezone)
            : $today->modify('first day of this month')->setTime(0, 0);
        $monthEnd = $month->modify('first day of next month')->setTime(0, 0);
        $saturday = $today->modify(sprintf('%+d days', 6 - (int) $today->format('N')))->setTime(0, 0);
        [$start, $end] = match ($period) {
            'today' => [$today, $today->modify('+1 day')->setTime(0, 0)],
            'weekend' => [$saturday, $saturday->modify('+2 days')->setTime(0, 0)],
            'month' => [$month, $monthEnd],
            default => [$now, $now->modify('+90 days')],
        };

        $search = trim(mb_substr($query->eventsSearch, 0, 100));
        $words = preg_split('/\s+/u', $search, flags: \PREG_SPLIT_NO_EMPTY) ?: [];
        $matches = static function (Event $event) use ($words): bool {
            if ([] === $words) {
                return true;
            }
            $details = $event->details();
            $text = implode(' ', [$details->title, $details->description, $details->location, $event->organizerName()]);

            return array_all($words, static fn (string $word): bool => false !== mb_stripos($text, $word));
        };
        $events = array_values(array_filter($this->events->forMonth($start, $end), $matches));
        $calendarEvents = $showGrid && 'month' !== $period ? array_values(array_filter($this->events->forMonth($month, $monthEnd), $matches)) : $events;
        $days = $showGrid ? $this->days($calendarEvents, $month, $monthEnd) : [];

        $links = [];
        foreach (MonthQuery::PERIODS as $item) {
            $parameters = 'upcoming' === $item ? [] : ['eventsPeriod' => $item];
            if ('month' === $item) {
                $parameters['eventsMonth'] = $month->format('Y-m');
            }
            $links[$item] = $this->link($url, $parameters, $search);
        }

        return [
            'events' => $events, 'days' => $days, 'month' => $month, 'period' => $period,
            'periodLinks' => $links, 'clearSearch' => $this->link($url, 'month' === $period ? ['eventsMonth' => $month->format('Y-m')] : ('upcoming' === $period ? [] : ['eventsPeriod' => $period]), ''),
            'action' => $url, 'search' => $search,
            'dayCount' => (int) $month->format('t'), 'leadingDays' => (int) $month->format('N') - 1,
            'previous' => $this->monthLink($url, $month->modify('first day of previous month'), $search),
            'next' => $this->monthLink($url, $monthEnd, $search),
            'today' => $now->format('Y-m-j'),
            'timezone' => $timezone->getName(), 'language' => $this->settings->language(),
            'preview' => $preview, 'showGrid' => $showGrid, 'pageSlug' => $pageSlug,
            'canSubmit' => !$preview && $this->organizers->hasOwned(),
        ];
    }

    /** @param list<Event> $events
     * @return array<int, list<Event>>
     */
    private function days(array $events, \DateTimeImmutable $start, \DateTimeImmutable $end): array
    {
        $days = [];
        foreach ($events as $event) {
            $details = $event->details();
            $firstDay = max($start, $details->startsAt->setTimezone($start->getTimezone())->setTime(0, 0));
            $lastMoment = null === $details->endsAt ? $details->startsAt : $details->endsAt->modify('-1 second');
            $lastDay = min($end->modify('-1 day'), $lastMoment->setTimezone($start->getTimezone())->setTime(0, 0));
            for ($day = $firstDay; $day <= $lastDay; $day = $day->modify('+1 day')->setTime(0, 0)) {
                $days[(int) $day->format('j')][] = $event;
            }
        }

        return $days;
    }

    private function monthLink(string $url, \DateTimeImmutable $day, string $search): ?string
    {
        $month = $day->format('Y-m');

        return preg_match(MonthQuery::FORMAT, $month) ? $this->link($url, ['eventsMonth' => $month], $search) : null;
    }

    /** @param array<string, string> $parameters */
    private function link(string $url, array $parameters, string $search): string
    {
        if ('' !== $search) {
            $parameters['eventsSearch'] = $search;
        }

        return $url.([] === $parameters ? '' : (str_contains($url, '?') ? '&' : '?').http_build_query($parameters)).'#events-calendar';
    }
}
