<?php

declare(strict_types=1);

namespace Cms89\Cms\Ai\Contracts;

use Symfony\AI\Platform\Bridge\Anthropic\Factory as Anthropic;
use Symfony\AI\Platform\Bridge\Mistral\Factory as Mistral;
use Symfony\AI\Platform\Bridge\OpenAi\Factory as OpenAi;
use Symfony\AI\Platform\Message\MessageBag;
use Symfony\AI\Platform\PlatformOptions;
use Symfony\AI\Platform\Result\DeferredResult;
use Symfony\AI\Platform\StructuredOutput\PlatformSubscriber;
use Symfony\Component\EventDispatcher\EventDispatcher;
use Symfony\Contracts\HttpClient\HttpClientInterface;

final class StructuredAi
{
    /** @param class-string $format */
    public static function invoke(
        HttpClientInterface $httpClient,
        string $provider,
        string $model,
        #[\SensitiveParameter] string $key,
        #[\SensitiveParameter] MessageBag $messages,
        string $format,
        int $tokens = 2048,
        int $reasoningTokens = 4096,
        int $reasoningTimeout = 60,
    ): DeferredResult {
        $options = ['response_format' => $format, PlatformOptions::MAX_OUTPUT_TOKENS => $tokens];
        if ('openai' === $provider) {
            $options['store'] = false;
        }
        // Large 4 uses part of the output budget for reasoning before returning JSON.
        if ('mistral' === $provider && in_array($model, ['mistral-large-latest', 'mistral-large-4'], true)) {
            $options['reasoning_effort'] = 'low';
            $options[PlatformOptions::MAX_OUTPUT_TOKENS] = $reasoningTokens;
            $httpClient = $httpClient->withOptions(['timeout' => $reasoningTimeout, 'max_duration' => $reasoningTimeout]);
        }
        $events = new EventDispatcher();
        $events->addSubscriber(new PlatformSubscriber());
        $platform = match ($provider) {
            'openai' => OpenAi::createPlatform($key, $httpClient, eventDispatcher: $events),
            'anthropic' => Anthropic::createPlatform($key, $httpClient, eventDispatcher: $events, cacheRetention: 'none'),
            'mistral' => Mistral::createPlatform($key, $httpClient, eventDispatcher: $events),
            default => throw new \InvalidArgumentException('Unsupported AI provider.'),
        };

        return $platform->invoke($model, $messages, $options);
    }
}
