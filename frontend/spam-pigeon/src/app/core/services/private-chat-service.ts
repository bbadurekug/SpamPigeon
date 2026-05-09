import { HttpClient } from '@angular/common/http';
import { effect, inject, Injectable, Signal, signal, untracked } from '@angular/core';
import { EMPTY, map, Observable, of, switchMap, tap } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { PrivateChatMessageEvents } from './events/private-chat-message-events';
import { UserViewModelService } from './user-view-model-service';
import { HomeOverview } from './home-overview';
import { Auth } from './auth';
import { HomeScreen } from './home-screen';

export interface PrivateChatMessageFile {
  id : number;
  messageId : number;
  filePath: string;
  createdAt: string;
}

export type MessageStatus = 'pending' | 'sent' | 'error';

export interface PrivateChatMessage {
  id : number;
  authorId : number;
  content : string;
  createdAt : string;
  editedAt : string | null;
  replyToMessageId : number | null;
  files: PrivateChatMessageFile[];
  status: MessageStatus;
}

export interface PrivateChat {
  id : number;
  user1Id : number;
  user2Id : number;
  createdAt : string;
  messages : PrivateChatMessage[];
}

export interface NewPrivateChatMessageRequest {
  privateChatId : number,
  authorId : number,
  content : string,
  replyToMessageId : number | null,
  filePaths: string[]
}

export interface NewPrivateChatMessageResponse {
  messageId : number
}

export interface UpdatePrivateChatMessageRequest {
  id : number,
  content: string,
  replyToMessageId: number | null,
  files: Pick<PrivateChatMessageFile, 'id' | 'filePath'>[]
}

export interface UpdatePrivateChatMessageResponse {
  messageId : number
}

export interface DeletePrivateChatMessageRequest {
  id : number
}

export interface DeletePrivateChatMessageResponse {
  messageId : number
}

export interface CreatePrivateChatMessage {
  authorId: number;
  content: string;
}

export interface CreatePrivateChatRequest {
  user1Id: number;
  user2Id: number;
  messages: CreatePrivateChatMessage[];
}

export type ChatMode =
  | { kind: 'existing'; chatId: number}
  | { kind: 'new'; userId: number};

@Injectable({
  providedIn: 'root'
})

export class PrivateChatService {

  private apiUrl = enviroment.apiUrl;

  private http = inject(HttpClient);
  private events = inject(PrivateChatMessageEvents);
  private userService = inject(UserViewModelService);
  private homeOverviewService = inject(HomeOverview);
  private homeScreen = inject(HomeScreen);
  private auth = inject(Auth);

  chatId = this.events.selectedChat;
  user1Id = signal<number | null>(null);
  user2Id = signal<number | null>(null);

  chatMode = signal<ChatMode | null>(null);

  constructor() {
    effect(() => {
      const user1Messages = (this.user1MessagesResource.value() ?? [])
        .map(m => ({ ...m, status: 'sent' as const }));

      const user2Messages = (this.user2MessagesResource.value() ?? [])
        .map(m => ({ ...m, status: 'sent' as const }));

      const allMessages = [ ...user1Messages, ...user2Messages ]
        .sort((a, b) => {
          const dateA = new Date(a.createdAt).getTime();
          const dateB = new Date(b.createdAt).getTime();
          return dateA - dateB;
        });

      untracked(() => this.events.setMessages(allMessages));
    });
  }

  privateChatsResource = rxResource({
    params: () => ({
      userId: this.auth.getUserId(),
      trigger: this.events.refreshTrigger()
    }),

    stream: ({ params }) => {
      if (params.userId == null) return of([]);
      return this.http.get<PrivateChat[]>(`${this.apiUrl}/private-chats/`, {
        params: { user1Id: params.userId },
        withCredentials: true
      }).pipe(
        map(list =>
          list.map(c => ({
            ...c,
            user2Id: c.user2Id === params.userId ? c.user1Id : c.user2Id
          }))
        ),
        switchMap(list => this.userService.enrichList(list, user2 => user2.user2Id))
      );
    }
  })

