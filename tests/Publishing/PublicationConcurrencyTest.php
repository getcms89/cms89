<?php

declare(strict_types=1);

namespace App\Tests\Publishing;

use Cms89\Cms\Publishing\Application\ManagePublications;
use Cms89\Cms\Publishing\Application\PreviewUrls;
use Cms89\Cms\Publishing\Application\PublicationSources;
use Cms89\Cms\Publishing\Contracts\PublicationDraft;
use Cms89\Cms\Publishing\Contracts\PublicationSource;
use Cms89\Cms\Publishing\Domain\PublicationRepository;
use Cms89\Cms\Shared\Error\UserFacingError;
use PHPUnit\Framework\Attributes\DataProvider;
use Psr\Log\NullLogger;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Clock\MockClock;
use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\InMemoryStore;

final class PublicationConcurrencyTest extends KernelTestCase
{
    public static function actions(): iterable
    {
        yield 'schedule publication' => [false];
        yield 'share preview' => [true];
    }

    #[DataProvider('actions')]
    public function testPublicationChangeBeforeTransactionRejectsStaleDraft(bool $share): void
    {
        $id = str_repeat('a', 32);
        $version = 1;
        $source = $this->createStub(PublicationSource::class);
        $source->method('type')->willReturn('page');
        $source->method('draft')->willReturnCallback(static function () use ($id, &$version): PublicationDraft {
            return new PublicationDraft($id, 'Example', $version, 1 === $version ? 'draft' : 'published', []);
        });
        $records = $this->createMock(PublicationRepository::class);
        $records->expects(self::never())->method('saveSchedule');
        $records->expects(self::never())->method('savePreview');
        $clock = new MockClock('2030-01-01 12:00:00 UTC');
        $workflow = new ManagePublications(new PublicationSources([$source]), $records, $clock, new LockFactory(new InMemoryStore()), new NullLogger(), $this->createStub(PreviewUrls::class));
        $records->method('transaction')->willReturnCallback(static function (callable $action) use ($id, &$version, $workflow): mixed {
            // A manual publication completes before the scheduling or sharing transaction starts.
            $version = 2;
            $workflow->changed('page', $id);

            return $action();
        });

        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('The saved draft changed.');
        if ($share) {
            $workflow->shareIfCurrent('page', $id, 1, 7, null);
        } else {
            $workflow->schedule('page', $id, 1, $clock->now()->modify('+1 hour'));
        }
    }
}
