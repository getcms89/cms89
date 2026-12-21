<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\UsesIsolatedDatabase;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class AiModerationPolicyUiTest extends WebTestCase
{
    use UsesIsolatedDatabase;

    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->useIsolatedDatabase();
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->createIsolatedSchema(self::getContainer()->get(EntityManagerInterface::class));
        self::getContainer()->get(ManageUsers::class)->create('policy-admin@example.test', 'test-password-123', 'admin');
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'policy-admin@example.test', '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }

    public function testFlaggedCommentPolicyIsVisibleAndCanMoveCommentsToPending(): void
    {
        $crawler = $this->browser->request('GET', '/admin/plugins/ai-moderation');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('#flagged-comments h2', 'Flagged comments');
        self::assertSelectorTextContains('#flagged-comments', 'Move to Pending for review');
        self::assertSelectorTextContains('#flagged-comments', 'Published comments become Pending and are hidden');
        self::assertSelectorCount(2, '#flagged-comments input[type="radio"][name="ai_settings[action]"]');
        self::assertSelectorExists('#flagged-comments input[value="flag"][checked]');
        self::assertSelectorNotExists('select[name="ai_settings[action]"]');
        self::assertSame('Flagged comments', $crawler->filter('main form section h2')->first()->text());

        $this->browser->submitForm('Save moderation settings', ['ai_settings[action]' => 'hold']);
        self::assertResponseRedirects('/admin/plugins/ai-moderation', 303);
        self::assertSame('hold', self::getContainer()->get(PluginManager::class)->get('ai-moderation')->settings['action']);
        $this->browser->followRedirect();
        self::assertSelectorExists('#flagged-comments input[value="hold"][checked]');

        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('[aria-label="AI moderation policy"]', 'Flagged comments move to Pending.');
        self::assertSelectorTextContains('[aria-label="AI moderation policy"]', 'Published comments are hidden until a moderator approves them.');
        self::assertSelectorExists('a[href="/admin/plugins/ai-moderation#flagged-comments"]');

        $this->browser->clickLink('Change review policy');
        $this->browser->submitForm('Save moderation settings', ['ai_settings[action]' => 'flag']);
        self::assertResponseRedirects('/admin/plugins/ai-moderation', 303);
        self::assertSame('flag', self::getContainer()->get(PluginManager::class)->get('ai-moderation')->settings['action']);
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews');
        self::assertSelectorTextContains('[aria-label="AI moderation policy"]', 'Flagged comments keep their current status.');
        self::assertSelectorTextContains('[aria-label="AI moderation policy"]', 'A flag alone does not hide a published comment.');
    }
}
