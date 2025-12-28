import { inject, Injectable } from '@angular/core';
import { UserViewModel, UserViewModelService } from './user-view-model-service';
import { enviroment } from '../../../enviroments/enviroment';
import { BehaviorSubject, map, of, switchMap, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { rxResource } from '@angular/core/rxjs-interop';
import { Auth } from './auth';
import { FriendshipEventsService } from './events/friendship-events-service';


export interface Friendship {
  userId: number;
  friendId: number;
}

export interface NormalizedFriendship {
  friendId: number;
}

export interface FriendshipViewModel extends Friendship {
  user: UserViewModel;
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
        params: { userId: params.userId.toString() }, withCredentials: true
      }).pipe(
        map(list => 
          list.map(f => ({
            ...f,
            friendId: f.userId === params.userId ? f.friendId : f.userId
          }))
        ),
        switchMap(list => this.userService.enrichList(list, friend => friend.friendId))
      );
      }
  });

  
  deleteFriend(friendId: number) {
    const userId = this.auth.getUserId();

    return this.http.delete<void>(`${this.apiUrl}/friendships`, {body: { userId, friendId }, withCredentials: true})
    .pipe(
      tap(() => this.friendshipEventsService.notifyDataChange())
    )
  }
}
