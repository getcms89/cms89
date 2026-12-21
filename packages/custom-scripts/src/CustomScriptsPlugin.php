<?php

declare(strict_types=1);

namespace Cms89\CustomScripts;

use Cms89\Cms\Plugins\Contracts\PluginDefinition;
use Cms89\Cms\Plugins\Contracts\PublicScript;
use Cms89\Cms\Plugins\Contracts\PublicScriptProvider;
use Cms89\CustomScripts\Application\ScriptRevisions;
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

#[AutoconfigureTag('cms89.plugin')]
final readonly class CustomScriptsPlugin implements PublicScriptProvider
{
    public const int LIMIT = 20;
    public const int HISTORY = 5;

    public function __construct(
        #[Autowire('%env(default::CMS89_SCRIPT_ADMINS)%')] private ?string $admins,
        private ScriptRevisions $revisions,
    ) {
    }

    public function canEdit(string $userId): bool
    {
        return '' !== $userId && in_array(strtolower($userId), array_map('trim', explode(',', strtolower($this->admins ?? ''))), true);
    }

    public function definition(): PluginDefinition
    {
        return new PluginDefinition(
            id: 'custom-scripts', name: 'Custom Scripts', package: 'cms89/custom-scripts',
            description: 'Run trusted JavaScript on public pages. Editing requires an administrator listed in CMS89_SCRIPT_ADMINS.',
            apiVersion: 1, settingsRoute: 'admin_custom_scripts',
        );
    }

    /** @param array<string,mixed> $settings
     * @return array{items:array<string,array<string,mixed>>}
     */
    public function normalizeSettings(array $settings): array
    {
        $items = [];
        foreach ($settings['items'] ?? [] as $id => $item) {
            if (is_string($id) && preg_match('/^[a-f0-9]{32}$/D', $id) && is_array($item)
                && isset($item['name'],$item['revision'],$item['category'],$item['position'],$item['author'])
                && in_array($item['category'], PublicScript::CATEGORIES, true)
                && in_array($item['position'], PublicScript::POSITIONS, true)) {
                $items[$id] = $item;
            }
        }

        return ['items' => $items];
    }

    public function scripts(array $settings): iterable
    {
        $enabled = array_filter($settings['items'], fn (array $item) => $item['enabled'] && $this->canEdit($item['author']));
        $snapshots = $this->revisions->load(array_column($enabled, 'revision'));
        foreach ($enabled as $item) {
            $snapshot = $snapshots[$item['revision']] ?? null;
            if ($snapshot && $this->canEdit($snapshot['author']) && $snapshot['enabled']) {
                yield new PublicScript($snapshot['name'], $snapshot['category'], $snapshot['position'], javascript: $snapshot['code'], path: $snapshot['path'] ?: null);
            }
        }
    }
}
