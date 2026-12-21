<?php

declare(strict_types=1);

namespace App\Tests\Blog\Infrastructure;

use App\Tests\Support\TestDatabase;
use Cms89\Cms\Blog\Application\ManageTaxonomy;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Shared\Error\UserFacingError;
use Doctrine\DBAL\DriverManager;
use Doctrine\DBAL\Exception\DriverException;
use Doctrine\DBAL\Exception\LockWaitTimeoutException;
use Doctrine\DBAL\Platforms\PostgreSQLPlatform;
use Doctrine\DBAL\Platforms\SQLitePlatform;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Attributes\Group;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

#[Group('database')]
final class TaxonomyConcurrencyTest extends KernelTestCase
{
    public function testFirstAssignmentPreventsConcurrentTermDeletionUntilCommit(): void
    {
        self::bootKernel();
        $em = self::getContainer()->get(EntityManagerInterface::class);
        $db = $em->getConnection();
        if ($db->getDatabasePlatform() instanceof SQLitePlatform) {
            self::markTestSkipped('Exercises concurrent row locks on database servers.');
        }
        TestDatabase::reset($em);
        $terms = self::getContainer()->get(ManageTaxonomy::class);
        $term = $terms->save(null, 'category', 'News', 'news');
        $other = DriverManager::getConnection($db->getParams());
        $other->executeStatement($db->getDatabasePlatform() instanceof PostgreSQLPlatform ? "SET lock_timeout = '500ms'" : 'SET innodb_lock_wait_timeout = 1');
        try {
            $db->transactional(function () use ($term, $other): void {
                $document = ['version' => 1, 'type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Story']]]]];
                self::getContainer()->get(PostEditor::class)->save(bin2hex(random_bytes(16)), 0, 'First', 'first', $document, taxonomyIds: [$term->id]);
                try {
                    $other->delete('blog_taxonomy_terms', ['id' => $term->id]);
                    self::fail('A concurrent delete must wait for the pending assignment.');
                } catch (DriverException $error) {
                    if ($other->getDatabasePlatform() instanceof PostgreSQLPlatform) {
                        self::assertSame('55P03', $error->getSQLState());
                    } else {
                        self::assertInstanceOf(LockWaitTimeoutException::class, $error);
                    }
                }
            });
        } finally {
            $other->close();
        }
        $this->expectException(UserFacingError::class);
        $this->expectExceptionMessage('used by a draft');
        $terms->delete($term->id, $term->version);
    }
}
