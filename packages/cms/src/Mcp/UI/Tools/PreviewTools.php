<?php

declare(strict_types=1);

namespace Cms89\Cms\Mcp\UI\Tools;

use Cms89\Cms\Mcp\Application\Drafts;
use Cms89\Cms\Mcp\UI\ToolCalls;
use Cms89\Cms\Publishing\Contracts\PublicationOperations;
use Mcp\Capability\Attribute\McpTool;
use Mcp\Capability\Attribute\Schema;
use Mcp\Schema\ToolAnnotations;

final readonly class PreviewTools
{
    public function __construct(
        private ToolCalls $runner,
        private Drafts $drafts,
        private PublicationOperations $workflow,
    ) {
    }

    #[McpTool(name: 'share_draft_preview', description: 'Create an expiring public preview of a saved draft. Anyone with the returned link can read that snapshot and its media. Requires preview scope and expectedVersion. Replaces and revokes any previous preview for this content.', annotations: new ToolAnnotations(readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false))]
    public function share(
        #[Schema(enum: ['page', 'post'])] string $type,
        #[Schema(pattern: '^[a-f0-9]{32}$')] string $id,
        #[Schema(minimum: 1, description: 'The version returned by get_content or the last update.')] int $expectedVersion,
        #[Schema(minimum: 1, maximum: 30)] int $days = 7,
        #[Schema(pattern: '^[a-f0-9]{32}$', description: 'To replace a link, pass previewId from get_content.')] ?string $previewId = null,
        #[Schema(maxLength: 80, description: ContentTools::REQUEST_ID)] ?string $requestId = null,
    ): array {
        $input = compact('type', 'id', 'expectedVersion', 'days');
        if (null !== $previewId) {
            $input['previewId'] = $previewId;
        }

        return $this->runner->write('preview', 'share_draft_preview', $requestId, $input, function () use ($type, $id, $expectedVersion, $days, $previewId): array {
            $this->drafts->get($type, $id);
            $state = $this->workflow->shareIfCurrent($type, $id, $expectedVersion, $days, $previewId);

            return ['type' => $type, 'id' => $id, 'version' => $expectedVersion, 'preview' => $state['preview']];
        });
    }

    #[McpTool(name: 'revoke_draft_preview', description: 'Revoke the active shared preview for this page or post. Requires preview scope. The saved draft is preserved.', annotations: new ToolAnnotations(readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false))]
    public function revoke(
        #[Schema(enum: ['page', 'post'])] string $type,
        #[Schema(pattern: '^[a-f0-9]{32}$')] string $id,
        #[Schema(pattern: '^[a-f0-9]{32}$', description: 'The current previewId from get_content.')] string $previewId,
        #[Schema(maxLength: 80, description: ContentTools::REQUEST_ID)] ?string $requestId = null,
    ): array {
        return $this->runner->write('preview', 'revoke_draft_preview', $requestId, compact('type', 'id', 'previewId'), function () use ($type, $id, $previewId): array {
            $this->drafts->get($type, $id);
            $this->workflow->revokeIfCurrent($type, $id, $previewId);

            return ['type' => $type, 'id' => $id, 'revoked' => true];
        });
    }
}
