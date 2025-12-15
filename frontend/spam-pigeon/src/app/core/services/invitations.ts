import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { BehaviorSubject, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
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

  private userService = inject(UserService);
  private apiUrl = enviroment.apiUrl;

  private userInvitationIncomingSubject = new BehaviorSubject<FriendshipInvitationViewModel[]>([]);
  public userInvitationsIncoming$ = this.userInvitationIncomingSubject.asObservable();


  constructor(private http: HttpClient) {}

  addInvitation(senderId: number | null, receiverNick: string): Observable<FriendshipInvitationOutgoing> {
    return this.http.post<FriendshipInvitationOutgoing>(`${this.apiUrl}/friendships/invitations`, { senderId, receiverNick });
  }

  getInvitationsIncoming(receiverId: number | null): Observable<FriendshipInvitationViewModel[]> {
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
        tap(viewModels => this.userInvitationIncomingSubject.next(viewModels))
      );
  }
  
  approveInvitation(senderId: number | null, receiverId: number | null) : Observable<FriendshipInvitationIncoming> {
    return this.http.post<FriendshipInvitationIncoming>(`${this.apiUrl}/friendships/invitations/approval?SenderId=${senderId}&ReceiverId=${receiverId}`).pipe(
      tap(() => {this.getInvitationsIncoming(receiverId).subscribe()})
    );
  }
}
