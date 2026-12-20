<?php

declare(strict_types=1);

namespace Cms89\Directory\UI\Http;

use Cms89\Cms\Forms\Contracts\ClientNetwork;
use Cms89\Cms\Identity\Contracts\ActiveAccounts;
use Cms89\Cms\Identity\Contracts\CurrentIdentity;
use Cms89\Cms\Identity\Contracts\InvitedAccountRegistration;
use Cms89\Cms\Plugins\Contracts\PluginListContext;
use Cms89\Cms\Plugins\Contracts\PluginManager;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Directory\Application\AssignOwner;
use Cms89\Directory\Application\Catalogue;
use Cms89\Directory\Application\InvitationMailer;
use Cms89\Directory\Domain\DirectoryConflict;
use Cms89\Directory\Domain\Entries;
use Cms89\Directory\Domain\OwnershipInvitation;
use Cms89\Directory\Domain\OwnershipInvitations;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Target;
use Symfony\Component\Form\Extension\Core\Type\EmailType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\PasswordType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormFactoryInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Contracts\Translation\TranslatorInterface;

final class OwnershipInvitationController extends AbstractController
{
    private const array PRIVATE_HEADERS = ['Cache-Control' => 'private, no-store', 'Referrer-Policy' => 'no-referrer', 'X-Robots-Tag' => 'noindex'];

    public function __construct(
        private readonly OwnershipInvitations $invitations,
        private readonly AssignOwner $owners,
        private readonly ActiveAccounts $accounts,
        private readonly PluginManager $plugins,
        private readonly Catalogue $catalogue,
        private readonly TranslatorInterface $translations,
    ) {
    }

