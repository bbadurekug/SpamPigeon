import { inject, Injectable } from '@angular/core';
import { UserService } from './user';
import { enviroment } from '../../../enviroments/enviroment';
import { BehaviorSubject } from 'rxjs';



export interface Friendship {
  userId: number;
  friendId: number;
}

export interface FriendshipViewModel {
  friendId: number;
  friendDisplayedName: string;
  friendImageData: string;
}

@Injectable({
  providedIn: 'root',
})

export class Friendships {
  private userService = inject(UserService);
  private apiUrl = enviroment.apiUrl;

  private friendshipsSubject$ = new BehaviorSubject<FriendshipViewModel[]>([]);
  
}
