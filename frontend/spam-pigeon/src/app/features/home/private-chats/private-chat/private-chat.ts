import { afterEveryRender, Component, computed, effect, ElementRef, inject, model, signal, viewChild, ViewChild } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";
import { PrivateChatMessage, PrivateChatService } from '../../../../core/services/private-chat-service';
import { UserService } from '../../../../core/services/user';
import { DatePipe } from '@angular/common';
import { Auth } from '../../../../core/services/auth';
import { FormsModule } from '@angular/forms';
import { Nests } from '../../../../core/services/nests';
import { Base64ImagePipe } from '../../../../shared/pipes/base64-image-pipe';
import { InitialMessagePrivateChat } from "../../shared/initial-message-private-chat/initial-message-private-chat";
import { ChatterInfo } from "../../shared/chatter-info/chatter-info";
import { ChatTopBar, ChatTopBarAction } from "../../shared/chat-top-bar/chat-top-bar";

@Component({
  selector: 'app-private-chat',
  imports: [IonIcon, DatePipe, FormsModule, Base64ImagePipe, InitialMessagePrivateChat, ChatterInfo, ChatTopBar],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss'
})

export class PrivateChat {

  @ViewChild('messageChatHistory') private messageChatHistory! : ElementRef;
  @ViewChild('messageInput') private messageInput! : ElementRef;

  private messageEditInput = viewChild<ElementRef>('messageEditInput');

  messageContent = model('');
  messageEditContent = model('');
  editingMessageId = signal<number | null>(null);
  replyingMessageId = signal<number | null>(null);
  chatterInfoStatus = signal<boolean>(true);

  private privateChatService = inject(PrivateChatService);
  private userService = inject(UserService);
  private authService = inject(Auth);
  private nestService = inject(Nests);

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

  constructor() {

    afterEveryRender(() => {
      this.scrollToBottom();
    })

    effect(() => {
      const input = this.messageEditInput();

      if (input) {
        input.nativeElement.focus();
      }
    })
  }

  localUserId = this.authService.getUserId();

  private user1Id = this.privateChatService.user1Id;
  private user2Id = this.privateChatService.user2Id;
  private chatMode = this.privateChatService.chatMode;

  user1MessagesResource = this.privateChatService.privateChatMessagesResource(this.user1Id);
  user2MessagesResource = this.privateChatService.privateChatMessagesResource(this.user2Id);

  chatter = computed<number | null>(() => {
    if (this.user1Id() == null || this.user2Id() == null) return null;

    return this.localUserId == this.user1Id() ? this.user2Id() : this.user1Id();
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

  localUserResource = this.userService.userDataResource(() => this.localUserId!);
  chatterResource = this.userService.userDataResource(this.chatter);

  localUserNestsResource = this.nestService.nestsResource;

  commonNests = computed(() => {

    const nests = this.localUserNestsResource.value();

    if (!nests) return [];

    return nests.filter(nest =>
      nest.members.some(member => member.userId == this.chatter())
    );
  });

  private scrollToBottom() : void {
    const div = this.messageChatHistory.nativeElement;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

  changeChatterInfoStatus() : void {
    this.chatterInfoStatus.update(status => !status);
  }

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

  sendMessage() : void {
    const content = this.messageContent();

    if (!content) return;

    const mode = this.chatMode();
    if (!mode) return;

    if (mode.kind === 'new') {
      this.privateChatService
        .createPrivateChat(mode.userId, content)
        ?.subscribe(chatId => {
          this.chatMode.set({ kind: 'existing', chatId });
          this.privateChatService.switchToPrivateChat(chatId, mode.userId);
          this.messageContent.set('');
        });
    } else {
      this.privateChatService
      .sendPrivateChatMessage(this.localUserId!, content, null)
      .subscribe(() => this.messageContent.set(''));
    }
  }

  setEditingMessage(messageId : number, content : string) : void {
    this.editingMessageId.set(messageId);
    this.messageEditContent.set(content);
  }

  closeEdit() : void {
    this.editingMessageId.set(null);
  }

  updateMessage() : void {
    const editedMessage = this.messages().find(m => m.id === this.editingMessageId());

    if(this.messageEditContent() != '' && editedMessage && this.messageEditContent().trim() != editedMessage?.content){
      this.privateChatService.updatePrivateChatMessage(this.editingMessageId()!, this.messageEditContent(), editedMessage.replyToMessageId ?? null)
        .subscribe(() => {
          this.messageEditContent.set('');
          this.editingMessageId.set(null);
        });
    } else {
      this.closeEdit();
    }
  }

  deleteMessage(id : number) : void {
    this.privateChatService.deletePrivateChatMessage(id).subscribe();
  }

  replyToMessage(messageId : number) : void {
    this.replyingMessageId.set(messageId);
    this.messageInput.nativeElement.focus();
  }

  sendReplyMessage() : void {
    if(this.messageContent() != '') {
      this.privateChatService.sendPrivateChatMessage(this.localUserId!, this.messageContent(), this.replyingMessageId())
        .subscribe(() => {
            this.messageContent.set('');
            this.replyingMessageId.set(null);
        });
    }
  }

  replyingToMessageExists(id : number) : boolean {
    const replyedToMessage = this.messages().find(m => m.id === id);
    return replyedToMessage != undefined;
  }

  getReplyedToMessagePicture(id : number) : string {
    const replyedToMessage = this.messages().find(m => m.id === id);
    const replyedToUser = replyedToMessage?.authorId;
    return replyedToUser === this.localUserId ? this.localUserResource.value()?.imageData! : this.chatterResource.value()?.imageData!;
  }

  getReplyedToMessageNickname(id : number) : string {
    const replyedToMessage = this.messages().find(m => m.id === id);
    const replyedToUser = replyedToMessage?.authorId;
    return replyedToUser === this.localUserId ? this.localUserResource.value()?.displayedName! : this.chatterResource.value()?.displayedName!;
  }

  getReplyedToMessageContent(id : number) : string {
    const replyedToMessage = this.messages().find(m => m.id === id);
    return replyedToMessage?.content!;
  }

  cancelReplying() : void {
    this.replyingMessageId.set(null);
  }
}
