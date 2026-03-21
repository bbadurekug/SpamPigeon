import { Component, inject } from '@angular/core';
import { FriendshipsService } from '../../../../core/services/friendships';
import { FriendshipItemComponent } from "./friendship-item-component/friendship-item-component";
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PrivateChatService } from '../../../../core/services/private-chat-service';

@Component({
  selector: 'app-friends-view',
  imports: [MatProgressSpinnerModule, FriendshipItemComponent],
  templateUrl: './friends-view.html',
  styleUrl: './friends-view.scss',
})
export class FriendsView {
  private friendshipService = inject(FriendshipsService);
  private privateChatsService = inject(PrivateChatService);
  protected friendshipsResource = this.friendshipService.friendshipsResource;

  optsOverlayOpen = false;

  ngOnInit(): void {
    this.friendshipsResource.reload();
  }

  onDeleteFriend(friendId: number) {
    this.friendshipService.deleteFriend(friendId).subscribe();
  }

  onNavigateToPrivateChat(friendId: number) {
    this.privateChatsService.openOrCreateChatWith(friendId);
  }


}
