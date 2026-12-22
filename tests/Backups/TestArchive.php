<?php

declare(strict_types=1);

namespace App\Tests\Backups;

use PHPUnit\Framework\Assert;

final class TestArchive
{
    public static function write(string $upload, int $version = 2): void
    {
        $payload = '';
        $zip = new \ZipArchive();
        Assert::assertTrue($zip->open($upload, \ZipArchive::CREATE | \ZipArchive::OVERWRITE));
        $zip->addFromString('tables/content_pages.ndjson', $payload);
        $zip->addFromString('manifest.json', json_encode([
            'format' => 'cms89-content', 'version' => $version, 'schema' => 'test',
            'createdAt' => '2026-11-28T11:00:00+00:00', 'files' => ['tables/content_pages.ndjson' => hash('sha256', $payload)],
        ], JSON_THROW_ON_ERROR));
        Assert::assertTrue($zip->close());
    }
}
