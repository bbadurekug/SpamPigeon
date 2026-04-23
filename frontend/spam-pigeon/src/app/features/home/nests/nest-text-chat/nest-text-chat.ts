import { Component, computed, inject, model } from '@angular/core';
import { NestTextChatMessage, NestTextChatService } from '../../../../core/services/nest-text-chat-service';
import { Auth } from '../../../../core/services/auth';
import { Nests, NestUserViewModel } from '../../../../core/services/nests';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { InitialMessageNestTextChat } from "../../shared/initial-message-nest-text-chat/initial-message-nest-text-chat";
import { NestMembersInfo } from "../../shared/nest-members-info/nest-members-info";
import { FileData, MessageSendBar } from "../../shared/message-send-bar/message-send-bar";
import { ChatTopBar, ChatTopBarAction } from "../../shared/chat-top-bar/chat-top-bar";
import { NestTextChatMessageEvents } from '../../../../core/services/events/nest-text-chat-message-events';
import { ChatUser, MessageChatHistory } from "../../shared/message-chat-history/message-chat-history";
import { User } from '../../../../core/services/user';
import { AttachmentDeletedPayload } from '../../shared/single-message/single-message';
import { FilerService } from '../../../../core/services/filer/filer-service';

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
  protected filesData = model<FileData[]>([]);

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

  protected sendMessage(messageContent: string) : void {
    
    if(messageContent.trim() != '') {
      const filePaths = this.uploadFiles();

      this.nestTextChatService.sendNestTextChatMessage(this.localUserId!, messageContent, this.replyingToMessageId(), filePaths)
        .subscribe(() => {
          this.replyingToMessageId.set(null);
          this.clearFilesData();
        });
    }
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

  protected uploadFiles() : string[] {
    const nestId = this.nestEventsService.selectedNest();
    const channelId = this.nestEventsService.selectedChannel();
    const authorId = this.authService.getUserId();

    if (authorId === null) return [];
    
    const filePaths : string[] = [];

    for(const fileData of this.filesData()) {
      const filePath = this.filerService.getNestTextChatFileUrl(fileData.file, nestId!, channelId!, authorId)

      //Optymistyczne zapisywanie sciezki pliku
      //Na localhost'cie dziala dobrze, pytanie jak na tailscale'u
      filePaths.push(filePath);

      this.filerService.uploadFile(fileData.file, filePath).subscribe();
    }
    
    return filePaths;
  }

  protected clearFilesData() : void {
    for (const fileData of this.filesData()) {
      if (fileData.previewURL) {
        URL.revokeObjectURL(fileData.file.name);
      }
    }

    this.filesData.set([]);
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
