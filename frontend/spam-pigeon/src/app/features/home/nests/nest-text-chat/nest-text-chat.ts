import { Component, computed, inject, signal } from '@angular/core';
import { NestTextChatMessage, NestTextChatService } from '../../../../core/services/nest-text-chat-service';

@Component({
  selector: 'app-nest-text-chat',
  imports: [],
  templateUrl: './nest-text-chat.html',
  styleUrl: './nest-text-chat.scss'
})
export class NestTextChat {

  private nestTextChatService = inject(NestTextChatService);

  chatId = this.nestTextChatService.chatId;
  nestUsers = this.nestTextChatService.nestUsers;

  //TODO poprawic przy wprowadzaniu signalR

  private messagesCache : NestTextChatMessage[] = [];

  messages = computed<NestTextChatMessage[]>(() => {

    if (this.chatId() == null) return this.messagesCache;

    const nestMessages = this.nestTextChatService.nestTextChatMessagesResource.value();

    if (nestMessages === undefined || nestMessages === null) {
      return this.messagesCache;
    }

    this.messagesCache = nestMessages;

    return nestMessages;
  });

}
