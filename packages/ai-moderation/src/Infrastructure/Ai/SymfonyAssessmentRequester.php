<?php

declare(strict_types=1);

namespace Cms89\AiModeration\Infrastructure\Ai;

use Cms89\AiModeration\Application\AssessmentResult;
use Cms89\Cms\Ai\Contracts\StructuredAi;
use Symfony\AI\Platform\FinishReason\FinishReason;
use Symfony\AI\Platform\FinishReason\FinishReasonCase;
use Symfony\AI\Platform\Message\Message;
use Symfony\AI\Platform\Message\MessageBag;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Contracts\HttpClient\HttpClientInterface;

final readonly class SymfonyAssessmentRequester
{
    public function __construct(
        #[Autowire(service: 'cms89.ai_moderation.http_client')]
        private HttpClientInterface $httpClient,
    ) {
    }

    public function request(
        string $provider,
        string $model,
        #[\SensitiveParameter] string $apiKey,
        string $instructions,
        string $body,
    ): AssessmentResult {
        $messages = new MessageBag(
            Message::forSystem($instructions),
            Message::ofUser($body),
        );
        try {
            $response = StructuredAi::invoke($this->httpClient, $provider, $model, $apiKey, $messages, AssessmentResult::class, tokens: 512, reasoningTokens: 1536, reasoningTimeout: 45);
            $result = $response->asObject(AssessmentResult::class);
            $finish = $response->getMetadata()->get('finish_reason');
            if ($finish instanceof FinishReason && !$finish->is(FinishReasonCase::STOP)) {
                throw new \RuntimeException('The provider did not complete the assessment.');
            }
        } catch (\Throwable) {
            // Provider error bodies and traces can contain credentials or private comment text.
            throw new \RuntimeException('The provider could not return a valid assessment. Check the selected model, API key and service availability.');
        }

        return $result;
    }
}
