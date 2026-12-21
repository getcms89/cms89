<?php

declare(strict_types=1);

namespace App\Tests\Plugins;

use App\Tests\Support\ConfiguresAi;
use App\Tests\Support\TestNetwork;
use App\Tests\Support\UsesIsolatedDatabase;
use Cms89\AiModeration\Application\AssessmentResult;
use Cms89\AiModeration\Application\CommentClassifier;
use Cms89\AiModeration\Application\ReviewComments;
use Cms89\AiModeration\Domain\Assessment;
use Cms89\AiModeration\Domain\AssessmentRepository;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Comments\Application\SubmitComment;
use Cms89\Cms\Comments\Contracts\CommentModeration;
use Cms89\Cms\Identity\Application\ManageUsers;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class AiModerationHttpTest extends WebTestCase
{
    use ConfiguresAi;
    use UsesIsolatedDatabase;

    private KernelBrowser $browser;
    private array $classifierCalls = [];
    private string $readerId;

    protected function setUp(): void
    {
        $this->useIsolatedDatabase();
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $this->createIsolatedSchema(self::getContainer()->get(EntityManagerInterface::class));
        $this->useAiFixtures();
        $classifier = $this->createStub(CommentClassifier::class);
        $classifier->method('classify')->willReturnCallback(function (string $provider, string $model, string $apiKey, string $rules, string $body): AssessmentResult {
            $this->classifierCalls[] = ['provider' => $provider, 'model' => $model, 'key' => $apiKey, 'rules' => $rules, 'body' => $body];

            return new AssessmentResult(false, [], 'No concerns in the sample.');
        });
        self::getContainer()->set(CommentClassifier::class, $classifier);
        $users = self::getContainer()->get(ManageUsers::class);
        $users->create('ai-admin@example.test', 'test-password-123', 'admin');
        $users->create('ai-editor@example.test', 'test-password-123', 'editor');
        $this->readerId = $users->create('ai-reader@example.test', 'test-password-123', 'user', 'Member', 'ai-reader')->id;
    }

    public function testOnlyAdministratorsCanReadOrChangeProviderSettingsAndReviews(): void
    {
        $this->browser->request('GET', '/admin/plugins/ai-moderation');
        self::assertResponseRedirects('http://localhost/login');
        foreach (['reader', 'editor'] as $account) {
            $this->browser->restart();
            $this->login($account);
            foreach (['/admin/plugins/ai-moderation', '/admin/plugins/ai-moderation/reviews'] as $url) {
                $this->browser->request('GET', $url);
                self::assertResponseStatusCodeSame(403);
            }
            foreach (['/admin/plugins/ai-moderation', '/admin/plugins/ai-moderation/reviews/'.str_repeat('f', 32).'/dismiss'] as $url) {
                $this->browser->request('POST', $url);
                self::assertResponseStatusCodeSame(403);
            }
        }
    }

    public function testProcessingModeCanBeChangedAndInvalidModesKeepTheSavedConfiguration(): void
    {
        $this->login();
        $this->browser->request('GET', '/admin/plugins/ai-moderation');
        self::assertSelectorExists('select[name="ai_settings[processing]"] option[value="request"][selected]');
        $this->browser->submitForm('Save moderation settings', ['ai_settings[processing]' => 'background']);
        self::assertSame('background', $this->plugins()->get('ai-moderation')->settings['processing']);
        $this->browser->request('GET', '/admin/plugins/ai-moderation');
        $this->browser->submitForm('Save moderation settings', ['ai_settings[processing]' => 'request']);
        self::assertResponseRedirects('/admin/plugins/ai-moderation', 303);
        self::assertSame('request', $this->plugins()->get('ai-moderation')->settings['processing']);
        $this->browser->followRedirect();
        self::assertSelectorExists('select[name="ai_settings[processing]"] option[value="request"][selected]');
        self::assertSelectorTextContains('body', 'No worker or scheduled task is needed.');
        $form = $this->browser->getCrawler()->selectButton('Save moderation settings')->form();
        $values = $form->getPhpValues();
        $values['ai_settings']['processing'] = 'unknown';
        $this->browser->request('POST', '/admin/plugins/ai-moderation', $values);
        self::assertResponseStatusCodeSame(422);
        self::assertSame('request', $this->plugins()->get('ai-moderation')->settings['processing']);

        $this->browser->request('GET', '/admin/plugins/ai-moderation');
        $this->browser->submitForm('Save moderation settings', ['ai_settings[processing]' => 'background']);
        self::assertResponseRedirects('/admin/plugins/ai-moderation', 303);
        self::assertSame('background', $this->plugins()->get('ai-moderation')->settings['processing']);
    }

    public function testReviewFlagsLinkToTheExactCommentAndRemainAvailableWhenDisabled(): void
    {
        $id = $this->flaggedComment();
        $this->login();
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('.ai-review-state', 'Flagged');
        self::assertSelectorTextContains('.ai-review', '<script>A suspicious promotion</script>');
        self::assertSelectorNotExists('.ai-review script');
        $this->browser->clickLink('Open full comment');
        self::assertResponseIsSuccessful();
        self::assertSelectorCount(1, '.moderation-comment');
        self::assertSelectorTextContains('.comment-review', 'AI review');
        $this->browser->submitForm('Approve');
        self::assertResponseRedirects('/admin/comments?status=all&id='.$id, 303);
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?id='.$id.'&filter=all');
        self::assertSelectorTextContains('.ai-review', 'Published');
        self::assertSelectorTextContains('.ai-review', 'Reviewed');
        self::assertSame('approved', self::getContainer()->get(CommentModeration::class)->get($id)->status);

        $this->plugins()->disable('ai-moderation', $this->plugins()->get('ai-moderation')->version);
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?id='.$id.'&filter=all');
        self::assertResponseIsSuccessful();
        self::assertSelectorTextContains('body', 'Automatic checks are off');
        self::assertSelectorTextContains('.ai-review', 'Reviewed');
        self::assertSelectorExists('.ai-review button[disabled]');
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?filter=unknown');
        self::assertResponseStatusCodeSame(404);
        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?page=0');
        self::assertResponseStatusCodeSame(404);
    }

    public function testReviewActionsRequireCsrfAndVersionsAndMissingKeysProduceActionableFailures(): void
    {
        $id = $this->flaggedComment();
        unset($this->providerKeys->keys['openai']);
        $this->login();
        $crawler = $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?id='.$id.'&filter=all');
        $old = $crawler->selectButton('Mark reviewed')->form();
        $assessment = self::getContainer()->get(ReviewComments::class)->find($id);
        $this->browser->request('POST', '/admin/plugins/ai-moderation/reviews/'.$id.'/dismiss', [
            'review_action' => ['version' => $assessment->getVersion(), '_token' => 'invalid'],
        ]);
        self::assertResponseStatusCodeSame(403);
        self::assertSame('flagged', self::getContainer()->get(ReviewComments::class)->find($id)->getState());
        self::getContainer()->get(ReviewComments::class)->dismiss($id);
        $this->browser->submit($old);
        self::assertResponseStatusCodeSame(409);
        self::assertSame('dismissed', self::getContainer()->get(ReviewComments::class)->find($id)->getState());

        $this->browser->request('GET', '/admin/plugins/ai-moderation/reviews?id='.$id.'&filter=all');
        $this->browser->submitForm('Retry check');
        self::assertResponseRedirects();
        $this->browser->followRedirect();
        self::assertSelectorTextContains('[role="alert"]', 'Add an API key');
        self::assertSelectorTextContains('.ai-review-state', 'Check failed');
        self::assertSame('pending', self::getContainer()->get(CommentModeration::class)->get($id)->status);
    }

    private function plugins(): PluginManager
    {
        return self::getContainer()->get(PluginManager::class);
    }

    private function flaggedComment(): string
    {
        $posts = self::getContainer()->get(PostEditor::class);
        $post = $posts->save(bin2hex(random_bytes(16)), 0, 'Reviewable story', 'ai-story', [
            'version' => 1, 'type' => 'doc', 'content' => [
                ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'A public story.']]],
            ],
        ]);
        $posts->publish($post->id, $post->version);
        $comment = (self::getContainer()->get(SubmitComment::class))($post->id, $this->readerId, 'ai-reader', 'A suspicious comment.');
        $this->configureAi('openai', 'gpt-4o-mini', 'test-key-for-existing-review');
        $this->plugins()->enable('ai-moderation', $this->plugins()->get('ai-moderation')->version);
        $plugin = $this->plugins()->get('ai-moderation');
        $assessment = new Assessment($comment->id, $comment->version, $plugin->version, 'openai', 'gpt-4o-mini', hash('sha256', $comment->body));
        $assessment->complete(true, ['spam'], '<script>A suspicious promotion</script>');
        self::getContainer()->get(AssessmentRepository::class)->save($assessment);

        return $comment->id;
    }

    private function login(string $account = 'admin'): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'ai-'.$account.'@example.test', '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }
}
