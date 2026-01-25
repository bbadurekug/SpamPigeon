import { inject, Injectable, signal } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { Auth } from '../auth';
import { NotificationService } from '../notification-service';
import { UserViewModelService } from '../user-view-model-service';
import { FriendshipEventsService, FriendshipInvitationCreatedEvent } from '../events/friendship-events-service';
import { InvitationsService } from '../invitations';

@Injectable({
  providedIn: 'root',
})

export class FriendshipNotificationService {
  private signalR = inject(SignalrService);
  private auth = inject(Auth);
  private notification = inject(NotificationService);
  private userService = inject(UserViewModelService);
  private invitations = inject(InvitationsService);
  private events = inject(FriendshipEventsService);

  constructor() {
    this.signalR.on<FriendshipInvitationCreatedEvent>(
      'FriendshipInvitationCreated',
      (data) => this.handleInvitation(data)
    );
  }

  private handleInvitation(data: FriendshipInvitationCreatedEvent) {
    if (data.receiverId !== this.auth.getUserId()) return;

    this.events.notifyDataChange();

    this.userService.getUser(data.senderId).subscribe(user => {
      this.notification.show({
        title: 'Nowe zaproszenie',
        message: `${user.displayedName} chce Cię dodać do znajomych`,
        imageData: user.imageData,
        actions: [
          { label: 'Akceptuj', action: () => this.invitations.approveInvitation(user.id).subscribe() },
          { label: 'Odrzuć', action: () => this.invitations.rejectInvitation(user.id).subscribe() },
        ]
      });
    });
  }
}
