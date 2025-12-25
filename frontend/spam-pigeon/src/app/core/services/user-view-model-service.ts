import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable, of, take } from 'rxjs';
import { UserService } from './user';

export interface UserViewModel {
  id: number;
  displayedName: string;
  imageData: string;
}


@Injectable({
  providedIn: 'root',
})

export class UserViewModelService {
  private userService = inject(UserService);

  getUser(id: number): Observable<UserViewModel> {
    return this.userService.getUserData(id).pipe(
      take(1),
      map(user => ({
        id,
        displayedName: user.displayedName,
        imageData: user.imageData
      }))
    );
  }

  enrichList<T>(
    items: T[],
    getUserId: (item: T) => number,
  ) : Observable<(T & { user: UserViewModel })[]> {
    if (items.length === 0) return of([]);

    const requests = items.map(item =>
      this.getUser(getUserId(item)).pipe(
        map(user => ({
          ...item,
          user
        }))
      )
    );
    return forkJoin(requests);
}
}
