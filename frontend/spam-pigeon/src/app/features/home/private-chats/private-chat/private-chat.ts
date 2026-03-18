import { afterEveryRender, Component, computed, effect, ElementRef, inject, model, signal, viewChild, ViewChild } from '@angular/core';
import { PrivateChatMessage, PrivateChatService } from '../../../../core/services/private-chat-service';
import { User, UserService } from '../../../../core/services/user';
import { DatePipe } from '@angular/common';
import { Auth } from '../../../../core/services/auth';
import { InitialMessagePrivateChat } from "../../shared/initial-message-private-chat/initial-message-private-chat";
import { ChatterInfo } from "../../shared/chatter-info/chatter-info";
import { ChatTopBar, ChatTopBarAction } from "../../shared/chat-top-bar/chat-top-bar";
import { MessageSendBar } from "../../shared/message-send-bar/message-send-bar";
import { SingleMessage } from "../../shared/single-message/single-message";

@Component({
  selector: 'app-private-chat',
  imports: [ DatePipe, InitialMessagePrivateChat, ChatterInfo, ChatTopBar, MessageSendBar, SingleMessage],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss'
})

export class PrivateChat {

  @ViewChild('messageChatHistory') private messageChatHistory! : ElementRef;

  private privateChatService = inject(PrivateChatService);
  private userService = inject(UserService);
  private authService = inject(Auth);

  protected topBarActions : ChatTopBarAction[] = [
    {
      label: 'Rozpocznij rozmowe głosową',
      icon: 'call',
      logic: () => {}
    },
    {
      label: 'Rozpocznij rozmowe wideo',
      icon: 'videocam',
      logic: () => {}
    },
    {
      label: 'Schowaj/pokaż informację o użytkowniku',
      icon: 'person',
      logic: () => this.changeChatterInfoStatus()
    }
  ];

  changeChatterInfoStatus() : void {
    this.chatterInfoStatus.update(status => !status);
  }

  protected editingMessageId = model<number | null>(null);
  protected replyingToMessageId = model<number | null>(null);
  protected isReplying = model<boolean>(false);
  protected chatterInfoStatus = model<boolean>(true);

  constructor() {
    afterEveryRender(() => {
      this.scrollToBottom();
    });
  }

