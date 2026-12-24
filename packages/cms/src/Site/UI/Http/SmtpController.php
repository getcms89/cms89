<?php

declare(strict_types=1);

namespace Cms89\Cms\Site\UI\Http;

use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Cms\Site\Application\SiteEmail;
use Cms89\Cms\Site\UI\Form\SmtpType;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\Form\ClickableInterface;
use Symfony\Component\Form\FormError;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsCsrfTokenValid;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
final class SmtpController extends AbstractController
{
    #[Route('/admin/site/email', name: 'admin_site_email', methods: ['GET', 'POST'])]
    public function settings(Request $request, SiteEmail $mail): Response
    {
        $recipient = $this->getUser()->getUserIdentifier();
        $saved = null;
        $error = null;
        $tested = false;
        try {
            $saved = $mail->settings();
        } catch (UserFacingError $e) {
            $error = $e->getMessage();
        }
        $form = $this->createForm(SmtpType::class, $saved ?? ['port' => 465]);
        $form->handleRequest($request);
        if ($form->isSubmitted() && $form->isValid()) {
            try {
                $test = $form->get('test');
                $save = $form->get('save');
                if ($test instanceof ClickableInterface && $test->isClicked()) {
                    $mail->test($form->getData(), $recipient);
                    $tested = true;
                } elseif ($save instanceof ClickableInterface && $save->isClicked()) {
                    $mail->save($form->getData());
                    $this->addFlash('success', 'SMTP settings saved.');

                    return $this->redirectToRoute('admin_site_email', status: 303);
                }
            } catch (UserFacingError $e) {
                $form->addError(new FormError($e->getMessage()));
            }
        }

        return $this->render('@site/email.html.twig', [
            'form' => $form, 'configured' => null !== $saved, 'error' => $error,
            'recipient' => $recipient, 'tested' => $tested,
        ], new Response(status: $form->isSubmitted() && !$tested ? 422 : 200, headers: ['Cache-Control' => 'no-store']));
    }

    #[Route('/admin/site/email/remove', name: 'admin_site_email_remove', methods: ['POST'])]
    #[IsCsrfTokenValid('remove_smtp', tokenKey: '_token')]
    public function remove(SiteEmail $mail): Response
    {
        try {
            $mail->clear();
            $this->addFlash('success', 'SMTP settings removed. The server configuration applies again.');
        } catch (UserFacingError $e) {
            $this->addFlash('error', $e->getMessage());
        }

        return $this->redirectToRoute('admin_site_email', status: 303);
    }
}
