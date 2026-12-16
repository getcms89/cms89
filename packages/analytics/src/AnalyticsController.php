<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class AnalyticsController extends AbstractController
{
    #[Route('/_analytics/{kind}/{id}', name: 'analytics_view', requirements: ['kind' => 'page|post', 'id' => '[a-f0-9]{32}'], methods: ['POST'])]
    public function view(Request $request, string $kind, string $id, PluginManager $plugins, ViewCounts $counts): Response
    {
        if ('1' === $request->headers->get('X-CMS89-View')
            && 'same-origin' === $request->headers->get('Sec-Fetch-Site', 'same-origin')
            && !preg_match('/bot|crawl|spider|slurp|headless|preview|lighthouse|curl|wget/i', $request->headers->get('User-Agent', ''))
            && !$this->isGranted('ROLE_EDITOR') && $plugins->isEnabled('analytics')) {
            $counts->record($kind, $id);
        }

        return new Response(null, 204, ['Cache-Control' => 'no-store']);
    }

    #[Route('/admin/plugins/analytics/{days}', name: 'admin_analytics', requirements: ['days' => '7|30|90'], methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function dashboard(PluginManager $plugins, ViewCounts $counts, int $days = 30): Response
    {
        return $this->render('@Cms89Analytics/dashboard.html.twig', [
            'enabled' => $plugins->isEnabled('analytics'),
            'report' => $counts->report($days),
        ], new Response(headers: ['Cache-Control' => 'no-store']));
    }
}
