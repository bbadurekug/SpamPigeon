import { inject, Injectable, signal } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { UserService } from './user';
import { send } from 'ionicons/icons';

export interface FriendshipInvitationOutgoing {
  senderId: number;
  receiverNick: string;
}

export interface FriendshipInvitationIncoming {
  senderId: number;
  receiverId: number;
  createdAt: string;
}

export interface FriendshipInvitationViewModel {
  senderId: number;
  senderDisplayedName: string;
  senderImageData: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})

export class Invitations {
  
  private http = inject(HttpClient);
  private userService = inject(UserService);
  private apiUrl = enviroment.apiUrl;

  private invitationsSignal = signal<FriendshipInvitationViewModel[]>([]);
  invitations = this.invitationsSignal.asReadonly();

  addInvitation(senderId: number, receiverNick: string): Observable<FriendshipInvitationOutgoing> {
    return this.http.post<FriendshipInvitationOutgoing>(`${this.apiUrl}/friendships/invitations`, { senderId, receiverNick });
  }

  fetchInvitationsIncoming(receiverId: number): Observable<FriendshipInvitationViewModel[]> {
    return this.http.get<FriendshipInvitationIncoming[]>(`${this.apiUrl}/friendships/invitations?ReceiverId=${receiverId}`)
      .pipe(
        switchMap(invitations => {
          if (!invitations.length) return of([]);
          return forkJoin(
            invitations.map(inv =>
              this.userService.getUserData(inv.senderId).pipe(
                map(user => ({
                  senderId : inv.senderId,
                  senderDisplayedName: user.DisplayedName,
                  senderImageData: user.ImageData,
                  createdAt: inv.createdAt
                }))
              )
            )
          )
        }),
        tap(viewModels => this.invitationsSignal.set(viewModels))
      );
  }

  approveInvitation(senderId: number, receiverId: number) : Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/friendships/invitations/approval`, {senderId, receiverId})
      .pipe(
        tap(() => this.fetchInvitationsIncoming(receiverId))
      );
  }
}
