import { Component, inject, OnInit } from '@angular/core';
import { FriendshipEventsService } from '../../../../core/services/events/friendship-events-service';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";
import { PrivateChatService } from '../../../../core/services/private-chat-service';
import { PrivateChatMessageEvents } from '../../../../core/services/private-chat-message-events';

@Component({
  selector: 'app-message-bar',
  imports: [Base64ImagePipe],
  templateUrl: './message-bar.html',
  styleUrl: './message-bar.scss'
})
export class MessageBar implements OnInit{
  private privateChatService = inject(PrivateChatService);
  private privateChatEvents = inject(PrivateChatMessageEvents);

  protected chatsResource = this.privateChatService.privateChatsResource;
  protected selectedChatId = this.privateChatEvents.selectedChat;

  ngOnInit() : void {
    this.chatsResource.reload();
  }

  selectChatWith(friendId: number) : void {
    const chatId = this.privateChatService.getPrivateChatIdWith(friendId)
    this.privateChatEvents.changeSelectedChat(chatId);
  }

  switchToPrivateChat(chatId: number, user2Id: number) : void {
    this.selectChatWith(user2Id);
    this.privateChatService.switchToPrivateChat(chatId, user2Id)
  }

}
