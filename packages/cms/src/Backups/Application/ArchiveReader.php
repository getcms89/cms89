<?php

declare(strict_types=1);

namespace Cms89\Cms\Backups\Application;

use Cms89\Cms\Shared\Error\UserFacingError;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;
use Symfony\Component\Filesystem\Exception\IOException;
use Symfony\Component\Filesystem\Filesystem;

final readonly class ArchiveReader
{
    public const MAX_ZIP_BYTES = 268435456;
    public const MAX_EXPANDED_BYTES = 1073741824;
    private const MAX_LOCAL_BYTES = 64 * self::MAX_EXPANDED_BYTES;
    private const MAX_JSON_BYTES = 52428800;

    public function __construct(
        private Filesystem $files,
        private LoggerInterface $logger = new NullLogger(),
        private int $maxLocalBytes = self::MAX_LOCAL_BYTES,
    ) {
    }

    /** Calls the reader only after every file and checksum has been validated. */
    public function read(string $path, callable $reader, bool $uploaded = true): mixed
    {
        if (!is_file($path) || is_link($path)) {
            throw new UserFacingError('Choose a regular CMS89 ZIP file.');
        }
        if ($uploaded && filesize($path) > self::MAX_ZIP_BYTES) {
            throw new UserFacingError('Choose a CMS89 ZIP archive below 256 MB.');
        }
        $zip = new \ZipArchive();
        if (true !== $zip->open($path, \ZipArchive::CHECKCONS | \ZipArchive::RDONLY)) {
            throw new UserFacingError('This is not a readable ZIP archive.');
        }
        $staging = sys_get_temp_dir().'/cms89-restore-'.bin2hex(random_bytes(16));
        $paths = [];
        $total = 0;
        $tableBytes = 0;
        $names = [];
        try {
            $this->files->mkdir($staging, 0o700);
            if ($zip->numFiles < 2 || $uploaded && $zip->numFiles > 20000) {
                throw new UserFacingError('The archive has an unsupported number of files.');
            }
            for ($i = 0; $i < $zip->numFiles; ++$i) {
                $stat = $zip->statIndex($i);
                if (false === $stat) {
                    throw new UserFacingError('The archive index is invalid.');
                }
                $name = $stat['name'];
                if (strlen($name) > 240 || !preg_match('~^[a-zA-Z0-9_-]+(?:/[a-zA-Z0-9_.-]+)*(?:\.[a-zA-Z0-9]+)?$~D', $name) || str_contains($name, '..') || str_contains($name, '//') || isset($names[strtolower($name)])) {
                    throw new UserFacingError('The archive contains an unsafe or duplicate path.');
                }
                $names[strtolower($name)] = true;
                $zip->getExternalAttributesIndex($i, $system, $attributes);
                $type = ($attributes >> 16) & 0o170000;
                if (!in_array($type, [0, 0o100000], true) || \ZipArchive::EM_NONE !== $stat['encryption_method']) {
                    throw new UserFacingError('Archive entries must be regular, unencrypted files.');
                }
                $size = $stat['size'];
                $isTable = str_starts_with($name, 'tables/');
                $total += $size;
                if ($isTable || 'content.json' === $name) {
                    $tableBytes += $size;
                }
                if (!$uploaded && $total > $this->maxLocalBytes) {
                    throw new UserFacingError('The local archive exceeds its expanded size limit.');
                }
                if ($uploaded && ($total > self::MAX_EXPANDED_BYTES || $tableBytes > self::MAX_JSON_BYTES || $size > 65536 && $size > max(1, $stat['comp_size']) * 250)) {
                    throw new UserFacingError('The archive exceeds its expanded size or compression limits.');
                }
                $limit = in_array($name, ['content.json', 'manifest.json'], true) ? self::MAX_JSON_BYTES : 10000000;
                if (!$isTable && $size > $limit) {
                    throw new UserFacingError('An archive file exceeds its size limit.');
                }
                $stream = $zip->getStreamIndex($i);
                if (false === $stream) {
                    throw new UserFacingError('An archive file could not be read.');
                }
                $paths[$name] = $staging.'/'.$name;
                try {
                    $this->files->mkdir(dirname($paths[$name]), 0o700);
                    $destination = fopen($paths[$name], 'xb');
                    if (false === $destination) {
                        throw new \RuntimeException('An archive entry could not be staged.');
                    }
                    try {
                        if (stream_copy_to_stream($stream, $destination, $size) !== $size || false !== fgetc($stream)) {
                            throw new UserFacingError('An archive file is incomplete.');
                        }
                    } finally {
                        fclose($destination);
                    }
                } finally {
                    fclose($stream);
                }
            }
            if (!isset($paths['manifest.json'])) {
                throw new UserFacingError('This ZIP is not a CMS89 content archive.');
            }
            try {
                $manifest = json_decode(file_get_contents($paths['manifest.json']), true, 64, JSON_THROW_ON_ERROR);
            } catch (\JsonException $error) {
                throw new UserFacingError('The archive contains invalid JSON.', previous: $error);
            }
            if (!is_array($manifest) || ($manifest['format'] ?? null) !== 'cms89-content' || !in_array($manifest['version'] ?? null, [1, 2], true) || !is_array($manifest['files'] ?? null)) {
                throw new UserFacingError('This archive format is not supported.');
            }
            if (!is_string($manifest['createdAt'] ?? null) || !preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/D', $manifest['createdAt'])) {
                throw new UserFacingError('The archive creation date is invalid.');
            }
            unset($paths['manifest.json']);
            $actual = array_keys($paths);
            sort($actual);
            $expected = array_keys($manifest['files']);
            sort($expected);
            if ($actual !== $expected) {
                throw new UserFacingError('The archive inventory is incomplete.');
            }
            foreach ($paths as $name => $file) {
                if (!is_string($manifest['files'][$name]) || !hash_equals($manifest['files'][$name], hash_file('sha256', $file))) {
                    throw new UserFacingError('An archive checksum does not match. The file may be damaged.');
                }
            }
            if (1 === $manifest['version']) {
                if (!isset($paths['content.json'])) {
                    throw new UserFacingError('The archive content is missing.');
                }
                try {
                    $data = json_decode(file_get_contents($paths['content.json']), true, 128, JSON_THROW_ON_ERROR);
                } catch (\JsonException $error) {
                    throw new UserFacingError('The archive contains invalid JSON.', previous: $error);
                }
                if (!is_array($data)) {
                    throw new UserFacingError('Invalid archive content.');
                }
                unset($paths['content.json']);
            } else {
                $data = [];
                foreach ($paths as $name => $file) {
                    if (preg_match('~^tables/([a-z][a-z0-9_]*)\.ndjson$~D', $name, $matches)) {
                        $data[$matches[1]] = new ArchiveTable($file);
                        unset($paths[$name]);
                    }
                }
            }

            return $reader($manifest, $data, $paths);
        } finally {
            $zip->close();
            try {
                $this->files->remove($staging);
            } catch (IOException $error) {
                $this->logger->warning('Could not remove unpacked backup files.', ['exception' => $error]);
            }
        }
    }
}
