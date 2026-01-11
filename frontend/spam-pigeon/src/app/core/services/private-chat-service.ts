import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { PrivateChatMessageEvents } from './private-chat-message-events';

export interface PrivateChatMessage {
  Id : number;
  AuthorId : number;
  Content : string;
  CreatedAt : string;
  EditedAt? : string;
  ReplyToMessageId? : number;
}

export interface PrivateChat {
  Id : number;
  User1Id : number;
  User2Id : number;
  CreatedAt : string;
  Messages : PrivateChatMessage[];
}

export interface NewPrivateChatMessageRequest {
  privateChatId : number,
  authorId : number,
  content : string,
  replyToMessageId : number | null
}

export interface NewPrivateChatMessageResponse {
  messageId : number
}

export interface UpdatePrivateChatMessageRequest {
  id : number,
  privateChatId : number,
  content: string
}

export interface UpdatePrivateChatMessageResponse {
  messageId : number
}

export interface DeletePrivateChatMessageRequest {
  id : number,
  privateChatId : number
}

export interface DeletePrivateChatMessageResponse {
  messageId : number
}

@Injectable({
  providedIn: 'root'
})

export class PrivateChatService {

  private apiUrl = enviroment.apiUrl;

  chatId = signal<number>(1);
  user1Id = signal<number>(1);
  user2Id = signal<number>(2);

  private http = inject(HttpClient);
  private events = inject(PrivateChatMessageEvents);

  privateChatResource = (userId: number) => rxResource({
    params: () => ({ 
      userId: userId, 
      trigger: this.events.refreshTrigger()
    }),
  
    stream: ({ params }) => {
      return this.http.get<PrivateChat[]>(`${this.apiUrl}/private-chats/`, {
        params: { userId : params.userId },
        withCredentials: true
      });
    }
  });

  privateChatMessagesResource = (id: number) => rxResource({
    params: () => ({ 
      id: id,
      trigger: this.events.refreshTrigger() 
    }),
  
    stream: ({ params }) => {
      return this.http.get<PrivateChatMessage[]>(`${this.apiUrl}/private-chats/messages/${id}`, {
        params: { id: params.id},
        withCredentials: true
      });
    }
  });

  sendPrivateChatMessage(privateChatId : number, authorId : number, content : string, replyToMessageId : number | null) : Observable<NewPrivateChatMessageResponse> {
    
    const newPrivateChatMessageRequest : NewPrivateChatMessageRequest = {
      privateChatId : privateChatId,
      authorId : authorId,
      content : content,
      replyToMessageId : replyToMessageId
    };

    return this.http.post<NewPrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages`, newPrivateChatMessageRequest, { withCredentials: true })
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

  updatePrivateChatMessage(id : number, privateChatId : number, content : string) : Observable<UpdatePrivateChatMessageResponse> {

    const updatePrivateChatMessageRequest : UpdatePrivateChatMessageRequest = {
      id : id,
      privateChatId : privateChatId,
      content: content
    };

    return this.http.put<UpdatePrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages`, updatePrivateChatMessageRequest, { withCredentials: true})
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

  //endpoint musi sie upewnic, ze zmienia replyToMessageId na null

  deletePrivateChatMessage(id : number, privateChatId : number) : Observable<DeletePrivateChatMessageResponse> {

    const deletePrivateChatMessageRequest : DeletePrivateChatMessageRequest = {
      id : id,
      privateChatId : privateChatId
    };

    return this.http.delete<DeletePrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages`, { body: deletePrivateChatMessageRequest, withCredentials: true })
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

}
