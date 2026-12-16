<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use Cms89\Analytics\SymfonyInsightProvider;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

final class AnalyticsProviderTest extends KernelTestCase
{
    public function testStructuredEvidenceAndSafeFailure(): void
    {
        $replies = [];
        foreach (['Consider a follow-up.', 'Traffic rose 500%.'] as $suggestion) {
            $text = json_encode(['insights' => [['evidence' => 0, 'suggestion' => $suggestion]]], JSON_THROW_ON_ERROR);
            $replies[] = new MockResponse(json_encode([
                'id' => 'completion_test', 'model' => 'mistral-small-latest',
                'choices' => [['index' => 0, 'message' => ['role' => 'assistant', 'content' => $text], 'finish_reason' => 'stop']],
                'usage' => ['prompt_tokens' => 10, 'completion_tokens' => 20, 'total_tokens' => 30],
            ], JSON_THROW_ON_ERROR), ['response_headers' => ['content-type: application/json']]);
        }
        $provider = new SymfonyInsightProvider(new MockHttpClient($replies));
        $result = $provider->suggest('mistral', 'mistral-small-latest', 'local-test-key', 'local report');
        self::assertSame(0, $result->insights[0]->evidence);
        self::assertSame('Consider a follow-up.', $result->insights[0]->suggestion);
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage('Insights are unavailable.');
        $provider->suggest('mistral', 'mistral-small-latest', 'local-test-key', 'local report');
    }
}
