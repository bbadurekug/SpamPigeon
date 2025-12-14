import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FriendshipInvitationViewModel, Invitations } from '../../../../core/services/invitations';
import { Auth } from '../../../../core/services/auth';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-inbox-overlay',
  imports: [AsyncPipe],
  templateUrl: './inbox-overlay.html',
  styleUrl: './inbox-overlay.scss'
})
export class InboxOverlay {
  userInvitationsIncoming = [];
  private invitationsService = inject(Invitations);
  private authService = inject(Auth);

  userInvitationsIncoming$: Observable<FriendshipInvitationViewModel[]> = this.invitationsService.userInvitationsIncoming$;

  ngOnInit() : void {
    const id = this.authService.getUserId();
    this.invitationsService.getInvitationsIncoming(id).subscribe();
  }

  acceptInvitationFrom(senderId : number) : void {
    console.log(senderId);
  }

  rejectInvitationFrom(senderId: number) : void {
    console.log(senderId);
  }
}