  privateChatResource = () => rxResource({
    params: () => ({
      id: this.chatId(),
      trigger: this.events.refreshTrigger()
    }),

    stream: ({ params }) => {
      if (params.id == null) return of([]);
      return this.http.get<PrivateChat[]>(`${this.apiUrl}/private-chats/`, {
        params: { id : params.id },
        withCredentials: true
      });
    }
  });

  privateChatMessagesResource = (userId: Signal<number | null>) => rxResource({
    params: () => ({
      userId: userId(),
      privateChatId: this.chatId()
    }),

    stream: ({ params }) => {
      if (params.userId == null || params.privateChatId == null) return of([]);
      return this.http.get<PrivateChatMessage[]>(`${this.apiUrl}/private-chats/messages`, {
        params: { userId: params.userId, privateChatId: params.privateChatId },
        withCredentials: true
      }).pipe(
        tap(messages => this.events.setMessages(messages))
      );
    }
  });

  public user1MessagesResource = this.privateChatMessagesResource(this.user1Id);
  public user2MessagesResource = this.privateChatMessagesResource(this.user2Id);

  sendPrivateChatMessage(authorId : number, content : string, replyToMessageId : number | null, filePaths: string[]) : Observable<NewPrivateChatMessageResponse> {
    if (this.chatId() == null) return EMPTY;

    const newPrivateChatMessageRequest : NewPrivateChatMessageRequest = {
      privateChatId : this.chatId()!,
      authorId : authorId,
      content : content,
      replyToMessageId : replyToMessageId,
      filePaths: filePaths
    };

    return this.http.post<NewPrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages`, newPrivateChatMessageRequest, { withCredentials: true })
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

  updatePrivateChatMessage(id : number, content : string, replyToMessageId : number | null, files : PrivateChatMessageFile[]) : Observable<UpdatePrivateChatMessageResponse> {

    const updatePrivateChatMessageRequest : UpdatePrivateChatMessageRequest = {
      id : id,
      content: content,
      replyToMessageId: replyToMessageId,
      files: files
    };

    return this.http.put<UpdatePrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages`, updatePrivateChatMessageRequest, { withCredentials: true})
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

  deletePrivateChatMessage(id : number) : Observable<DeletePrivateChatMessageResponse> {
    return this.http.delete<DeletePrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages/${id}`, { withCredentials: true })
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

  switchToPrivateChat(chatId: number, user2Id: number) : void {
    const currentUserId = this.auth.getUserId();
    if (currentUserId == null) return;

    this.events.changeSelectedChat(chatId);
    this.user1Id.set(currentUserId);
    this.user2Id.set(user2Id);

    this.chatMode.set({ kind: 'existing', chatId});
    this.homeScreen.activeScreen.set("overview");
    this.homeOverviewService.activeOverviewScreen.set("private-chat");
  }

  openOrCreateChatWith(user2Id: number) {
    const chatId = this.getPrivateChatIdWith(user2Id);
    if (chatId) {
      this.switchToPrivateChat(chatId, user2Id);
      return;
    }

    this.chatMode.set({ kind: 'new', userId: user2Id });
    this.user2Id.set(user2Id);
    this.user1Id.set(this.auth.getUserId()!);
    this.events.changeSelectedChat(0);
    this.homeScreen.activeScreen.set("overview");
    this.homeOverviewService.activeOverviewScreen.set("private-chat")
  }

  getPrivateChatIdWith(userId: number): number | null {
    const chats = this.privateChatsResource.value();
    if (!chats) return null;

    const chat = chats.find(c => c.user2Id === userId);
    return chat ? chat.id : null;
  }

  createPrivateChat(user2Id: number, firstMessageContent: string) {
    const user1Id = this.auth.getUserId();
    if (!user1Id) return;

    const body: CreatePrivateChatRequest = {
      user1Id,
      user2Id,
      messages: [
        {
          authorId: user1Id,
          content: firstMessageContent
        }
      ]
    };

    return this.http.post<{ chatId: number }> (`${this.apiUrl}/private-chats`, body, { withCredentials: true })
      .pipe(
        tap(() => this.events.notifyChanged()),
        map(res => res.chatId)
      )
  }

}
