import { Component, inject, OnInit } from '@angular/core';
import { FriendshipEventsService } from '../../../../core/services/events/friendship-events-service';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";
import { PrivateChatService } from '../../../../core/services/private-chat-service';

@Component({
  selector: 'app-message-bar',
  imports: [Base64ImagePipe],
  templateUrl: './message-bar.html',
  styleUrl: './message-bar.scss'
})
export class MessageBar implements OnInit{
  private friendshipsEventsService = inject(FriendshipEventsService);
  private privateChatService = inject(PrivateChatService);

  protected chatsResource = this.privateChatService.privateChatsResource;
  protected selectedFriendId = this.friendshipsEventsService.selectedFriend;

  ngOnInit() : void {
    this.chatsResource.reload();
  }

  selectFriend(id: number) : void {
    this.friendshipsEventsService.changeSelectedFriend(id);
  }

  switchToPrivateChat(chatId: number, user2Id: number) : void {
    this.selectFriend(user2Id);
    this.privateChatService.switchToPrivateChat(chatId, user2Id)
  }

}
