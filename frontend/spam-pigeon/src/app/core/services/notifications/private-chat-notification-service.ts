import { inject, Injectable } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { Auth } from '../auth';
import { NotificationService } from '../notification-service';
import { UserViewModelService } from '../user-view-model-service';
import { PrivateChatMessage, PrivateChatService } from '../private-chat-service';
import { PrivateChatMessageEvents } from '../events/private-chat-message-events';

export interface PrivateChatCreated {
  user1Id : number,
  user2Id : number,
  messages : PrivateChatMessage[]
}

export interface PrivateChatMessageCreated {
  id : number,
  privateChatId : number,
  authorId : number,
  content : string,
  createdAt : string,
  editedAt : string | null,
  replyToMessageId : number | null
}
  
export interface PrivateChatMessageUpdated {
  id : number,
  privateChatId : number,
  authorId : number,
  content : string,
  createdAt : string,
  editedAt : string | null,
  replyToMessageId : number | null
}
  
export interface PrivateChatMessageDeleted {
  messageOldId : number
}
  
@Injectable({
  providedIn: 'root',
})

export class PrivateChatNotificationService {
  
  private signalR = inject(SignalrService);
  private auth = inject(Auth);
  private notification = inject(NotificationService);
  private userService = inject(UserViewModelService);
  private privateChatService = inject(PrivateChatService);
  private events = inject(PrivateChatMessageEvents);
  
  constructor() {
    this.signalR.on<PrivateChatCreated>(
      'PrivateChatCreated',
      (data) => this.handlePrivateChatCreation(data)
    );
    this.signalR.on<PrivateChatMessageCreated>(
      'PrivateChatMessageCreated',
      (data) => this.handleMessageCreation(data)
    );
    this.signalR.on<PrivateChatMessageUpdated>(
      'PrivateChatMessageUpdated',
      (data) => this.handleMessageUpdate(data)
    );
    this.signalR.on<PrivateChatMessageDeleted>(
      'PrivateChatMessageDeleted',
      (data) => this.handleMessageDeleted(data)
    );
  }

  private handlePrivateChatCreation(data: PrivateChatCreated) {
    const userId = this.auth.getUserId();

    if (!userId) return;

    if (data.user1Id != userId && data.user2Id != userId) return;

    this.events.notifyChanged();

    const authorId = data.messages[0].authorId;
    const messageContent = data.messages[0].content;

    if (authorId != userId){
      this.userService.getUser(authorId).subscribe(user => {
        this.notification.show({
          title: user.displayedName,
          message: `${messageContent}`,
          imageData: user.imageData,
          actions: [
            { label: 'Przejdź do czatu', action: () => this.privateChatService.openOrCreateChatWith(authorId) }
          ]
        });
      });
    }
  }
  
  private handleMessageCreation(data: PrivateChatMessageCreated) {
    const userId = this.auth.getUserId();

    if (!userId) return;

    const privateChats = this.privateChatService.privateChatsResource.value();

    if (!privateChats) return;

    if (!privateChats.find(pc => pc.id === data.privateChatId)) return;

    const newMessage: PrivateChatMessage = { ...data };
    this.events.addMessage(newMessage);
    
    if (data.privateChatId != this.privateChatService.chatId()){
      this.userService.getUser(data.authorId).subscribe(user => {
        this.notification.show({
          title: user.displayedName,
          message: `${data.content}`,
          imageData: user.imageData,
          actions: [
            { label: 'Przejdź do czatu', action: () => this.privateChatService.openOrCreateChatWith(data.authorId) }
          ]
        });
      });
    }
  }
  
  private handleMessageUpdate(data: PrivateChatMessageUpdated) {
    if (data.privateChatId !== this.privateChatService.chatId()) return;
    
    this.events.updateMessage(data);
  }

  private handleMessageDeleted(data: PrivateChatMessageDeleted) {
    this.events.deleteMessage(data.messageOldId);
  }
}