  private scrollToBottom() : void {
    const div = this.messageChatHistory.nativeElement;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

  protected localUserId = this.authService.getUserId();

  private user1Id = this.privateChatService.user1Id;
  private user2Id = this.privateChatService.user2Id;
  private chatMode = this.privateChatService.chatMode;

  protected user1Resource = this.userService.userDataResource(this.user1Id);
  protected user2Resource = this.userService.userDataResource(this.user2Id);

  protected user1MessagesResource = this.privateChatService.privateChatMessagesResource(this.user1Id);
  protected user2MessagesResource = this.privateChatService.privateChatMessagesResource(this.user2Id);

  chatUsers = computed<Map<number, User>>(() => {
    if(!this.user1Resource && !this.user2Resource) return new Map();

    const users = [this.user1Resource.value(), this.user2Resource.value()]

    return new Map(users?.map(user => [user?.id, user]));
  });

  chatter = computed<User | undefined>(() => {
    const chatterId = Array.from(this.chatUsers().keys()).find(k => k !== this.localUserId);
    if (!chatterId) return undefined;
    
    return this.chatUsers().get(chatterId);
  });

  replyingToUser = computed<User | undefined>(() => {
    const messageId = this.replyingToMessageId();
    if (!messageId) return undefined;
    
    const authorId = this.messages().find(m => m.id === messageId)?.authorId;
    return authorId ? this.chatUsers().get(authorId) : undefined;
  });
  
  //TODO poprawic przy wprowadzaniu signalR

  private messagesCache : PrivateChatMessage[] = [];

  messages = computed<PrivateChatMessage[]>(() => {
    const mode = this.chatMode();

    if (!mode || mode.kind == 'new') {
      return []
    }

    const user1Messages = this.user1MessagesResource.value();
    const user2Messages = this.user2MessagesResource.value();

    if (user1Messages === undefined || user2Messages === undefined) {
      return this.messagesCache;
    }

    const allMessages = [...user1Messages, ...user2Messages]
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateA - dateB;
      });

    this.messagesCache = allMessages;

    return allMessages;
  });

  shouldSeparate(id : number) : boolean {

    const messages = this.messages();

    if (!messages) return false;

    const messageIndex = messages.findIndex(m => m.id === id);

    if (messageIndex === -1) return false;
    if (messageIndex === 0) return true;

    const currentDate = new Date(messages[messageIndex].createdAt);
    const previousDate = new Date(messages[messageIndex-1].createdAt);

    if (currentDate.toLocaleDateString() !== previousDate.toLocaleDateString()) return true;

    return false;
  }

  shouldRepeat(id : number) : boolean {
    const messages = this.messages();

    if (!messages) return false;

    if (this.shouldSeparate(id)) return false;

    const messageIndex = messages.findIndex(m => m.id === id);

    if (messageIndex === -1 || messageIndex === 0) return false;

    if (messages[messageIndex].replyToMessageId !== 0 && messages[messageIndex].replyToMessageId !== null) return false;

    const currentAuthor = messages[messageIndex].authorId;
    const previousAuthor = messages[messageIndex-1].authorId;

    const fiveMinutesInMs = 5 * 60 * 1000;
    const currentDate = new Date(messages[messageIndex].createdAt).getTime();
    const previousDate = new Date(messages[messageIndex-1].createdAt).getTime();

    if (currentAuthor === previousAuthor && currentDate - previousDate < fiveMinutesInMs) return true;

    return false;
  }

  sendMessage(content : string) : void {
    if (!content) return;

    const mode = this.chatMode();
    if (!mode) return;

    if (mode.kind === 'new') {
      this.privateChatService
        .createPrivateChat(mode.userId, content)
        ?.subscribe(chatId => {
          this.chatMode.set({ kind: 'existing', chatId });
          this.privateChatService.switchToPrivateChat(chatId, mode.userId);
        });
    } else {
      this.privateChatService
      .sendPrivateChatMessage(this.localUserId!, content, this.isReplying() ? this.replyingToMessageId() : null) //TODO change when replying logic moved to single message
      .subscribe(() => {this.replyingToMessageId.set(null)});
    }
  }

  updateMessage(content : string) : void {
    const editedMessage = this.messages().find(m => m.id === this.editingMessageId());

    if(content != '' && editedMessage && content.trim() != editedMessage?.content){
      this.privateChatService.updatePrivateChatMessage(this.editingMessageId()!, content, editedMessage.replyToMessageId ?? null)
        .subscribe(() => {
          this.editingMessageId.set(null);
        });
    }
  }

  deleteMessage(id : number) : void {
    this.privateChatService.deletePrivateChatMessage(id).subscribe();
  }

  replyingToMessageExists(message : PrivateChatMessage) : boolean {
    const replyedToMessage = this.messages().find(m => m.id === message.id);
    return replyedToMessage != undefined;
  }

  protected getReplyingToMessage(message : PrivateChatMessage) : PrivateChatMessage | undefined {
    if (message.replyToMessageId === null && !this.replyingToMessageExists(message)) return undefined;

    return this.messages().find(m => m.id === message.replyToMessageId);
  }

  protected getReplyingToMessageAuthor(message : PrivateChatMessage) : User | undefined {
    if (message.replyToMessageId === null || !this.replyingToMessageExists(message)) return undefined;

    const replyingToMessage = this.messages().find(m => m.id === message.replyToMessageId);

    if (replyingToMessage === undefined) return undefined;

    return this.chatUsers().get(replyingToMessage.authorId);
  }

}
