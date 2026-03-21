import { inject, Injectable } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { Auth } from '../auth';
import { NotificationService } from '../notification-service';
import { UserViewModelService } from '../user-view-model-service';
import { FriendshipEventsService } from '../events/friendship-events-service';
import { InvitationsService } from '../invitations';
import { FriendshipsService } from '../friendships';

export interface FriendshipInvitationCreatedEvent {
  senderId: number;
  receiverId: number;
  createdAt: string;
}

export interface FriendshipInvitationApprovedEvent {
  userId: number;
  friendId: number;
  createdAt: string;
}

export interface FriendshipInvitationDeletedEvent {
  senderId: number;
  receiverId: number;
}

export interface FriendshipDeletedEvent {
  userId: number;
  friendId: number;
}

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

  private friendshipService = inject(FriendshipsService);
  private friendshipsResource = this.friendshipService.friendshipsResource;

  constructor() {
    this.signalR.on<FriendshipInvitationCreatedEvent>(
      'FriendshipInvitationCreated',
      (data) => this.handleInvitation(data)
    );
    this.signalR.on<FriendshipInvitationApprovedEvent>(
      'FriendshipInvitationApproved',
      (data) => this.handleInvitationApproved(data)
    );
    this.signalR.on<FriendshipInvitationDeletedEvent>(
      'FriendshipInvitationDeleted',
      (data) => this.events.notifyDataChange()
    );
    this.signalR.on<FriendshipDeletedEvent>(
      'FriendshipDeleted',
      (data) => this.events.notifyDataChange()
    )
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

  private handleInvitationApproved(data: FriendshipInvitationApprovedEvent) {
    this.events.notifyDataChange();

    if (data.userId !== this.auth.getUserId()) return;

    this.friendshipsResource.reload();

    this.userService.getUser(data.friendId).subscribe(user => {
      this.notification.show({
        title: 'Zaakceptowane Twoje zaproszenie',
        message: `${user.displayedName} zaakceptował Twoje zaproszenie do znajomych!`,
        imageData: user.imageData,
        actions : [
          {label: 'OK', action: () => this.notification.dismiss()}
        ]
      })
    })
  }
}
