import { inject, Injectable, signal } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { NestTextChatMessageEvents } from './events/nest-text-chat-message-events';
import { of } from 'rxjs';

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
  replyToMessageId: number | null
}

@Injectable({
  providedIn: 'root'
})
export class NestTextChatService {
 
  private apiUrl = enviroment.apiUrl;

  private http = inject(HttpClient);
  private events = inject(NestTextChatMessageEvents);

  chatId = signal<number | null>(null);

  nestUsers = signal<number[] | null>(null);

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

}
