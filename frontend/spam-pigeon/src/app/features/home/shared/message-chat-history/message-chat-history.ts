import { Component, effect, ElementRef, inject, input, model, output, viewChild, viewChildren } from '@angular/core';
import { AttachmentDeletedPayload, SingleMessage } from "../single-message/single-message";
import { DatePipe } from '@angular/common';
import { PrivateChatMessage } from '../../../../core/services/private-chat-service';
import { NestTextChatMessage } from '../../../../core/services/nest-text-chat-service';
import { FilerService, UploadedFileData } from '../../../../core/services/filer/filer-service';

export interface ChatUser {
  id: number;
  nick: string;
  displayedName: string;
  bio?: string;
  logoPath: string;
}

export type ChatMessage = PrivateChatMessage | NestTextChatMessage;

@Component({
  selector: 'app-message-chat-history',
  imports: [ SingleMessage, DatePipe],
  templateUrl: './message-chat-history.html',
  styleUrl: './message-chat-history.scss',
})
export class MessageChatHistory {

  private messageChatHistory = viewChild<ElementRef>('messageChatHistory');
  private messageList = viewChildren('message', { read: ElementRef });

  private filerService = inject(FilerService);

  public messages = model.required<ChatMessage[]>();
  public chatUsersMap = input.required<Map<number, ChatUser>>();
  public localUserId = input.required<number | null>();

  public editingMessageId = model.required<number | null>();
  public replyingToMessageId = model.required<number | null>();

  public highlightedMessageId = model<number | null>(null);
  public uploadedFiles = this.filerService.uploadedFiles;

  protected messageEditedOutput = output<string>();
  protected deleteMessageOutput = output<number>();
  protected attachmentDeletedOutput = output<AttachmentDeletedPayload>();
  protected resendLocalMessageOutput = output<number>();

  constructor() {
    effect(() => {
      const messageList = this.messageList();

      this.scrollToBottom();
    });
  }

  protected scrollToBottom() : void {
    const div = this.messageChatHistory()?.nativeElement;

    if (!div) return;

    div.scrollTo({
      top: div.scrollHeight
    });
  }

  protected scrollToMessage(id: number) : void {
    const targetDiv = this.messageList()
      .find(div => div.nativeElement.getAttribute('id') == id)?.nativeElement;

    if (!targetDiv) return;

    const scrolledDiv = this.messageChatHistory()?.nativeElement;

    if (this.isVisible(scrolledDiv, targetDiv)) {
      this.highlightedMessageId.set(id);
      return;
    }

    scrolledDiv.addEventListener('scrollend', () => {
      this.highlightedMessageId.set(id);
    }, { once: true });

    targetDiv.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }

  private isVisible(container: HTMLElement, item: HTMLElement) : boolean {
    const containerRect = container.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();

    if (itemRect.bottom > containerRect.top &&
      itemRect.top < containerRect.bottom)
      return true;

    return false;
  }

  //TODO refactor tych dwoch (uzyc metody z indexami)

  protected shouldSeparate(id : number) : boolean {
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

  protected shouldRepeat(id : number) : boolean {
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

  private replyingToMessageExists(message : PrivateChatMessage) : boolean {
    const replyedToMessage = this.messages().find(m => m.id === message.id);
    return replyedToMessage != undefined;
  }

  protected getReplyingToMessage(message : ChatMessage) : ChatMessage | undefined {
    if (message.replyToMessageId === null && !this.replyingToMessageExists(message)) return undefined;

    return this.messages().find(m => m.id === message.replyToMessageId);
  }

  protected getReplyingToMessageAuthor(message : ChatMessage) : ChatUser | undefined {
    if (message.replyToMessageId === null || !this.replyingToMessageExists(message)) return undefined;

    const replyingToMessage = this.messages().find(m => m.id === message.replyToMessageId);
    if (replyingToMessage === undefined) return undefined;

    return this.chatUsersMap().get(replyingToMessage.authorId);
  }

  protected getUploadedFiles(message : ChatMessage) : UploadedFileData[] {
    return this.uploadedFiles().filter(f => f.messageId === message.id);
  }

  protected emitUpdateMessage(messageContent: string) : void {
    this.messageEditedOutput.emit(messageContent);
  }

  protected emitDeleteMessage(messageId: number) : void {
    this.deleteMessageOutput.emit(messageId);
  }

  protected emitDeleteAttachment(payload: AttachmentDeletedPayload) {
    this.attachmentDeletedOutput.emit(payload);
  }

  protected emitResendLocalMessage(messageId: number) : void {
    this.resendLocalMessageOutput.emit(messageId);
  }

}