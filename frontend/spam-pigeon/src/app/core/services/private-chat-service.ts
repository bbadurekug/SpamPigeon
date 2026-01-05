import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';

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

export interface NewPrivateChatMessageCommand {
  privateChatId : number,
  authorId : number,
  content : string,
  replyToMessageId : number | null
}

export interface NewPrivateChatMessageResponse {
  messageId : number
}

export interface UpdatePrivateChatMessageCommand {
  id : number,
  privateChatId : number,
  content: string
}

export interface UpdatePrivateChatMessageResponse {
  messageId : number
}

export interface DeletePrivateChatMessageCommand {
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

  privateChatResource = (userId : number) => httpResource<PrivateChat[]>(
    () => `${this.apiUrl}/private-chats/`
  );

  privateChatMessagesResource = (id : number) => httpResource<PrivateChatMessage[]>(
    () => `${this.apiUrl}/private-chats/messages/${id}`
  );

  sendPrivateChatMessage(privateChatId : number, authorId : number, content : string, replyToMessageId : number | null) : Observable<NewPrivateChatMessageResponse> {
    
    const newPrivateChatMessageCommand : NewPrivateChatMessageCommand = {
      privateChatId : privateChatId,
      authorId : authorId,
      content : content,
      replyToMessageId : replyToMessageId
    };

    return this.http.post<NewPrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages`, newPrivateChatMessageCommand);
  }

  updatePrivateChatMessage(id : number, privateChatId : number, content : string) : Observable<UpdatePrivateChatMessageResponse> {

    const updatePrivateChatMessageCommand : UpdatePrivateChatMessageCommand = {
      id : id,
      privateChatId : privateChatId,
      content: content
    };

    return this.http.put<UpdatePrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages`, updatePrivateChatMessageCommand);
  }

  //endpoint musi sie upewnic, ze zmienia replyToMessageId na null

  deletePrivateChatMessage(id : number, privateChatId : number) : Observable<DeletePrivateChatMessageResponse> {

    const deletePrivateChatMessageCommand : DeletePrivateChatMessageCommand = {
      id : id,
      privateChatId : privateChatId
    };

    return this.http.delete<DeletePrivateChatMessageResponse>(`${this.apiUrl}/private-chats/messages`, { body: deletePrivateChatMessageCommand });
  }

}