    #[IsGranted('ROLE_ADMIN')]
    #[Route('/admin/plugins/directory/{slug}/invite-owner', name: 'admin_directory_invite_owner', requirements: ['slug' => PublicDirectoryController::SLUG], methods: ['GET', 'POST'])]
    public function invite(
        Request $request,
        string $slug,
        Entries $entries,
        PluginListContext $list,
        InvitationMailer $mail,
        FormFactoryInterface $forms,
    ): Response {
        $entry = $entries->find($slug) ?? throw $this->createNotFoundException();
        $invitation = $this->invitations->forEntry($entry);
        $context = ['slug' => $slug] + $list->parameters();
        $form = $this->createFormBuilder(
            ['email' => $request->getSession()->remove('directory_invite_email:'.$slug) ?? $invitation?->email(), 'version' => (string) $entry->version()],
            ['csrf_token_id' => 'directory_invite:'.$entry->navigationId(), 'translation_domain' => false],
        )->add('email', EmailType::class, [
            'label' => $this->label('Owner email'), 'constraints' => [new Assert\NotBlank(), new Assert\Email(), new Assert\Length(max: 254)],
        ])->add('version', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/\A[1-9]\d{0,8}\z/')]])
            ->add('send', SubmitType::class, ['label' => $this->label('Send invitation')])
            ->getForm()->handleRequest($request);
        $revoke = $forms->createNamedBuilder('revoke_invitation', data: [
            'version' => (string) $entry->version(),
        ], options: ['csrf_token_id' => 'directory_invite_revoke:'.$entry->navigationId(), 'translation_domain' => false])
            ->add('version', HiddenType::class, ['constraints' => [new Assert\NotBlank(), new Assert\Regex('/\A[1-9]\d{0,8}\z/')]])
            ->getForm()->handleRequest($request);

        $status = $form->isSubmitted() || $revoke->isSubmitted() ? Response::HTTP_UNPROCESSABLE_ENTITY : Response::HTTP_OK;
        try {
            if ($revoke->isSubmitted() && $revoke->isValid()) {
                $this->owners->revoke($entry, (int) $revoke->get('version')->getData());
                $this->addFlash('success', $this->label('Ownership invitation revoked.'));

                return $this->redirectToRoute('admin_directory_invite_owner', $context, status: Response::HTTP_SEE_OTHER);
            }
            if ($form->isSubmitted() && $form->isValid()) {
                $address = $form->get('email')->getData();
                $previous = null === $invitation ? null : clone $invitation;
                $token = $this->owners->invite($entry, (int) $form->get('version')->getData(), $address);
                if (null !== $token) {
                    try {
                        $mail->send($entry, $address, $token, $this->catalogue->locale());
                    } catch (TransportExceptionInterface|\LogicException) {
                        $this->owners->revoke($entry, $entry->version(), $token, $previous);
                        // Revocation advances the entry version. Rebuild both forms from the saved state.
                        $request->getSession()->set('directory_invite_email:'.$slug, $address);
                        $this->addFlash('error', $this->label('The invitation could not be delivered. Try again after checking mail settings.'));

                        return $this->redirectToRoute('admin_directory_invite_owner', $context, status: Response::HTTP_SEE_OTHER);
                    }
                }
                $this->addFlash('success', $this->label(null === $token ? 'Existing account linked.' : 'Ownership invitation sent.'));

                return $this->redirectToRoute('admin_directory_edit', $context, status: Response::HTTP_SEE_OTHER);
            }
        } catch (DirectoryConflict) {
            $status = Response::HTTP_CONFLICT;
            ($revoke->isSubmitted() ? $revoke : $form)->addError(new FormError($this->label('The entry changed. Reload before editing again.')));
        } catch (UserFacingError $error) {
            $form->addError(new FormError($this->label($error->getMessage())));
        }

        return $this->render('@Cms89Directory/invite_owner.html.twig', [
            'entry' => $entry, 'pendingInvitation' => $invitation, 'inviteForm' => $form->createView(),
            'revokeForm' => $revoke->createView(), 'context' => $context, 'language' => $this->catalogue->locale(),
        ], new Response(status: $status, headers: self::PRIVATE_HEADERS));
    }

    #[Route('/directory/owner-invitation/{token}', name: 'directory_owner_invitation', requirements: ['token' => '[a-f0-9]{64}'], methods: ['GET', 'POST'])]
    public function claim(
        Request $request,
        #[\SensitiveParameter] string $token,
        CurrentIdentity $identity,
        InvitedAccountRegistration $registration,
        #[Target('account_registration.limiter')] RateLimiterFactoryInterface $limiter,
    ): Response {
        $invitation = $this->plugins->isEnabled('directory') ? $this->invitations->fromToken($token) : null;
        if (null === $invitation) {
            return $this->render('@Cms89Directory/claim_owner.html.twig', ['language' => $this->catalogue->locale()], new Response(status: Response::HTTP_NOT_FOUND, headers: self::PRIVATE_HEADERS));
        }
        $targetId = $this->accounts->idByEmail($invitation->email());
        $signedIn = $identity->id();
        $link = $this->generateUrl('directory_owner_invitation', ['token' => $token]);
        $status = Response::HTTP_OK;
        $mode = null !== $signedIn ? ($signedIn === $targetId ? 'claim' : 'mismatch') : (null === $targetId ? 'register' : 'login');
        $builder = $this->createFormBuilder(options: [
            'csrf_token_id' => 'directory_invitation:'.$mode.':'.hash('sha256', $token),
            'translation_domain' => false,
        ]);
        if ('register' === $mode) {
            $builder
                ->add('displayName', TextType::class, ['label' => $this->label('Display name'), 'constraints' => [new Assert\NotBlank(), new Assert\Length(max: 80)]])
                ->add('username', TextType::class, ['label' => $this->label('Username'), 'constraints' => [new Assert\NotBlank(), new Assert\Length(max: 40)]])
                ->add('password', PasswordType::class, ['label' => $this->label('Password'), 'attr' => ['autocomplete' => 'new-password'], 'constraints' => [new Assert\NotBlank(), new Assert\Length(min: 12, max: 4096)]]);
        }
        $form = in_array($mode, ['claim', 'register'], true) ? $builder->getForm()->handleRequest($request) : null;
        if ($request->isMethod('POST')) {
            $status = Response::HTTP_UNPROCESSABLE_ENTITY;
        }
        if (null !== $form && $form->isSubmitted() && $form->isValid()) {
            try {
                if (null !== $signedIn) {
                    $this->owners->accept($invitation->entry, $token, $signedIn);
                    $this->addFlash('success', $this->label('You can now manage this directory entry.'));

                    return $this->redirectToRoute('directory_edit', ['slug' => $invitation->entry->slug()], status: Response::HTTP_SEE_OTHER);
                }
                if (!$limiter->create(ClientNetwork::of($request))->consume()->isAccepted()) {
                    $status = Response::HTTP_TOO_MANY_REQUESTS;
                    throw new UserFacingError('Too many attempts. Please wait a while before trying again.');
                }
                $data = $form->getData();
                $this->owners->withValidInvitation(
                    $invitation->entry, $token,
                    static fn (OwnershipInvitation $verified) => $registration->registerInvited($verified->email(), $data['displayName'], $data['password'], $link, $data['username']),
                );
                $mode = 'verify';
                $form = null;
                $status = Response::HTTP_OK;
            } catch (DirectoryConflict) {
                $status = Response::HTTP_CONFLICT;
                $form->addError(new FormError($this->label('This ownership invitation is invalid or expired.')));
            } catch (UserFacingError $error) {
                $form->addError(new FormError($this->label($error->getMessage())));
            }
        }

        return $this->render('@Cms89Directory/claim_owner.html.twig', [
            'mode' => $mode, 'invitation' => $invitation, 'invitationForm' => $form?->createView(),
            'returnPath' => $link, 'language' => $this->catalogue->locale(),
        ], new Response(status: $status, headers: self::PRIVATE_HEADERS));
    }

    private function label(string $message): string
    {
        return $this->translations->trans($message, domain: 'directory', locale: $this->catalogue->locale());
    }
}
