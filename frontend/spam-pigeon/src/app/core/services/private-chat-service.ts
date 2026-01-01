import { Injectable } from '@angular/core';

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

}
