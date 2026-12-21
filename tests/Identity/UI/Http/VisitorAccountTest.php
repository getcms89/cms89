<?php

declare(strict_types=1);

namespace App\Tests\Identity\UI\Http;

use App\Tests\Support\TestDatabase;
use App\Tests\Support\TestNetwork;
use Cms89\Cms\Content\Domain\Page;
use Cms89\Cms\Content\Domain\PageRepository;
use Cms89\Cms\Identity\Application\CreateAdministrator;
use Cms89\Cms\Identity\Application\ManageUsers;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class VisitorAccountTest extends WebTestCase
{
    private KernelBrowser $browser;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->setServerParameter('REMOTE_ADDR', TestNetwork::address());
        $em = self::getContainer()->get(EntityManagerInterface::class);
        TestDatabase::reset($em);
        $blog = new Page('Blog', 'blog', 'Stories, notes, and ideas worth sharing.', routeKey: 'blog.index');
        $blog->setDisplay(true, false);
        $blog->publish();
        self::getContainer()->get(PageRepository::class)->save($blog);
        (self::getContainer()->get(CreateAdministrator::class))('admin@example.test', 'test-password-123');
        self::getContainer()->get(ManageUsers::class)->create('visitor@example.test', 'visitor-password-123', 'user');
    }

    public function testRegularUserSignsInToTheSiteAndHasNoWorkspaceAccess(): void
    {
        // A stored protected target must not send a visitor to a 403 after sign-in.
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseRedirects('http://localhost/login');
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', [
            '_username' => 'visitor@example.test', '_password' => 'visitor-password-123',
        ]);
        self::assertResponseRedirects('/');
        $this->browser->followRedirect();
        self::assertSelectorNotExists('.sidebar, a.site-workspace-link');
        self::assertSelectorExists('form[action="/logout"] input[name="_csrf_token"]');
        foreach (['/admin/pages', '/admin/editor/new', '/admin/media', '/admin/site/navigation', '/admin/users', '/admin/posts', '/admin/editor/posts/new'] as $path) {
            $this->browser->request('GET', $path);
            self::assertResponseStatusCodeSame(403);
        }
        $this->browser->jsonRequest('PUT', '/admin/editor/api/posts/'.str_repeat('a', 32), []);
        self::assertResponseStatusCodeSame(403);
        $this->browser->request('GET', '/blog');
        self::assertResponseIsSuccessful();
        $this->browser->submitForm('Sign out');
        self::assertResponseRedirects('/');
        $this->browser->request('GET', '/admin/pages');
        self::assertResponseRedirects('http://localhost/login');
    }

    public function testAdministratorCanCreateAndEditRegularUserWithoutGivingEditorialPermissions(): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'admin@example.test', '_password' => 'test-password-123']);
        $this->browser->request('GET', '/admin/users/new');
        self::assertSelectorExists('select[name="user[role]"] option[value="user"][selected]');
        $this->browser->submitForm('Create user', [
            'user[username]' => 'reader',
            'user[email]' => 'reader@example.test',
            'user[password][first]' => 'reader-password-123',
            'user[password][second]' => 'reader-password-123',
        ]);
        self::assertResponseRedirects();
        $this->browser->followRedirect();
        self::assertSelectorExists('select[name="user[role]"] option[value="user"][selected]');
        $users = self::getContainer()->get(ManageUsers::class)->list();
        $reader = array_values(array_filter($users, static fn ($user) => 'reader@example.test' === $user->email))[0];
        self::assertSame('user', $reader->role);
        $this->browser->request('GET', '/admin/users');
        self::assertSelectorTextContains('table', 'reader@example.test');
        $this->browser->request('GET', '/admin/users/'.$reader->id.'/edit');
        $this->browser->submitForm('Save user', ['user[email]' => 'reader-renamed@example.test']);
        self::assertResponseRedirects();
        self::assertSame('user', self::getContainer()->get(ManageUsers::class)->get($reader->id)->role);
        $this->browser->restart();
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => 'reader-renamed@example.test', '_password' => 'reader-password-123']);
        self::assertResponseRedirects('/');
        $this->browser->request('GET', '/admin/posts');
        self::assertResponseStatusCodeSame(403);
    }

    public function testEditorCannotLeaveTheSiteViaSubmittedLoginTarget(): void
    {
        $crawler = $this->browser->request('GET', '/login');
        $this->browser->request('POST', '/login', [
            '_username' => 'admin@example.test', '_password' => 'test-password-123',
            '_csrf_token' => $crawler->filter('input[name="_csrf_token"]')->attr('value'),
            '_target_path' => 'https://other.example.test/return',
        ]);
        self::assertResponseRedirects('/admin');
    }

    public function testVisitorCannotControlTheLoginRedirectWithAWorkspaceTargetParameter(): void
    {
        $crawler = $this->browser->request('GET', '/login');
        $token = $crawler->filter('input[name="_csrf_token"]')->attr('value');
        $this->browser->request('POST', '/login', [
            '_username' => 'visitor@example.test', '_password' => 'visitor-password-123',
            '_csrf_token' => $token, '_target_path' => '/admin/users',
        ]);
        self::assertResponseRedirects('/');
    }
}
