import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Invitations } from '../../../../core/services/invitations';
import { Auth } from '../../../../core/services/auth';

@Component({
  selector: 'app-inbox-overlay',
  imports: [],
  templateUrl: './inbox-overlay.html',
  styleUrl: './inbox-overlay.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class InboxOverlay implements OnInit{
  invitationsService = inject(Invitations);
  authService = inject(Auth);

  invitations = this.invitationsService.invitations;

  ngOnInit() : void {
    const userId = this.authService.getUserId();
    if (userId == null) return;
    this.invitationsService.fetchInvitationsIncoming(userId).subscribe();
  }

  acceptInvitationFrom(senderId : number) : void {
    const receiverId = this.authService.getUserId();
    if (receiverId == null) return;

    this.invitationsService
      .approveInvitation(senderId, receiverId)
      .subscribe();
  }

  rejectInvitationFrom(senderId: number) : void {
    console.log(senderId);
  }
}
