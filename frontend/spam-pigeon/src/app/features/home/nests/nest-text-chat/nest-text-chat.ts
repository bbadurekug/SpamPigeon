import { Component, computed, effect, ElementRef, inject, model, viewChild, viewChildren } from '@angular/core';
import { NestTextChatMessage, NestTextChatService } from '../../../../core/services/nest-text-chat-service';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../../core/services/auth';
import { Nests, NestUserViewModel } from '../../../../core/services/nests';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { InitialMessageNestTextChat } from "../../shared/initial-message-nest-text-chat/initial-message-nest-text-chat";
import { NestMembersInfo } from "../../shared/nest-members-info/nest-members-info";
import { MessageSendBar } from "../../shared/message-send-bar/message-send-bar";
import { ChatTopBar, ChatTopBarAction } from "../../shared/chat-top-bar/chat-top-bar";
import { SingleMessage } from "../../shared/single-message/single-message";
import { NestTextChatMessageEvents } from '../../../../core/services/events/nest-text-chat-message-events';

@Component({
  selector: 'app-nest-text-chat',
  imports: [ DatePipe, FormsModule, InitialMessageNestTextChat, NestMembersInfo, MessageSendBar, ChatTopBar, SingleMessage ],
  templateUrl: './nest-text-chat.html',
  styleUrl: './nest-text-chat.scss'
})
export class NestTextChat {

  private messageChatHistory = viewChild<ElementRef>('messageChatHistory');
  private messageList = viewChildren('message', { read: ElementRef });

  private nestTextChatService = inject(NestTextChatService);
  private nestEventsService = inject(NestsEventsService);
  private nestTextChatMessageEventsService = inject(NestTextChatMessageEvents);
  private authService = inject(Auth);
  private nestsService = inject(Nests);

  protected topBarActions : ChatTopBarAction[] = [
    {
      label: 'Schowaj/pokaż listę członków kanału',
      icon: 'people',
      logic: () => this.changeMembersListStatus()
    }
  ];

  changeMembersListStatus() : void {
    this.membersListStatus.update(status => !status);
  }

  protected localUserId = this.authService.getUserId();
  protected replyingToMessageId = model<number | null>(null);
  protected editingMessageId = model<number | null>(null);
  protected highlightedMessageId = model<number | null>(null);
  protected membersListStatus = model<boolean>(true);
  protected nestResource = this.nestsService.nestResource;

  constructor() {
    effect(() => {
      const messageList = this.messageList();

      this.scrollToBottom();
    });
  }

  private scrollToBottom() : void {
    const div = this.messageChatHistory()?.nativeElement;
    if (!div) return;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

  protected scrollToMessage(id: number) : void {
    const targetDiv = this.messageList()
      .find(div => div.nativeElement.getAttribute('id') == id);

    if (!targetDiv) return;

    targetDiv.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });

    this.highlightedMessageId.set(id);
  }

  messages = computed<NestTextChatMessage[]>(() => {
    const allMessages = this.nestTextChatMessageEventsService.messages();

    return [...allMessages]
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return dateA - dateB;
      });
  });

  nestMembers = computed<NestUserViewModel[]>(() => {
    return this.nestResource.value()?.members ?? [];
  });

  nestMembersMap = computed<Map<number, NestUserViewModel>>(() => {
    const nestUsersList = this.nestResource.value()?.members;

    return new Map(nestUsersList?.map(nestUser => [nestUser.userId, nestUser]));
  });

  replyingToUser = computed<NestUserViewModel | undefined>(() => {
    const messageId = this.replyingToMessageId();
    if (!messageId) return undefined;
    
    const authorId = this.messages().find(m => m.id === messageId)?.authorId;
    return authorId ? this.nestMembersMap().get(authorId) : undefined;
  });

  textChannelName = computed<string>(() => {
    return this.nestResource.value()?.textChannels.find(t => t.id == this.nestEventsService.selectedChannel())?.name!;
  });

  protected getReplyingToMessage(message : NestTextChatMessage) : NestTextChatMessage | undefined {
    if (message.replyToMessageId === null && !this.replyingToMessageExists(message)) return undefined;

    return this.messages().find(m => m.id === message.replyToMessageId);
  }

  protected getReplyingToMessageAuthor(message : NestTextChatMessage) : NestUserViewModel | undefined {
    if (message.replyToMessageId === null || !this.replyingToMessageExists(message)) return undefined;

    const replyingToMessage = this.messages().find(m => m.id === message.replyToMessageId);
    if (replyingToMessage === undefined) return undefined;

    return this.nestMembersMap().get(replyingToMessage.authorId);
  }

  replyingToMessageExists(message : NestTextChatMessage) : boolean {
    const replyedToMessage = this.messages().find(m => m.id === message.id);
    return replyedToMessage != undefined;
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

  sendMessage(messageContent: string) : void {
    if(messageContent.trim() != '') {
      this.nestTextChatService.sendNestTextChatMessage(this.localUserId!, messageContent, this.replyingToMessageId())
        .subscribe();
    }
  }

  updateMessage(messageContent: string) : void {
    const editedMessage = this.messages().find(m => m.id === this.editingMessageId());

    if(messageContent.trim() != '' && editedMessage && messageContent.trim() != editedMessage?.content){
      this.nestTextChatService.updateNestTextChatMessage(this.editingMessageId()!, messageContent, editedMessage.replyToMessageId ?? null)
        .subscribe(() => {
          this.editingMessageId.set(null);
        });
    }
  }

  deleteMessage(messageId: number) : void {
    this.nestTextChatService.deleteNestTextChatMessage(messageId).subscribe();
  }

}
