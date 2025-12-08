import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FriendshipInvitationIncoming, Invitations } from '../../../../core/services/invitations';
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

  userInvitationsIncoming$: Observable<FriendshipInvitationIncoming[]> = this.invitationsService.userInvitationsIncoming$;

  ngOnInit() : void {
    const id = this.authService.getUserId();
    this.invitationsService.getInvitationsIncoming(id).subscribe();
  }
}
