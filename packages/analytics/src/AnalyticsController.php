<?php

declare(strict_types=1);

namespace Cms89\Analytics;

use Cms89\Analytics\Domain\DetailReceipt;
use Cms89\Cms\Ai\Contracts\AiSettings;
use Cms89\Cms\Plugins\Contracts\PluginConflict;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapQueryParameter;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints as Assert;

final class AnalyticsController extends AbstractController
{
    public function __construct(private readonly AnalyticsCollection $collection)
    {
    }

    #[Route('/_analytics/{kind}/{id}', name: 'analytics_view', defaults: ['_cms89_checks_consent' => true], requirements: ['kind' => 'page|post', 'id' => '[a-f0-9]{32}'], methods: ['POST'])]
    #[Route('/_analytics/{kind}/{id}/details', name: 'analytics_details', requirements: ['kind' => 'page|post', 'id' => '[a-f0-9]{32}'], methods: ['POST'])]
    public function view(Request $request, string $kind, string $id, ViewCounts $counts, VisitRecorder $visits): Response
    {
        $response = new Response(null, 204, ['Cache-Control' => 'no-store']);
        $details = 'analytics_details' === $request->attributes->get('_route');
        $independent = !$details && !$request->headers->has('X-CMS89-Source')
            && !$request->headers->has('X-CMS89-Advanced') && !$request->headers->has('X-CMS89-Consent')
            && !$request->headers->has('X-CMS89-Engagement') && !$request->headers->has('X-CMS89-Visitor')
            && !$request->headers->has('X-CMS89-Event');
        if ('1' === $request->headers->get('X-CMS89-View')
            && 'same-origin' === $request->headers->get('Sec-Fetch-Site', 'same-origin')
            && !preg_match('/bot|crawl|spider|slurp|headless|preview|lighthouse|curl|wget/i', $request->headers->get('User-Agent', ''))
            && !$this->isGranted('ROLE_EDITOR')
            && null !== ($settings = $this->collection->settings($request->query->has('automatic'), $independent))) {
            if ($independent) {
                $day = $counts->record($kind, $id);
                if (null !== $day && 'hybrid' === $settings['mode']) {
                    $response->headers->set('X-CMS89-Day', $day);
                }

                return $response;
            }
            if ($details !== ('hybrid' === $settings['mode'])) {
                return $response;
            }
            $viewDay = $request->headers->get('X-CMS89-Day', '');
            $receipt = null;
            if ($details) {
                $receipt = DetailReceipt::forView($kind, $id, $viewDay, $request->headers->get('X-CMS89-Event', ''));
                if (null === $receipt) {
                    return $response;
                }
            }
            $advanced = 'advanced' === $settings['mode'] && '1' === $request->headers->get('X-CMS89-Advanced');
            $audience = $advanced || $details || 'enhanced' === $settings['mode'];
            $event = $request->headers->get('X-CMS89-Engagement');
            if (null !== $event) {
                if ($audience && ($metrics = Audience::engagement($event, $request->headers->get('X-CMS89-Minutes')))) {
                    $counts->record($kind, $id, $metrics, $viewDay, receipt: $receipt);
                }
            } elseif ($audience && $request->headers->has('X-CMS89-Source')) {
                $metrics = Audience::views($request, $settings['campaigns'], $settings['referrers']);
                $token = $request->headers->get('X-CMS89-Visitor');
                $day = $advanced || $details
                    ? $visits->record($kind, $id, $metrics, $token, $receipt)
                    : $counts->record($kind, $id, $metrics);
                if (null !== $day) {
                    $response->headers->set('X-CMS89-Day', $day);
                }
            } elseif ('consent' === $settings['mode'] && '1' === $request->headers->get('X-CMS89-Consent')) {
                $counts->record($kind, $id);
            }
        }

        return $response;
    }

    #[Route('/admin/plugins/analytics/recent', name: 'admin_analytics_recent', methods: ['GET'])]
    #[Route('/admin/plugins/analytics/{kind}/{id}/recent', name: 'admin_analytics_recent_detail', requirements: ['kind' => 'post|page', 'id' => '[a-f0-9]{32}'], methods: ['GET'])]
    #[IsGranted('ROLE_ADMIN')]
    public function recent(VisitReports $visits, ?string $kind = null, ?string $id = null): JsonResponse
    {
        if (!$this->collection->tracksVisitors()) {
            throw $this->createNotFoundException();
        }

        return $this->json(['visitors' => $visits->recent(null === $id ? [] : [$kind, $id])], headers: ['Cache-Control' => 'private, no-store']);
    }

