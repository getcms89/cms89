<?php

declare(strict_types=1);

namespace App\Tests\Support;

trait LogsIn
{
    private function login(string $email = 'admin@example.test'): void
    {
        $this->browser->request('GET', '/login');
        $this->browser->submitForm('Sign in', ['_username' => $email, '_password' => 'test-password-123']);
        self::assertResponseRedirects();
    }
}
