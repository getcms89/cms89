<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Analytics\Domain\DetailReceipt;
use Doctrine\DBAL\Connection;
use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Lock\Exception\LockAcquiringException;
use Symfony\Component\Lock\Exception\LockConflictedException;
use Symfony\Component\Lock\Exception\LockReleasingException;
use Symfony\Component\Lock\LockFactory;

final readonly class VisitRecorder
{
    public const int TIMEOUT = 1800;

    public function __construct(
        private ViewCounts $views,
        private Connection $db,
        private LockFactory $locks,
        #[Autowire('%kernel.secret%')] private string $secret,
    ) {
    }

    /** @param array<string,array{string,int}> $metrics */
    public function record(string $kind, string $id, array $metrics, #[\SensitiveParameter] ?string $token, ?DetailReceipt $receipt = null): ?string
    {
        if (null === $token || !preg_match('/^[a-f0-9]{32}$/D', $token)) {
            // Storage can be blocked even when a visitor grants consent for this page.
            return null === $receipt ? $this->views->record($kind, $id, $metrics) : null;
        }
        $browser = hash_hmac('sha256', 'cms89.analytics.'.$token, $this->secret);
        // Keep simultaneous tabs in one session without creating a lock file per browser.
        // Release explicitly even if the store fails during the initial lease refresh.
        $lock = $this->locks->createLock('cms89.analytics.'.substr($browser, 0, 2), autoRelease: false);
        try {
            $acquired = $lock->acquire(true);
        } catch (LockAcquiringException|LockConflictedException) {
            // Aggregate counting needs no lock. Never retry a write that already started.
            $acquired = false;
        }
        try {
            if (!$acquired) {
                return $this->views->record($kind, $id, $metrics, receipt: $receipt);
            }

            // Keep publication checks outside the write transaction. SQLite cannot
            // upgrade an old read snapshot when another browser has just committed.
            return $this->views->record($kind, $id, $metrics, onView: function (string $day, int $timestamp) use ($browser, $kind, $id): void {
                $this->visit($browser, $day, $timestamp, $kind, $id);
            }, receipt: $receipt);
        } finally {
            try {
                $lock->release();
            } catch (LockReleasingException) {
                // Symfony logs cleanup failures. Preserve the write result and its engagement day.
            }
        }
    }

    private function visit(string $browser, string $day, int $now, string $kind, string $id): void
    {
        $cutoff = (new \DateTimeImmutable($day))->modify('-89 days')->format('Y-m-d');
        $last = $this->db->fetchAssociative(
            'SELECT session_id, day, last_seen, repeat_visit, kind, content_id FROM plugin_analytics_visits
             WHERE browser_id = ? AND is_last = 1 AND day >= ? ORDER BY last_seen DESC LIMIT 1', [$browser, $cutoff],
        );
        if ($last && $day === $last['day'] && $now - (int) $last['last_seen'] < self::TIMEOUT) {
            $session = $last['session_id'];
            $origin = $last['kind'].':'.$last['content_id'];
            $repeat = (int) $last['repeat_visit'];
            $this->db->executeStatement('UPDATE plugin_analytics_visits SET is_last = 0 WHERE session_id = ? AND is_last = 1', [$session]);
        } else {
            $session = bin2hex(random_bytes(16));
            $origin = 'entry';
            $repeat = (int) (bool) $last;
        }
        $this->db->executeStatement(
            'INSERT INTO plugin_analytics_visits (session_id, kind, content_id, origin, browser_id, day, repeat_visit, last_seen, is_last, hits)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1) '.
            ($this->db->getDatabasePlatform() instanceof AbstractMySQLPlatform
                ? 'ON DUPLICATE KEY UPDATE hits = hits + 1, last_seen = VALUES(last_seen), is_last = 1'
                : 'ON CONFLICT (session_id, kind, content_id, origin) DO UPDATE SET hits = plugin_analytics_visits.hits + 1, last_seen = excluded.last_seen, is_last = 1'),
            [$session, $kind, $id, $origin, $browser, $day, $repeat, $now],
        );
    }
}
