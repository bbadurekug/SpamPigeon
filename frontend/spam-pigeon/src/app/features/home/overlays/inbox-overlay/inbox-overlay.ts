import { Component, inject, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FriendshipInvitationViewModel, Invitations } from '../../../../core/services/invitations';
import { Auth } from '../../../../core/services/auth';
import { Observable, switchMap } from 'rxjs';

@Component({
  selector: 'app-inbox-overlay',
  imports: [AsyncPipe],
  templateUrl: './inbox-overlay.html',
  styleUrl: './inbox-overlay.scss'
})

export class InboxOverlay implements OnInit{
  userInvitationsIncoming = [];
  private invitationsService = inject(Invitations);
  private authService = inject(Auth);

  userInvitationsIncoming$: Observable<FriendshipInvitationViewModel[]> = this.invitationsService.userInvitationsIncoming$;

  ngOnInit() : void {
    const userId = this.authService.getUserId();
    this.invitationsService.getInvitationsIncoming(userId).subscribe();
  }

  acceptInvitationFrom(senderId : number) : void {

    const userId = this.authService.getUserId();

    this.invitationsService
    .approveInvitation(senderId, this.authService.getUserId())
    .subscribe({
      next: () => {
        this.invitationsService.getInvitationsIncoming(userId).subscribe();
      },
      error: err => {
        console.error(err);
      }
    });
  }

  rejectInvitationFrom(senderId: number) : void {
    console.log(senderId);
  }
}
