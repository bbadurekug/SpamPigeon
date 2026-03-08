import { computed, inject, Injectable, signal } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { NestTextChatMessageEvents } from './events/nest-text-chat-message-events';
import { EMPTY, Observable, of, tap } from 'rxjs';
import { NestsEventsService } from './events/nests-events-service';
import { Auth } from './auth';
import { HomeOverviewOutlet } from '../../features/home/private-chats/home-overview-outlet/home-overview-outlet';
import { NestOverviewOutlet } from '../../features/home/nests/nest-overview-outlet/nest-overview-outlet';
import { HomeScreenOutlet } from '../../features/home/home-screen-outlet/home-screen-outlet';
import { HomeOverview } from './home-overview';
import { NestOverview } from './nest-overview';
import { HomeScreen } from './home-screen';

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

export interface UpdateNestTextChatMessageRequest {
  id : number,
  content : string,
  replyToMessageId : number | null
}

export interface UpdateNestTextChatMessageResponse {}

export interface DeleteNestTextChatMessageResponse {}

@Injectable({
  providedIn: 'root'
})
export class NestTextChatService {
 
  private apiUrl = enviroment.apiUrl;

  private http = inject(HttpClient);
  private auth = inject(Auth);
  private events = inject(NestTextChatMessageEvents);
  private nestEvenst = inject(NestsEventsService);

  private homeScreen = inject(HomeScreen);
  private nestOverview = inject(NestOverview);

  private channelId = this.nestEvenst.selectedTextChannel;

  nestTextChatResource(channelId: number): Observable<NestTextChannel> {
    return this.http.get<NestTextChannel>(`${this.apiUrl}/nests/text-channels/${channelId}`, { withCredentials: true });
  }

  nestTextChatMessagesResource = rxResource({
    params: () => ({
      channelId: this.channelId(),
      trigger: this.events.refreshTrigger() 
    }),
    stream: ({ params }) => {
      if (this.channelId() == null) return of(null);
      return this.http.get<NestTextChatMessage[]>(`${this.apiUrl}/nests/text-channels/${params.channelId}/messages`, { withCredentials: true });
    }
  });

  sendNestTextChatMessage(authorId : number, content : string, replyToMessageId : number | null) : Observable<NewNestTextChatMessageResponse> {

    const channelId = this.channelId();

    if (channelId == null) return EMPTY;

    const newNestTextChatMessageRequest : NewNestTextChatMessageRequest = {
      channelId : channelId,
      authorId : authorId,
      content : content,
      replyToMessageId : replyToMessageId
    };
    
    return this.http.post<NewNestTextChatMessageResponse>(`${this.apiUrl}/nests/text-channels/messages`, newNestTextChatMessageRequest, { withCredentials: true })
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

  updateNestTextChatMessage(id : number, content : string, replyToMessageId : number | null) : Observable<UpdateNestTextChatMessageResponse> {

    const updateNestTextChatMessageRequest : UpdateNestTextChatMessageRequest = {
      id : id,
      content: content,
      replyToMessageId: replyToMessageId
    };

    return this.http.put<UpdateNestTextChatMessageResponse>(`${this.apiUrl}/nests/text-channels/messages`, updateNestTextChatMessageRequest, { withCredentials: true})
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

  deleteNestTextChatMessage(id : number) : Observable<DeleteNestTextChatMessageResponse> {
    return this.http.delete<DeleteNestTextChatMessageResponse>(`${this.apiUrl}/nests/text-channels/messages/${id}`, { withCredentials: true })
      .pipe(
        tap(() => this.events.notifyChanged())
      );
  }

  switchToTextChat(nestId : number, channelId : number) : void {
    const currentUserId = this.auth.getUserId();
    if (currentUserId == null) return;

    this.nestEvenst.changeSelectedNest(nestId);
    this.nestEvenst.changeSelectedTextChannel(channelId);

    this.homeScreen.activeScreen.set("nest");
    this.nestOverview.activeOverviewScreen.set("text");
  }

}