    #[Route('/admin/plugins/analytics/settings', name: 'admin_analytics_settings', methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function settings(Request $request, PluginManager $plugins, PluginListContext $list): Response
    {
        $plugin = $plugins->get('analytics');
        $form = $this->createFormBuilder($plugin->settings + ['version' => (string) $plugin->version], ['csrf_token_id' => 'analytics-settings'])
            ->add('version', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/^\d+$/D')]])
            ->add('mode', ChoiceType::class, ['constraints' => [new Assert\NotNull()], 'label' => 'Collection', 'choices' => [
                'Hybrid · page counts now, visitor reports after opt-in' => 'hybrid',
                'Basic · count visible pages without waiting for consent' => 'basic',
                'Basic · follow Consent Manager' => 'consent',
                'Audience and engagement · follow Consent Manager' => 'enhanced',
                'Advanced · visitor IDs after explicit consent' => 'advanced',
            ]])
            ->add('campaigns', TextType::class, ['label' => 'Allowed campaign names', 'required' => false, 'attr' => ['placeholder' => 'newsletter, spring-launch'],
                'help' => 'Only these utm_campaign values can be counted. Names are case-insensitive. Use up to 20 public names, separated by commas.',
                'constraints' => [new Assert\Length(max: 1024), new Assert\Regex('/^[a-zA-Z0-9_-]{1,48}(?: *, *[a-zA-Z0-9_-]{1,48}){0,19}$/D')]])
            ->add('referrers', TextType::class, ['label' => 'Referring websites', 'required' => false, 'attr' => ['placeholder' => 'example.org, news.example.com'],
                'help' => 'List up to 20 public domains to count separately, including their subdomains. Paths and queries stay private.',
                'constraints' => [new Assert\Length(max: 1300), new Assert\Regex('/^(?:(?=[a-z0-9.-]{3,63}(?: *,|$))(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?: *, *|$)){1,20}$/iD')]])
            ->add('retention', ChoiceType::class, ['constraints' => [new Assert\NotNull()], 'label' => 'Keep statistics for', 'choices' => ['Unlimited' => 0, '90 days' => 90, '365 days' => 365, '730 days' => 730]])
            ->getForm()->handleRequest($request);
        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();
            try {
                $plugins->configure('analytics', (int) $data['version'], $data);
                $this->addFlash('success', 'Analytics settings saved.');

                return $this->redirectToRoute('admin_analytics', $list->parameters(), Response::HTTP_SEE_OTHER);
            } catch (PluginConflict $e) {
                $form->addError(new FormError($e->getMessage()));
            }
        }

        return $this->render('@Cms89Analytics/settings.html.twig', ['form' => $form, 'plugin_context' => $list->parameters()], new Response(status: $form->isSubmitted() ? 422 : 200, headers: ['Cache-Control' => 'no-store']));
    }

    #[Route('/admin/plugins/analytics/{days}', name: 'admin_analytics', requirements: ['days' => '1|7|30|90'], methods: ['GET', 'POST'])]
    #[Route('/admin/plugins/analytics/{kind}/{id}/{days}', name: 'admin_analytics_detail', requirements: ['kind' => 'post|page', 'id' => '[a-f0-9]{32}', 'days' => '1|7|30|90'], methods: ['GET', 'POST'])]
    #[IsGranted('ROLE_ADMIN')]
    public function dashboard(Request $request, PluginManager $plugins, ViewCounts $counts, DailyTraffic $traffic, AiSettings $ai, Insights $insights, PluginListContext $list,
        int $days = 30, ?string $kind = null, ?string $id = null, #[MapQueryParameter] ?string $from = null, #[MapQueryParameter] ?string $to = null): Response
    {
        $plugin = $plugins->get('analytics');
        $today = $counts->today();
        $last = $today;
        $params = null === $id ? [] : ['kind' => $kind, 'id' => $id];
        $range = ['days' => $days];
        if (null !== $from || null !== $to) {
            $first = $this->date($from, $today);
            $last = $this->date($to, $today);
            if ($first > $last || $last > $today || $first < $last->modify('-365 days')) {
                throw $this->createNotFoundException('Select up to 366 days through today.');
            }
            $days = (int) $first->diff($last)->format('%a') + 1;
            $range = ['from' => $from, 'to' => $to];
        }
        $report = $counts->report($days, $last, $kind, $id);
        $configuration = $ai->configuration();
        $facts = $insights->facts($report);
        $suggestions = $issue = $form = null;
        $enabled = $plugins->isEnabled('analytics');
        if ($enabled && $configuration->ready() && $facts) {
            $revision = $configuration->revision().'-'.$plugin->version;
            $form = $this->createFormBuilder(['revision' => $revision], ['csrf_token_id' => 'analytics-insights:'.$kind.$id.$report['since'].$report['end']])
                ->add('revision', HiddenType::class)
                ->add('question', TextType::class, ['required' => false, 'label' => 'Your question (optional)', 'attr' => ['placeholder' => 'Which article should I revisit next?'], 'constraints' => [new Assert\Length(max: 300)]])
                ->add('agree', CheckboxType::class, ['label' => 'Send aggregate figures, published titles and my question to '.$configuration->providerName().' for this request.', 'constraints' => [new Assert\IsTrue()]])
                ->getForm()->handleRequest($request);
            if ($form->isSubmitted() && $form->isValid()) {
                $data = $form->getData();
                if ($revision !== $data['revision']) {
                    $issue = 'Settings changed. Reload the report before requesting suggestions.';
                } else {
                    try {
                        $suggestions = $insights->generate($report, $configuration, $plugin->version, $data['question'] ?? '');
                    } catch (\Throwable) {
                        $issue = 'Insights are unavailable. Reload the report or check AI settings.';
                    }
                }
            }
        }
        $status = $request->isMethod('POST') && (!$form?->isSubmitted() || !$form->isValid()) ? 422 : 200;

        return $this->render('@Cms89Analytics/dashboard.html.twig', [
            'report' => $report, 'series' => $traffic->series($report),
            'enabled' => $enabled, 'mode' => $plugin->settings['mode'],
            'collecting' => null !== $this->collection->settings(),
            'plugin_context' => $list->parameters(),
            'params' => $params, 'range' => $range, 'yesterday' => $today->modify('-1 day')->format('Y-m-d'), 'route' => $request->attributes->get('_route'),
            'form' => $form, 'facts' => $facts, 'suggestions' => $suggestions, 'issue' => $issue,
        ], new Response(status: $status, headers: ['Cache-Control' => 'no-store']));
    }

    private function date(?string $value, \DateTimeImmutable $today): \DateTimeImmutable
    {
        if (null === $value || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)) {
            throw $this->createNotFoundException();
        }
        $date = \DateTimeImmutable::createFromFormat('!Y-m-d', $value, $today->getTimezone());
        if (!$date || $date->format('Y-m-d') !== $value) {
            throw $this->createNotFoundException();
        }

        return $date->setTime(12, 0);
    }
}
