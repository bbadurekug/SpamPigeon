import { Component, computed, inject, model } from '@angular/core';
import { NestTextChatMessage, NestTextChatService } from '../../../../core/services/nest-text-chat-service';
import { Auth } from '../../../../core/services/auth';
import { Nests, NestUserViewModel } from '../../../../core/services/nests';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { InitialMessageNestTextChat } from "../../shared/initial-message-nest-text-chat/initial-message-nest-text-chat";
import { NestMembersInfo } from "../../shared/nest-members-info/nest-members-info";
import { MessageSendBar } from "../../shared/message-send-bar/message-send-bar";
import { ChatTopBar, ChatTopBarAction } from "../../shared/chat-top-bar/chat-top-bar";
import { NestTextChatMessageEvents } from '../../../../core/services/events/nest-text-chat-message-events';
import { ChatUser, MessageChatHistory } from "../../shared/message-chat-history/message-chat-history";
import { User } from '../../../../core/services/user';
import { AttachmentDeletedPayload } from '../../shared/single-message/single-message';
import { FileData, FilerService, UploadedFileData } from '../../../../core/services/filer/filer-service';
import { catchError, switchMap, throwError } from 'rxjs';

@Component({
  selector: 'app-nest-text-chat',
  imports: [ InitialMessageNestTextChat, NestMembersInfo, MessageSendBar, ChatTopBar, MessageChatHistory],
  templateUrl: './nest-text-chat.html',
  styleUrl: './nest-text-chat.scss'
})
export class NestTextChat {

  private nestTextChatService = inject(NestTextChatService);
  private nestEventsService = inject(NestsEventsService);
  private nestTextChatMessageEventsService = inject(NestTextChatMessageEvents);
  private authService = inject(Auth);
  private nestsService = inject(Nests);
  private filerService = inject(FilerService);

  protected topBarActions : ChatTopBarAction[] = [
    {
      label: 'Schowaj/pokaż listę członków kanału',
      icon: 'people',
      logic: () => this.changeMembersListStatus()
    }
  ];

  protected changeMembersListStatus() : void {
    this.membersListStatus.update(status => !status);
  }

  protected localUserId = this.authService.getUserId();
  protected replyingToMessageId = model<number | null>(null);
  protected editingMessageId = model<number | null>(null);
  protected membersListStatus = model<boolean>(true);

  protected nestResource = this.nestsService.nestResource;

  protected messages = computed<NestTextChatMessage[]>(() => {
    const allMessages = this.nestTextChatMessageEventsService.messages();

    return [...allMessages]
      .sort((a, b) => {
        return a.createdAt.localeCompare(b.createdAt);
      }) ?? [];
  });

  protected nestMembers = computed<NestUserViewModel[]>(() => {
    return this.nestResource.value()?.members ?? [];
  });

  protected nestMembersMap = computed<Map<number, ChatUser>>(() => {
    const nestUsersList = this.nestResource.value()?.members;

    if (!nestUsersList) return new Map();

    return new Map(nestUsersList.map(nestUser => {
        const unifiedUser: ChatUser = {
          id: nestUser.userId,
          nick: nestUser.nick,
          displayedName: nestUser.displayedName,
          logoPath: nestUser.logoPath
        }
        return [unifiedUser.id, unifiedUser] as [ number, ChatUser ]
      })
    ) ?? new Map();
  });

  protected replyingToUser = computed<ChatUser | undefined>(() => {
    const messageId = this.replyingToMessageId();
    if (!messageId) return undefined;
    
    const authorId = this.messages().find(m => m.id === messageId)?.authorId;
    return authorId ? this.nestMembersMap().get(authorId) : undefined;
  });

  protected textChannelName = computed<string>(() => {
    return this.nestResource.value()?.textChannels.find(t => t.id == this.nestEventsService.selectedChannel())?.name!;
  });

  protected sendMessage(content : string) : void {
    if (!content && this.filerService.filesData().length === 0) return;

    const channelId = this.nestEventsService.selectedChannel();
    if (channelId === null) return;
    
    const temporaryMessageId = -Date.now();
    const replyingToMessageId = this.replyingToMessageId();
    this.replyingToMessageId.set(null);

    const temporaryMessage: NestTextChatMessage = {
      id: temporaryMessageId,
      channelId: channelId,
      content: content,
      authorId: this.localUserId!,
      createdAt: new Date().toISOString(),
      editedAt: null,
      replyToMessageId: replyingToMessageId,
      status: 'pending',
      files: []
    };

    this.nestTextChatMessageEventsService.addMessage(temporaryMessage);

    this.filerService.uploadFiles(temporaryMessageId, 'nests').pipe(
      switchMap((filePaths) => {
        return this.nestTextChatService.sendNestTextChatMessage(this.localUserId!, content, replyingToMessageId, filePaths).pipe(
          catchError(err => {
            temporaryMessage.status = 'error';
            return throwError(() => err);
          })
        );
      })
    ).subscribe({
      next: () => {
        this.nestTextChatMessageEventsService.deleteMessage(temporaryMessageId);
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

    this.filerService.uploadFiles(messageId, 'nests', true).pipe(
        switchMap((filePaths) => {
          return this.nestTextChatService.sendNestTextChatMessage(this.localUserId!, localMessage.content, localMessage.replyToMessageId, filePaths).pipe(
            catchError(err => {
              localMessage.status = 'error';
              return throwError(() => err);
            })
          );
        })
      ).subscribe({
        next: () => {
          this.nestTextChatMessageEventsService.deleteMessage(messageId);
          this.filerService.clearUploadedFilesData(messageId);
        },
        error: () => {
          localMessage.status = 'error';
        }
      });
  }

  protected updateMessage(messageContent: string) : void {
    const editedMessage = this.messages().find(m => m.id === this.editingMessageId());

    if(messageContent.trim() != '' && editedMessage && messageContent.trim() != editedMessage?.content){
      this.nestTextChatService.updateNestTextChatMessage(this.editingMessageId()!, messageContent, editedMessage.replyToMessageId ?? null, editedMessage.files)
        .subscribe(() => {
          this.editingMessageId.set(null);
        });
    }
  }

  protected deleteMessage(id: number) : void {
    const message = this.messages().find(message => message.id === id);
    const files = message?.files;

    this.nestTextChatService.deleteNestTextChatMessage(id).subscribe({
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

        this.nestTextChatService.updateNestTextChatMessage(message?.id!, message?.content!, message?.replyToMessageId!, updatedFiles!)
          .subscribe();
      }
    });
  }

}
