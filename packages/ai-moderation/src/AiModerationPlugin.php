<?php

declare(strict_types=1);

namespace Cms89\AiModeration;

use Cms89\Cms\Ai\Contracts\AiUsageDefinition;
use Cms89\Cms\Ai\Contracts\AiUsageProvider;
use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PluginProvider;
use Cms89\Cms\Shared\Error\UserFacingError;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('cms89.plugin')]
#[AutoconfigureTag('app.plugin_ai_usage')]
final class AiModerationPlugin implements PluginProvider, AiUsageProvider
{
    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'ai-moderation', name: 'AI comment moderation', package: 'cms89/ai-moderation', apiVersion: 1,
            description: 'Review comments with OpenAI, Anthropic or Mistral and flag concerns for administrators.',
            settingsRoute: 'admin_ai_moderation',
        );
    }

    public function aiUsage(): AiUsageDefinition
    {
        return new AiUsageDefinition('ai-moderation', 'Automatic comment moderation');
    }

    public function normalizeSettings(array $settings): array
    {
        $defaults = [
            'rules' => 'Flag spam, harassment, hate speech and threats. Respect constructive disagreement and relevant criticism.',
            'action' => 'flag', 'processing' => 'request',
        ];
        // Checking comments during the request needs no worker. Settings saved before this choice
        // existed got 'background' from migration Version20261207120000.
        if (array_diff(array_keys($settings), array_keys($defaults))) {
            throw new UserFacingError('Choose valid AI moderation settings.');
        }
        $values = array_replace($defaults, $settings);
        if (!is_string($values['action']) || !in_array($values['action'], ['flag', 'hold'], true)
            || !is_string($values['processing']) || !in_array($values['processing'], ['background', 'request'], true)
            || !is_string($values['rules']) || '' === trim($values['rules']) || mb_strlen($values['rules']) > 3000
            || preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/u', $values['rules'])) {
            throw new UserFacingError('Choose moderation rules, a processing mode and an action.');
        }
        $values['rules'] = trim($values['rules']);

        return $values;
    }
}
