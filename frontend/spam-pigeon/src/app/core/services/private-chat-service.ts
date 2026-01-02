import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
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

@Injectable({
  providedIn: 'root'
})

export class PrivateChatService {

  private apiUrl = enviroment.apiUrl;

  privateChatMessagesResource = (id : number) => httpResource<PrivateChatMessage[]>(
    () => `${this.apiUrl}/private-chats/messages/${id}`
  )

}
