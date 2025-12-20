import { inject, Injectable, signal } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { UserViewModelService } from './user-view-model-service';
import { send } from 'ionicons/icons';
import { Auth } from './auth';
import { FriendshipEventsService } from './events/friendship-events-service';

export interface FriendshipInvitationOutgoing {
  SenderId: number;
  ReceiverNick: string;
}

export interface FriendshipInvitationIncoming {
  SenderId: number;
  ReceiverId: number;
  CreatedAt: string;
}

@Injectable({
  providedIn: 'root'
})

export class InvitationsService {

  private http = inject(HttpClient);
  private userViewModelService = inject(UserViewModelService);
  private auth = inject(Auth);
  private friendshipEventsService = inject(FriendshipEventsService);
  private apiUrl = enviroment.apiUrl;

  addInvitation(senderId: number, receiverNick: string): Observable<FriendshipInvitationOutgoing> {
    return this.http.post<FriendshipInvitationOutgoing>(`${this.apiUrl}/friendships/invitations`, { senderId, receiverNick });
  }

  readonly invitationsResource = rxResource({
    params: () => ({
      userId: this.auth.getUserId(),
      v: this.friendshipEventsService.version()
    }),

    stream: ({ params }) => {
      if (!params.userId) return of([]);

      return this.http.get<FriendshipInvitationIncoming[]>(`${this.apiUrl}/friendships/invitations`, {
        params: { ReceiverId: params.userId.toString() }
      }).pipe(
        switchMap(list => this.userViewModelService.enrichList(list, inv => inv.SenderId))
      );
    }
  });


  approveInvitation(senderId: number) : Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/friendships/invitations/approval`, {senderId, receiverId: this.auth.getUserId()})
      .pipe(
        tap(() => this.friendshipEventsService.notifyDataChange())
      );
  }
}
