<?php

declare(strict_types=1);

namespace Cms89\Cms\Plugins\Infrastructure\Zip;

use Symfony\Bundle\FrameworkBundle\Kernel\MicroKernelTrait;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\HttpKernelInterface;

trait ZipPluginKernelTrait
{
    use MicroKernelTrait {
        getBundlesDefinition as private composerBundles;
        getContainerClass as private baseContainerClass;
        getCacheDir as private baseCacheDir;
        getBuildDir as private baseBuildDir;
    }

    private ?ZipRegistry $zipRegistry = null;

    // An update must load the new bundle before any class from the old version.
    public function handle(Request $request, int $type = HttpKernelInterface::MAIN_REQUEST, bool $catch = true): Response
    {
        if (HttpKernelInterface::MAIN_REQUEST === $type && str_ends_with($request->getPathInfo(), '/admin/plugins/finish')
            && 'POST' === $request->getRealMethod() && $request->isMethod('POST') && $request->request->has('ticket')) {
            $ticket = $request->request->getString('ticket');
            $directory = ZipRegistry::directory($ticket);
            $root = $this->pluginRoot();
            $file = $root.'/'.$directory.'/.change.json';
            if ($this->zipRegistry || !is_file($file) || filemtime($file) < time() - ZipRegistry::CONFIRM_SECONDS
                || !is_file($root.'/'.$directory.'/candidate.json')) {
                return new Response('Plugin confirmation expired. Return to Plugins and try again.', 410);
            }
            // Check the private handoff before loading PHP. The controller also
            // requires a current, fully authenticated administrator and valid CSRF.
            $plan = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
            $enabled = $_SERVER['CMS89_PLUGIN_UPLOADS'] ?? $_ENV['CMS89_PLUGIN_UPLOADS'] ?? getenv('CMS89_PLUGIN_UPLOADS');
            $session = $request->cookies->getString($plan['cookie']);
            if (($plan['path'] ?? null) !== $request->getBaseUrl().$request->getPathInfo()
                || !filter_var($enabled, FILTER_VALIDATE_BOOL) || '' === $session
                || !hash_equals($plan['proof'], ZipRegistry::proof($session, $request->request->getString('_token')))) {
                return new Response('Invalid plugin confirmation.', 403);
            }
            if ($plan['base'] !== (new ZipRegistry($root, autoload: false))->suffix) {
                return new Response('Installed plugins changed. Return to Plugins and try again.', 409);
            }
            try {
                $this->zipRegistry = new ZipRegistry($root, $directory);
                $this->boot();
            } catch (\Throwable $error) {
                error_log('CMS89 plugin startup failed: '.$error->getMessage());

                return new Response('Plugin startup failed. Check the server logs and return to Plugins. The active plugin list was preserved.', 422);
            }
        }

        return parent::handle($request, $type, $catch);
    }

    private function pluginRoot(): string
    {
        return $this->getProjectDir().('test' === $this->environment ? '/var/test-plugins' : '/plugins');
    }

    public function zipPlugins(): ZipRegistry
    {
        return $this->zipRegistry ??= new ZipRegistry($this->pluginRoot());
    }

    /** @return array<string, array<string, bool>> */
    private function getBundlesDefinition(): array
    {
        $bundles = $this->composerBundles();
        foreach ($this->zipPlugins()->entries as $entry) {
            $bundles[$entry['bundle']] ??= ['all' => true];
        }

        return $bundles;
    }

    public function getCacheDir(): string
    {
        return $this->baseCacheDir().$this->zipPlugins()->suffix;
    }

    public function getBuildDir(): string
    {
        // With no explicit build directory Symfony already delegates to getCacheDir().
        return isset($_SERVER['APP_BUILD_DIR']) ? $this->baseBuildDir().$this->zipPlugins()->suffix : $this->getCacheDir();
    }

    protected function getContainerClass(): string
    {
        return $this->baseContainerClass().$this->zipPlugins()->suffix;
    }
}
