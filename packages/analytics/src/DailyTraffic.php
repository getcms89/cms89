<?php

declare(strict_types=1);

namespace Cms89\Analytics;

/**
 * @phpstan-type Day array{day:string, count:?int, prior:string, previous:?int}
 * @phpstan-type Series array{rows:list<Day>, peak:?int, previousPeak:?int, first:string, partial:bool}
 */
final class DailyTraffic
{
    /**
     * @param array<string,mixed> $report
     *
     * @return array<string, Series>
     */
    public function series(array $report): array
    {
        if (null === $report['first'] || (0 === max($report['daily']) && 0 === max($report['prior']))) {
            return [];
        }

        $visits = $report['visits'];
        $values = ['views' => $report['daily'] + $report['prior']];
        foreach ($visits['daily'] ?? [] as $day => $counts) {
            $values['visitors'][$day] = $counts['visitors'];
            $values['sessions'][$day] = $counts['sessions'];
        }

        $series = [];
        $earlier = array_keys($report['prior']);
        foreach ($values as $key => $counts) {
            $coverage = 'views' === $key ? $report : $visits;
            $rows = [];
            $length = 0;
            $peak = $previousPeak = null;
            // Pair dates before trimming history. Missing measurements must stay
            // distinct from measured zeroes, including on days with only prior data.
            foreach (array_keys($report['daily']) as $index => $day) {
                $prior = $earlier[$index];
                $count = $day >= $coverage['first'] ? ($counts[$day] ?? null) : null;
                $previous = $prior >= $coverage['first'] ? ($counts[$prior] ?? null) : null;
                if (null === $count && null === $previous && !$rows) {
                    continue;
                }
                $rows[] = compact('day', 'count', 'prior', 'previous');
                if (null !== $count || null !== $previous) {
                    // Preserve internal gaps so the axis still spans calendar days.
                    $length = \count($rows);
                }
                if (null !== $count) {
                    $peak = max($peak ?? 0, $count);
                }
                if (null !== $previous) {
                    $previousPeak = max($previousPeak ?? 0, $previous);
                }
            }
            if ($rows) {
                $series[$key] = [
                    'rows' => \array_slice($rows, 0, $length), 'peak' => $peak, 'previousPeak' => $previousPeak,
                    'first' => $coverage['first'], 'partial' => $coverage['partial'],
                ];
            }
        }

        return $series;
    }
}
