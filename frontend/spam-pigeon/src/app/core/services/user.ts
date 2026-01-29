import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { Auth } from './auth';
import { ModifyUserPayload } from '../../features/home/settings-modal/settings-modal';

export interface User {
  id: number;
  nick: string;
  displayedName: string;
  email: string;
  bio: string;
  gender: number;
  dateOfBirth: string;
  imageData: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private http = inject(HttpClient)
  private auth = inject(Auth);
  private apiUrl = enviroment.apiUrl;

  userDataResource = (id: () => number | null) => rxResource({
    params: () => ({
      id: id()
    }),

    stream: ({ params }) => {
      if (id() == null) return of(null);
      return this.http.get<User>(`${this.apiUrl}/users/${params.id}`, {
        withCredentials: true
      });
    }
  });

  readonly currentUserResource = rxResource({
    params: () => ({
      userId: this.auth.getUserId(),
    }),
    stream: ({ params }) => {
      if (!params.userId || params.userId == null) return of(null);
      return this.http.get<User>(`${this.apiUrl}/users/${params.userId}`, { withCredentials: true });
    }
  })

  getUserData(userId: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${userId}`, {withCredentials: true});
  }

  modifyUser(payload: ModifyUserPayload) {
    return this.http.put<User>(`${this.apiUrl}/users`, payload, { withCredentials: true })
    .pipe(
      tap(() => this.currentUserResource.reload())
    )
  }

}
