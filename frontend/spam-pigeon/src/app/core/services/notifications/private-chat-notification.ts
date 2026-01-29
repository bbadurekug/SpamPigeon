import { inject, Injectable } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { Auth } from '../auth';
import { NotificationService } from '../notification-service';
import { UserViewModelService } from '../user-view-model-service';
import { PrivateChatMessageEvents } from '../private-chat-message-events';
import { PrivateChatService } from '../private-chat-service';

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

export class PrivateChatNotification {
  
  private signalR = inject(SignalrService);
  private auth = inject(Auth);
  private notification = inject(NotificationService);
  private userService = inject(UserViewModelService);
  private privateChatService = inject(PrivateChatService);
  private events = inject(PrivateChatMessageEvents);
  
  constructor() {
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
      (data) => this.events.notifyChanged()
    );
  }
  
  private handleMessageCreation(data: PrivateChatMessageCreated) {
    console.log(data);

    const userId = this.auth.getUserId();

    if (!userId) return;

    const privateChats = this.privateChatService.privateChatsResource.value();

    if (!privateChats) return;

    if (!privateChats.find(pc => pc.id === data.privateChatId)) return;

    this.events.notifyChanged();
    
    if (data.privateChatId !== this.privateChatService.chatId()){
      this.userService.getUser(data.authorId).subscribe(user => {
        this.notification.show({
          title: 'Nowa wiadomość',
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
    console.log(data);

    if (data.privateChatId !== this.privateChatService.chatId()) return;
    
    this.events.notifyChanged();
  }
}
