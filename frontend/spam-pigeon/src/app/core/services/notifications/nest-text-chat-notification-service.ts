import { inject, Injectable } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { Auth } from '../auth';
import { NotificationService } from '../notification-service';
import { UserViewModelService } from '../user-view-model-service';
import { NestTextChatMessageEvents } from '../events/nest-text-chat-message-events';
import { NestTextChatMessage, NestTextChatMessageFile, NestTextChatService } from '../nest-text-chat-service';
import { forkJoin, take } from 'rxjs';
import { NestsEventsService } from '../events/nests-events-service';
import { Nests } from '../nests';

export interface INestTextChannelListAltered {
  nestId : number,
  name : string
}

export interface NestTextChannelDeleted {
  textChatOldId : number
}

export interface NestUserMessageCreated {
  id : number,
  channelId : number,
  authorId : number,
  content : string,
  createdAt : string,
  editedAt : string | null,
  replyToMessageId : number | null,
  files: NestTextChatMessageFile[]
}
  
export interface NestUserMessageUpdated {
  id : number,
  channelId : number,
  authorId : number,
  content : string,
  createdAt : string,
  editedAt : string | null,
  replyToMessageId : number | null,
  files: NestTextChatMessageFile[]
}
  
export interface NestUserMessageDeleted {
  messageOldId : number
}
  
@Injectable({
  providedIn: 'root',
})

export class NestTextChatNotificationService {
  
  private signalR = inject(SignalrService);
  private auth = inject(Auth);
  private notification = inject(NotificationService);
  private userService = inject(UserViewModelService);
  private nestTextChatService = inject(NestTextChatService);
  private nestsService = inject(Nests);
  private events = inject(NestTextChatMessageEvents);
  private nestEvents = inject(NestsEventsService);

  protected nestResource = this.nestsService.nestResource;
  
  constructor() {
    this.signalR.on<INestTextChannelListAltered>(
      'NestTextChannelCreated',
      (data) => this.refreshTextChannelList(data)
    );
    this.signalR.on<INestTextChannelListAltered>(
      'NestTextChannelUpdated',
      (data) => this.refreshTextChannelList(data)
    );
    this.signalR.on<INestTextChannelListAltered>(
      'NestTextChannelDeleted',
      (data) => this.nestResource.reload()
    );
    this.signalR.on<NestUserMessageCreated>(
      'NestUserMessageCreated',
      (data) => this.handleMessageCreation(data)
    );
    this.signalR.on<NestUserMessageUpdated>(
      'NestUserMessageUpdated',
      (data) => this.handleMessageUpdate(data)
    );
    this.signalR.on<NestUserMessageDeleted>(
      'NestUserMessageDeleted',
      (data) => this.handleMessageDeleted(data)
    );
  }

  private refreshTextChannelList(data: INestTextChannelListAltered) {
    const userId = this.auth.getUserId();

    if (!userId) return;

    if (this.nestEvents.selectedNest() != data.nestId) return;

    this.nestResource.reload();
  }
  
  private handleMessageCreation(data: NestUserMessageCreated) {
    if(data.channelId !== this.nestEvents.selectedChannel()) return;
    
    const newMessage: NestTextChatMessage = { ...data };
    this.events.addMessage(newMessage);
    
    if (data.channelId != this.nestEvents.selectedChannel()){
      forkJoin({
        channel: this.nestTextChatService.nestTextChatResource(data.channelId).pipe(take(1)),
        user: this.userService.getUser(data.authorId).pipe(take(1))
      }).subscribe({
        next: ({ channel, user }) => {
          this.notification.show({
            title: `${user.displayedName} (${channel.name}, kanał tekstowy)`,
            message: data.content,
            imageData: user.imageData,
            actions: [
              { label: 'Przejdź do wiadomości', action: () => this.nestTextChatService.switchToTextChat(channel.nestId, channel.id) }
            ]
          });
        },
      });
    }
  }
  
  private handleMessageUpdate(data: NestUserMessageUpdated) {
    if (data.channelId !== this.nestEvents.selectedChannel()) return;
    
    this.events.updateMessage(data);
  }

  private handleMessageDeleted(data: NestUserMessageDeleted) {
    this.events.deleteMessage(data.messageOldId);
  }
}
