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

  protected topBarActions : ChatTopBarAction[] = [
    {
      label: 'Schowaj/pokaż listę członków kanału',
      icon: 'people',
      logic: () => this.changeMembersListStatus()
    }
  ];

<<<<<<< HEAD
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
=======
  protected changeMembersListStatus() : void {
>>>>>>> origin/master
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
      });
  });

  protected nestMembers = computed<NestUserViewModel[]>(() => {
    return this.nestResource.value()?.members ?? [];
  });

  protected nestMembersMap = computed<Map<number, ChatUser>>(() => {
    const nestUsersList = this.nestResource.value()?.members;

    return new Map(nestUsersList!.map(nestUser => {
        const unifiedUser: ChatUser = {
          id: nestUser.userId,
          nick: nestUser.nick,
          displayedName: nestUser.displayedName,
          imageData: nestUser.imageData
        }
        return [unifiedUser.id, unifiedUser] as [ number, ChatUser ]
      })
    );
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
      this.nestTextChatService.sendNestTextChatMessage(this.localUserId!, messageContent, this.replyingToMessageId())
        .subscribe();
    }
  }

  protected updateMessage(messageContent: string) : void {
    const editedMessage = this.messages().find(m => m.id === this.editingMessageId());

    if(messageContent.trim() != '' && editedMessage && messageContent.trim() != editedMessage?.content){
      this.nestTextChatService.updateNestTextChatMessage(this.editingMessageId()!, messageContent, editedMessage.replyToMessageId ?? null)
        .subscribe(() => {
          this.editingMessageId.set(null);
        });
    }
  }

  protected deleteMessage(messageId: number) : void {
    this.nestTextChatService.deleteNestTextChatMessage(messageId).subscribe();
  }

}
