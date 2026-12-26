<?php

declare(strict_types=1);

namespace Cms89\Cms\Themes\Infrastructure\Packages;

use Cms89\Cms\Themes\Contracts\Theme;
use Cms89\Cms\Themes\Contracts\ThemeInvalid;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\Filesystem\Exception\IOExceptionInterface;
use Symfony\Component\Filesystem\Filesystem;

final readonly class ThemeDirectories
{
    public function __construct(
        #[Autowire('%cms89.path%/themes')] public string $bundled,
        #[Autowire('%kernel.project_dir%/var/themes_%kernel.environment%')] public string $installed,
        #[Autowire('%kernel.project_dir%/public/themes')] private ?string $public = null,
    ) {
    }

    /** Web servers can serve these immutable files without PHP response compression. */
    public function publish(Theme $theme): void
    {
        $base = $this->public.'/'.$theme->id;
        $target = $base.'/'.$theme->fingerprint;
        if (null === $this->public || is_dir($target) || is_link($this->public) || is_link($base) || is_link($target)) {
            return;
        }

        $files = new Filesystem();
        $stage = $base.'/.'.bin2hex(random_bytes(12));
        try {
            foreach (ThemeFiles::list($theme->directory) as $path) {
                // Apache can interpret intermediate extensions as handlers. Leave those to the controller.
                if (!preg_match('~^assets/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(?:css|woff2|png|jpe?g|webp|avif)$~iD', $path)) {
                    continue;
                }
                $files->copy($theme->directory.'/'.$path, $stage.'/'.$path);
            }
            if (is_dir($stage)) {
                $files->touch($stage.'/.cms89');
                if (!@rename($stage, $target)) {
                    $files->remove($stage);
                }
            }
        } catch (IOExceptionInterface|ThemeInvalid) {
            // A read-only web root or concurrent publication still has the PHP fallback.
            try {
                $files->remove($stage);
            } catch (IOExceptionInterface) {
                // Publication is optional.
            }
        }
    }

    public function unpublish(string $id): void
    {
        $base = $this->public.'/'.$id;
        if (null === $this->public || is_link($this->public) || is_link($base) || !preg_match('/^[a-z][a-z0-9-]*$/D', $id)) {
            return;
        }

        foreach (glob($base.'/*', GLOB_ONLYDIR) ?: [] as $dir) {
            if (!is_link($dir) && preg_match('/^[a-f0-9]{24}$/D', basename($dir)) && is_file($dir.'/.cms89')) {
                try {
                    (new Filesystem())->remove($dir);
                } catch (IOExceptionInterface) {
                    // A read-only cache must not break updates or removal.
                }
            }
        }
    }
}
