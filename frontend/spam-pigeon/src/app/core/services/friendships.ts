import { inject, Injectable } from '@angular/core';
import { UserViewModelService } from './user-view-model-service';
import { enviroment } from '../../../enviroments/enviroment';
import { BehaviorSubject, of, switchMap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { Auth } from './auth';
import { FriendshipEventsService } from './events/friendship-events-service';


export interface Friendship {
  UserId: number;
  FriendId: number;
}

@Injectable({
  providedIn: 'root',
})

export class FriendshipsService {
  private http = inject(HttpClient);
  private userService = inject(UserViewModelService);
  private auth = inject(Auth);
  private friendshipEventsService = inject(FriendshipEventsService);
  private apiUrl = enviroment.apiUrl;


  readonly friendshipsResource = rxResource({
    params: () => ({
      userId: this.auth.getUserId(),
      v: this.friendshipEventsService.version()
    }),

    stream: ({ params }) => {
      if (!params.userId) return of([]);

      return this.http.get<Friendship[]>(`${this.apiUrl}/friendships`, {
        params: { UserId: params.userId.toString() }
      }).pipe(
        switchMap(list => this.userService.enrichList(list, friend => friend.FriendId))
      );
      }
  });
}
