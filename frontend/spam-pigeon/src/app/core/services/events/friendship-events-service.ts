import { inject, Injectable, signal } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { Auth } from '../auth';
import { NotificationService } from '../notification-service';
import { UserViewModelService } from '../user-view-model-service';


export interface FriendshipInvitationCreatedEvent {
  senderId: number;
  receiverId: number;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class FriendshipEventsService {

  private _version = signal(0);
  private _selectedFriend = signal<number | null>(null);

  readonly version = this._version.asReadonly();
  readonly selectedFriend = this._selectedFriend.asReadonly();

  notifyDataChange() {
    this._version.update(v => v + 1);
  }

  changeSelectedFriend(id: number | null) {
    this._selectedFriend.set(id);
  }
}
