<?php

declare(strict_types=1);

namespace Cms89\Directory\Application;

use Cms89\Cms\Identity\Contracts\ActiveAccounts;
use Cms89\Cms\Shared\Error\UserFacingError;
use Cms89\Directory\Domain\Entries;
use Cms89\Directory\Domain\Entry;
use Cms89\Directory\Domain\OwnershipInvitation;
use Cms89\Directory\Domain\OwnershipInvitations;

final readonly class AssignOwner
{
    public function __construct(
        private UnitOfWork $work,
        private ActiveAccounts $accounts,
        private OwnershipInvitations $invitations,
        private Entries $entries,
        private InvitationMailer $mailer,
    ) {
    }

    /** Return the token to deliver, or null when an existing account was linked. */
    public function invite(Entry $entry, int $version, string $email): ?string
    {
        return $this->work->run(function () use ($entry, $version, $email): ?string {
            $this->entries->lock($entry, $version);
            if (null !== $id = $this->accounts->idByEmail($email)) {
                $this->link($entry, $id);

                return null;
            }

            if (!$this->mailer->available()) {
                throw new UserFacingError('Configure email delivery and the site URL before sending invitations.');
            }

            $token = bin2hex(random_bytes(32));
            $expires = new \DateTimeImmutable('+7 days');
            $invitation = $this->invitations->forEntry($entry);
            if (null === $invitation) {
                $this->invitations->add(new OwnershipInvitation($entry, $email, $token, $expires));
            } else {
                $invitation->renew($email, $token, $expires);
            }
            $entry->touch();
            $this->entries->recordChange($entry);

            return $token;
        });
    }

    public function accept(Entry $entry, #[\SensitiveParameter] string $token, string $accountId): void
    {
        $this->withValidInvitation($entry, $token, function (OwnershipInvitation $invitation) use ($entry, $accountId): void {
            if ($accountId !== $this->accounts->idByEmail($invitation->email())) {
                throw new UserFacingError('The invitation is invalid for this account.');
            }

            $this->link($entry, $accountId);
        });
    }

    /** @param \Closure(OwnershipInvitation): void $action */
    public function withValidInvitation(Entry $entry, #[\SensitiveParameter] string $token, \Closure $action): void
    {
        $this->work->run(function () use ($entry, $token, $action): void {
            $this->entries->lock($entry);
            $invitation = $this->invitations->forEntry($entry);
            if (null === $invitation || !$invitation->matches($token, new \DateTimeImmutable())) {
                throw new UserFacingError('This ownership invitation is invalid or expired.');
            }
            $action($invitation);
        });
    }

    public function revoke(Entry $entry, int $version, #[\SensitiveParameter] ?string $token = null, ?OwnershipInvitation $previous = null): void
    {
        $this->work->run(function () use ($entry, $version, $token, $previous): void {
            // Failed delivery is tied to the exact token, even if the entry was edited meanwhile.
            $this->entries->lock($entry, null === $token ? $version : null);
            $invitation = $this->invitations->forEntry($entry);
            if (null !== $invitation && (null === $token || $invitation->matches($token, new \DateTimeImmutable()))) {
                if (null !== $previous && $previous->email() === $invitation->email()) {
                    $invitation->restoreDelivery($previous);
                } else {
                    $this->invitations->remove($invitation);
                }
                $entry->touch();
                $this->entries->recordChange($entry);
            }
        });
    }

    private function link(Entry $entry, string $id): void
    {
        $entry->administer($id, $entry->published());
        $entry->touch();
        $this->entries->recordChange($entry);
        $this->invitations->revoke($entry);
    }
}
