import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FriendshipViewModel } from '../../../../../core/services/friendships';
import { IonIcon } from '@ionic/angular/standalone';
import { OverlayModule } from '@angular/cdk/overlay';
import { Base64ImagePipe } from "../../../../../shared/pipes/base64-image-pipe";

@Component({
  selector: 'app-friendship-item-component',
  imports: [IonIcon, OverlayModule, Base64ImagePipe],
  templateUrl: './friendship-item-component.html',
  styleUrl: './friendship-item-component.scss'
})
export class FriendshipItemComponent {
  @Input({ required: true }) friendship!: FriendshipViewModel;
  @Output() deleteFriend = new EventEmitter<number>();
  @Output() switchChat = new EventEmitter<number>();

  optsOverlayOpen = false;

  toggleOptsOverlay() {
    this.optsOverlayOpen = !this.optsOverlayOpen;
  }

  closeOptsOverlay() {
    this.optsOverlayOpen = false;
  }

  onDeleteFriendClick() {
    this.deleteFriend.emit(this.friendship.user.id);
    this.optsOverlayOpen = false;
  }

  onNavigateToPrivateChatClick() {
    this.switchChat.emit(this.friendship.user.id);
  }
}
