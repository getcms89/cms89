<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\Application;

use Cms89\Cms\Mcp\Domain\Action;
use Cms89\Cms\Mcp\Domain\McpStore;
use Cms89\Cms\Media\Contracts\GalleryImageLock;
use Cms89\Cms\Media\Contracts\UploadTransaction;
use Cms89\Cms\Publishing\Contracts\PublicationOperations;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\Clock\ClockInterface;
use Symfony\Component\Lock\LockFactory;

final readonly class ToolRunner
{
    public function __construct(
        private ToolAccess $access,
        private McpStore $store,
        private ClockInterface $clock,
        private LockFactory $locks,
        private PublicationOperations $publishing,
        private UploadTransaction $uploads,
        private GalleryImageLock $galleries,
    ) {
    }

    public function read(callable $read): array
    {
        return $read($this->access->require('read')->scopes);
    }

    public function write(string $scope, string $tool, string $requestId, array $input, callable $write): array
    {
        $connection = $this->access->require($scope);
        if (!preg_match('/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,79}$/D', $requestId)) {
            throw new UserFacingError('Use a unique requestId of up to eighty letters, digits, dots, colons, underscores or dashes. Reuse it only to retry the same call.');
        }
        $hash = hash('sha256', json_encode([$tool, $this->canonical($input)], JSON_THROW_ON_ERROR));
        $lock = $this->locks->createLock('mcp.'.$connection->id.'.'.$requestId, 300);
        if (!$lock->acquire()) {
            throw new UserFacingError('This request is already running. Retry with the same requestId.');
        }
        try {
            if ($receipt = $this->store->action($connection->id, $requestId)) {
                if (!hash_equals($receipt->inputHash, $hash)) {
                    throw new UserFacingError('This requestId was already used with different arguments.');
                }

                return $receipt->result;
            }
            $commit = function () use ($connection, $tool, $requestId, $hash, $write): array {
                $result = $write();
                $this->store->record(new Action($connection, $requestId, $hash, $tool, $result, $this->clock->now()));

                return $result;
            };

            // Scheduling uses the latest saved version. Protect both the edit and its receipt.
            if ('update_draft' === $tool) {
                return $this->publishing->whileUnscheduled($input['type'], $input['id'], $commit);
            }

            if (in_array($tool, ['share_draft_preview', 'revoke_draft_preview'], true)) {
                return $this->publishing->withContentLock($input['type'], $input['id'], $commit);
            }
            if ('create_gallery' === $tool) {
                return $this->galleries->withImages(fn () => $this->store->transaction($commit));
            }
            if ('upload_image' === $tool) {
                return $this->uploads->run(fn () => $this->store->transaction($commit));
            }

            return $this->store->transaction($commit);
        } finally {
            $lock->release();
        }
    }

    private function canonical(array $value): array
    {
        if (!array_is_list($value)) {
            ksort($value);
        }
        foreach ($value as $key => $item) {
            if (is_array($item)) {
                $value[$key] = $this->canonical($item);
            }
        }

        return $value;
    }
}
