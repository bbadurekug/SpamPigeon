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
  senderId: number;
  receiverNick: string;

}

export interface FriendshipInvitation {
  senderId: number;
  receiverId: number;
  createdAt: string;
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
    return this.http.post<FriendshipInvitationOutgoing>(`${this.apiUrl}/friendships/invitations`, { senderId, receiverNick }, {withCredentials: true})
      .pipe(
        tap(() => this.friendshipEventsService.notifyDataChange())
      );
  }

  readonly invitationsResource = rxResource({
    params: () => ({
      userId: this.auth.getUserId(),
      v: this.friendshipEventsService.version()
    }),

    stream: ({ params }) => {
      if (!params.userId) return of([]);

      return this.http.get<FriendshipInvitation[]>(`${this.apiUrl}/friendships/invitations`, {
        params: { receiverId: params.userId.toString() }, withCredentials: true
      }).pipe(
        switchMap(list => this.userViewModelService.enrichList(list, inv => inv.senderId))
      );
    }
  });

  readonly invitationsOutgoingResource = rxResource({
    params: () => ({
      userId: this.auth.getUserId(),
      v: this.friendshipEventsService.version()
    }),

    stream: ({ params }) => {
      if (!params.userId) return of([]);

      return this.http.get<FriendshipInvitation[]>(`${this.apiUrl}/friendships/invitations`, {
        params: { senderId: params.userId.toString() }, withCredentials: true
      }).pipe(
        switchMap(list => this.userViewModelService.enrichList(list, inv => inv.receiverId))
      );
    }
  })

  approveInvitation(senderId: number) : Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/friendships/invitations/approval`, {senderId, receiverId: this.auth.getUserId()}, {withCredentials: true})
      .pipe(
        tap(() => this.friendshipEventsService.notifyDataChange())
      );
  }

  rejectInvitation(senderId: number) : Observable<void> {

    const receiverId = this.auth.getUserId();

    return this.http.delete<void>(`${this.apiUrl}/friendships/invitations`, {body: { senderId, receiverId }, withCredentials: true})
    .pipe(
      tap(() => this.friendshipEventsService.notifyDataChange())
    )
  }

  cancelInvitation(receiverId: number) : Observable<void> {

    const senderId = this.auth.getUserId();

    return this.http.delete<void>(`${this.apiUrl}/friendships/invitations`, {body: { senderId, receiverId }, withCredentials: true})
    .pipe(
      tap(() => this.friendshipEventsService.notifyDataChange())
    )
  }
}
