import { Component, computed, inject, OnInit } from '@angular/core';
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";
import { PrivateChatService } from '../../../../core/services/private-chat-service';
import { PrivateChatMessageEvents } from '../../../../core/services/events/private-chat-message-events';
import { TopBarContent } from '../../../../core/services/top-bar-content';
import { PrivateChat } from '../../private-chat/private-chat';

@Component({
  selector: 'app-message-bar',
  imports: [Base64ImagePipe],
  templateUrl: './message-bar.html',
  styleUrl: './message-bar.scss'
})
export class MessageBar implements OnInit{
  private privateChatService = inject(PrivateChatService);
  private privateChatEvents = inject(PrivateChatMessageEvents);
  private topBarContentService = inject(TopBarContent);

  protected chatsResource = this.privateChatService.privateChatsResource;
  protected selectedChatId = this.privateChatEvents.selectedChat;

  private chatsCache : any = [];

  chats = computed<any>(() => {

    const chatsValue = this.chatsResource.value();

    if (chatsValue === undefined) {
      return this.chatsCache;
    }

    this.chatsCache = chatsValue;

    return chatsValue;
  });

  ngOnInit() : void {
    this.chatsResource.reload();
  }

  selectChatWith(friendId: number) : void {
    const chatId = this.privateChatService.getPrivateChatIdWith(friendId)
    this.privateChatEvents.changeSelectedChat(chatId);
    this.topBarContentService.updateTopBarMessage("Wiadomości prywatne");
  }

  switchToPrivateChat(chatId: number, user2Id: number) : void {
    this.selectChatWith(user2Id);
    this.privateChatService.switchToPrivateChat(chatId, user2Id)
    this.topBarContentService.updateTopBarMessage("Wiadomości prywatne");
  }

}
