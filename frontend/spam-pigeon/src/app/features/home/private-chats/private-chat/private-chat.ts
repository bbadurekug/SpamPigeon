import { Component, computed, inject, model } from '@angular/core';
import { ChatMode, PrivateChatMessage, PrivateChatService } from '../../../../core/services/private-chat-service';
import { UserService } from '../../../../core/services/user';
import { Auth } from '../../../../core/services/auth';
import { InitialMessagePrivateChat } from "../../shared/initial-message-private-chat/initial-message-private-chat";
import { ChatterInfo } from "../../shared/chatter-info/chatter-info";
import { ChatTopBar, ChatTopBarAction } from "../../shared/chat-top-bar/chat-top-bar";
import { MessageSendBar } from "../../shared/message-send-bar/message-send-bar";
import { PrivateChatMessageEvents } from '../../../../core/services/events/private-chat-message-events';
import { ChatUser, MessageChatHistory } from "../../shared/message-chat-history/message-chat-history";
import { BidiModule } from "@angular/cdk/bidi";
import { FilerService } from '../../../../core/services/filer/filer-service';
import { AttachmentDeletedPayload } from '../../shared/single-message/single-message';
import { catchError, switchMap, throwError } from 'rxjs';

@Component({
  selector: 'app-private-chat',
  imports: [InitialMessagePrivateChat, ChatterInfo, ChatTopBar, MessageSendBar, MessageChatHistory, BidiModule],
  templateUrl: './private-chat.html',
  styleUrl: './private-chat.scss'
})

export class PrivateChat {

  private privateChatService = inject(PrivateChatService);
  private privateChatMessageEventsService = inject(PrivateChatMessageEvents);
  private filerService = inject(FilerService);
  private userService = inject(UserService);
  private authService = inject(Auth);
  private events = inject(PrivateChatMessageEvents);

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

  protected changeChatterInfoStatus() : void {
    this.chatterInfoStatus.update(status => !status);
  }

  protected editingMessageId = model<number | null>(null);
  protected replyingToMessageId = model<number | null>(null);
  protected chatterInfoStatus = model<boolean>(true);

  protected localUserId = this.authService.getUserId();

  private user1Id = this.privateChatService.user1Id;
  private user2Id = this.privateChatService.user2Id;
  private chatMode = this.privateChatService.chatMode;

  protected user1Resource = this.userService.userDataResource(this.user1Id);
  protected user2Resource = this.userService.userDataResource(this.user2Id);

  protected messages = computed<PrivateChatMessage[]>(() => {
    const allMessages = this.privateChatMessageEventsService.messages();

    return [...allMessages]
      .sort((a, b) => {
        return a.createdAt.localeCompare(b.createdAt);
      });
  });

  protected chatUsersMap = computed<Map<number, ChatUser>>(() => {
    if(!this.user1Resource && !this.user2Resource) return new Map();

    const users = [this.user1Resource.value(), this.user2Resource.value()]

    return new Map(users?.map(user => [user?.id, user]));
  });

  protected chatter = computed<ChatUser | undefined>(() => {
    const chatterId = Array.from(this.chatUsersMap().keys()).find(k => k !== this.localUserId);
    if (!chatterId) return undefined;
    
    return this.chatUsersMap().get(chatterId);
  });

  protected replyingToUser = computed<ChatUser | undefined>(() => {
    const messageId = this.replyingToMessageId();
    if (!messageId) return undefined;
    
    const authorId = this.messages().find(m => m.id === messageId)?.authorId;
    return authorId ? this.chatUsersMap().get(authorId) : undefined;
  });

  protected sendMessage(content : string) : void {
    if (!content && this.filerService.filesData().length === 0) return;

    const mode = this.chatMode();
    if (!mode) return;

    if (mode.kind === 'new') {
      this.sendMessageInNewChat(content, mode);
    } else {
      this.sendMessageWithAttachment(content);
    }
  }

  private sendMessageInNewChat(content : string, mode : ChatMode) {
    //TODO dodac mozliwosc wyslania pliku w pierwszej wiadomosci

    if (mode.kind === 'new') {
      this.privateChatService
        .createPrivateChat(mode.userId, content)
        ?.subscribe(chatId => {
          this.chatMode.set({ kind: 'existing', chatId });
          this.privateChatService.switchToPrivateChat(chatId, mode.userId);
        });
    }
  }

  private sendMessageWithAttachment(content : string) : void {
    const temporaryMessageId = -Date.now();
    const replyingToMessageId = this.replyingToMessageId();
    this.replyingToMessageId.set(null);

    const temporaryMessage: PrivateChatMessage = {
      id: temporaryMessageId,
      content: content,
      authorId: this.localUserId!,
      createdAt: new Date().toISOString(),
      editedAt: null,
      replyToMessageId: replyingToMessageId,
      status: 'pending',
      files: []
    };

    this.events.addMessage(temporaryMessage);

    this.filerService.uploadFiles(temporaryMessageId, 'private-chat').pipe(
      switchMap((filePaths) => {
        return this.privateChatService.sendPrivateChatMessage(this.localUserId!, content, replyingToMessageId, filePaths).pipe(
          catchError(err => {
            temporaryMessage.status = 'error';
            return throwError(() => err);
          })
        );
      })
    ).subscribe({
      next: () => {
        this.events.deleteMessage(temporaryMessageId);
        this.filerService.clearUploadedFilesData(temporaryMessageId);
      },
      error: () => {
        temporaryMessage.status = 'error';
      }
    });
  }

  protected resendLocalMessage(messageId : number) {
    const localMessage = this.messages().find(m => m.id === messageId);

    if (!localMessage) return;

    localMessage.status = 'pending';

    this.filerService.uploadFiles(messageId, 'private-chat', true).pipe(
        switchMap((filePaths) => {
          return this.privateChatService.sendPrivateChatMessage(this.localUserId!, localMessage.content, localMessage.replyToMessageId, filePaths).pipe(
            catchError(err => {
              localMessage.status = 'error';
              return throwError(() => err);
            })
          );
        })
      ).subscribe({
        next: () => {
          this.events.deleteMessage(messageId);
          this.filerService.clearUploadedFilesData(messageId);
        },
        error: () => {
          localMessage.status = 'error';
        }
      });
  }

  protected updateMessage(content : string) : void {
    const editedMessage = this.messages().find(m => m.id === this.editingMessageId());

    if(content.trim() != '' && editedMessage && content.trim() != editedMessage?.content){
      this.privateChatService.updatePrivateChatMessage(this.editingMessageId()!, content, editedMessage.replyToMessageId ?? null, editedMessage.files)
        .subscribe();
    }
  }

  protected deleteMessage(id : number) : void {
    const message = this.messages().find(message => message.id === id);
    const files = message?.files;

    this.privateChatService.deletePrivateChatMessage(id).subscribe({
      next: () => {
        for (var file of files ?? []) {
          this.filerService.deleteFile(file.filePath).subscribe();
        }
      }
    });
  }

  protected deleteMessageAttachment(payload : AttachmentDeletedPayload) : void {
    const message = this.messages().find(m => m.id === payload.messageId);
    const files = message?.files;

    const fileToBeDeleted = files?.find(file => file.id === payload.fileId);
    const filePath = fileToBeDeleted?.filePath;

    if (filePath === undefined) return;

    this.filerService.deleteFile(filePath).subscribe({
      next: () => {
        const updatedFiles = files?.filter(f => f.id !== payload.fileId);

        this.privateChatService.updatePrivateChatMessage(message?.id!, message?.content!, message?.replyToMessageId!, updatedFiles!)
          .subscribe();
      }
    });
  }
}