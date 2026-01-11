import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { PrivateChatMessageEvents } from './private-chat-message-events';

export interface PrivateChatMessage {
  id : number;
  authorId : number;
  content : string;
  createdAt : string;
  editedAt? : string;
  replyToMessageId? : number;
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

  privateChatResource = (id: number) => rxResource({
    params: () => ({ 
      id: id, 
      trigger: this.events.refreshTrigger()
    }),
  
    stream: ({ params }) => {
      return this.http.get<PrivateChat[]>(`${this.apiUrl}/private-chats/`, {
        params: { id : params.id },
        withCredentials: true
      });
    }
  });

  privateChatMessagesResource = (userId: number, privateChatId: number) => rxResource({
    params: () => ({ 
      userId: userId,
      privateChatId: privateChatId,
      trigger: this.events.refreshTrigger() 
    }),
  
    stream: ({ params }) => {
      return this.http.get<PrivateChatMessage[]>(`${this.apiUrl}/private-chats/messages`, {
        params: { userId: params.userId, privateChatId: params.privateChatId },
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

  deletePrivateChatMessage(id : number) : Observable<DeletePrivateChatMessageResponse> {
    return this.http.delete<DeletePrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages/${id}`, { withCredentials: true })
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

}
