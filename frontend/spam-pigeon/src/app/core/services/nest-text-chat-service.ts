import { inject, Injectable, signal } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { NestTextChatMessageEvents } from './events/nest-text-chat-message-events';
import { Observable, of, tap } from 'rxjs';

export interface NestTextChannel {
  id: number;
  nestId: number;
  name: string;
}

export interface NestTextChatMessage {
  id: number,
  channelId: number,
  authorId: number,
  content: string,
  createdAt: string,
  editedAt: string,
  replyToMessageId: number | null
}

export interface NewNestTextChatMessageRequest {
  channelId : number,
  authorId : number,
  content : string,
  replyToMessageId : number | null
}

export interface NewNestTextChatMessageResponse {
  messageId : number
}

@Injectable({
  providedIn: 'root'
})
export class NestTextChatService {
 
  private apiUrl = enviroment.apiUrl;

  private http = inject(HttpClient);
  private events = inject(NestTextChatMessageEvents);

  chatId = signal<number | null>(null);

  nestTextChatMessagesResource = rxResource({
      params: () => ({
        channelId: this.chatId(),
        trigger: this.events.refreshTrigger() 
      }),
      stream: ({ params }) => {
        if (this.chatId() == null) return of(null);
        return this.http.get<NestTextChatMessage[]>(`${this.apiUrl}/nests/text-channels/${params.channelId}/messages`, { withCredentials: true });
      }
    });

    sendNestTextChatMessage(channelId : number, authorId : number, content : string, replyToMessageId : number | null) : Observable<NewNestTextChatMessageResponse> {
        
        //TODO zmienic zeby chatId pobieral sie z sygnalu serwisu

        const newPrivateChatMessageRequest : NewNestTextChatMessageRequest = {
          channelId : channelId,
          authorId : authorId,
          content : content,
          replyToMessageId : replyToMessageId
        };
    
        return this.http.post<NewNestTextChatMessageResponse>(`${this.apiUrl}/nests/text-channels/messages`, newPrivateChatMessageRequest, { withCredentials: true })
          .pipe(
            tap(() => this.events.notifyChanged())
          );
      }
}
