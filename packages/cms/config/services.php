<?php

declare(strict_types=1);

use Cms89\Cms\Blog\Application\EditPosts;
use Cms89\Cms\Blog\Contracts\PostEditor;
use Cms89\Cms\Content\Application\Editing\ContentPageEditor;
use Cms89\Cms\Content\Contracts\PageEditor;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;

return static function (ContainerConfigurator $container): void {
    $services = $container->services()->defaults()->autowire()->autoconfigure();

    // Value objects are created by code, never by the container. Request DTOs in particular
    // must stay out: a #[MapRequestPayload] argument whose class is also a service makes the
    // container try to autowire it. New classes following these names are excluded automatically.
    $services->load('Cms89\\Cms\\', '../src/')->exclude([
        '../src/Cms89CmsBundle.php',
        '../src/*/Domain/',
        '../src/*/Contracts/',
        '../src/*/UI/Http/*Payload.php',
        '../src/*/UI/Http/*Query.php',
        '../src/*/UI/Form/*Input.php',
        '../src/*/Application/**/*View.php',
        '../src/Comments/Application/CommentPage.php',
        '../src/Blog/Application/PublishedPost.php',
        '../src/Blog/Application/PublishedPosts.php',
        '../src/Content/Application/PageNotFound.php',
        '../src/Identity/Infrastructure/Security/SecurityUser.php',
        '../src/Themes/UI/Http/SidebarAreaOrder.php',
        '../src/Ai/Infrastructure/Ai/ConnectionReply.php',
    ]);

    // Content and Blog application code stays framework-free, so these aliases live here
    // rather than in #[AsAlias] attributes.
    $services->alias(PageEditor::class, ContentPageEditor::class);
    $services->alias(PostEditor::class, EditPosts::class);
};
