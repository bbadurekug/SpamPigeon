import { afterEveryRender, Component, computed, effect, ElementRef, inject, model, signal, ViewChild, viewChild } from '@angular/core';
import { NestTextChatMessage, NestTextChatService } from '../../../../core/services/nest-text-chat-service';
import { DatePipe } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Base64ImagePipe } from '../../../../shared/pipes/base64-image-pipe';
import { Auth } from '../../../../core/services/auth';
import { Nests, NestUserViewModel } from '../../../../core/services/nests';
import { PrivateChatService } from '../../../../core/services/private-chat-service';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';

@Component({
  selector: 'app-nest-text-chat',
  imports: [IonIcon, DatePipe, FormsModule, Base64ImagePipe],
  templateUrl: './nest-text-chat.html',
  styleUrl: './nest-text-chat.scss'
})
export class NestTextChat {

  @ViewChild('messageChatHistory') private messageChatHistory! : ElementRef;
  @ViewChild('messageInput') private messageInput! : ElementRef;

  private messageEditInput = viewChild<ElementRef>('messageEditInput');

  protected membersListStatus = signal<boolean>(true);

  private nestTextChatService = inject(NestTextChatService);
  private nestEventsService = inject(NestsEventsService);
  private authService = inject(Auth);
  private nestsService = inject(Nests);
  private privateChatService = inject(PrivateChatService);

  localUserId = this.authService.getUserId();

  messageContent = model('');
  messageEditContent = model('');
  replyingMessageId = signal<number | null>(null);
  editingMessageId = signal<number | null>(null);
  nestResource = this.nestsService.nestResource;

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

  private scrollToBottom() : void {
    const div = this.messageChatHistory.nativeElement;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

  //TODO poprawic przy wprowadzaniu signalR

  private messagesCache : NestTextChatMessage[] = [];

  messages = computed<NestTextChatMessage[]>(() => {
    const nestMessages = this.nestTextChatService.nestTextChatMessagesResource.value();

    if (nestMessages === undefined || nestMessages === null) {
      return this.messagesCache;
    }

    this.messagesCache = nestMessages;

    return nestMessages;
  });

  nestUsersMap = computed<Map<number, NestUserViewModel>>(() => {
    const nestUsersList = this.nestResource.value()?.members;

    return new Map(nestUsersList?.map(nestUser => [nestUser.userId, nestUser]));
  });

  textChannelName = computed<string>(() => {
    return this.nestResource.value()?.textChannels.find(t => t.id == this.nestEventsService.selectedTextChannel())?.name!;
  });

  changeMembersListStatus() : void {
    this.membersListStatus.update(status => !status);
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

  replyingToMessageExists(id : number) : boolean {
    const replyedToMessage = this.messages().find(m => m.id === id);
    return replyedToMessage != undefined;
  }

  getReplyedToMessagePicture(id : number) : string {
    const replyedToMessage = this.messages().find(m => m.id === id);
    const replyedToUser = replyedToMessage?.authorId;
    return this.nestUsersMap().get(replyedToUser!)?.imageData!;
  }

  getReplyedToMessageNickname(id : number) : string {
    const replyedToMessage = this.messages().find(m => m.id === id);
    const replyedToUser = replyedToMessage?.authorId;
    return this.nestUsersMap().get(replyedToUser!)?.displayedName!;
  }

  getReplyedToMessageContent(id : number) : string {
    const replyedToMessage = this.messages().find(m => m.id === id);
    return replyedToMessage?.content!;
  }

  replyToMessage(messageId: number) : void {
    this.replyingMessageId.set(messageId);
    this.messageInput.nativeElement.focus();
  }

  cancelReplying() : void {
    this.replyingMessageId.set(null);
  }

  setEditingMessage(messageId: number, content: string) : void {
    this.editingMessageId.set(messageId);
    this.messageEditContent.set(content);
  }

  closeEdit() : void {
    this.editingMessageId.set(null);
  }

  sendMessage() : void {
    if(this.messageContent() != '') {
      this.nestTextChatService.sendNestTextChatMessage(this.localUserId!, this.messageContent(), null)
        .subscribe(() => {
            this.messageContent.set('');
        });
    }
  }

  sendReplyMessage() : void {
    if(this.messageContent() != '') {
      this.nestTextChatService.sendNestTextChatMessage(this.localUserId!, this.messageContent(), this.replyingMessageId())
        .subscribe(() => {
            this.messageContent.set('');
            this.replyingMessageId.set(null);
        });
    }
  }

  updateMessage() : void {
    const editedMessage = this.messages().find(m => m.id === this.editingMessageId());

    if(this.messageEditContent() != '' && editedMessage && this.messageEditContent().trim() != editedMessage?.content){
      this.nestTextChatService.updateNestTextChatMessage(this.editingMessageId()!, this.messageEditContent(), editedMessage.replyToMessageId ?? null)
        .subscribe(() => {
          this.messageEditContent.set('');
          this.editingMessageId.set(null);
        });
    } else {
      this.closeEdit();
    }
  }

  deleteMessage(messageId: number) : void {
    this.nestTextChatService.deleteNestTextChatMessage(messageId).subscribe();
  }

  onNavigateToPrivateChat(userId: number) {
    this.privateChatService.openOrCreateChatWith(userId);
  }

}
