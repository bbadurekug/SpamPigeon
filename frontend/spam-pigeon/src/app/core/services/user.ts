import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';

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

  private apiUrl = enviroment.apiUrl;

  constructor(private http: HttpClient) {}

  getUserData(userId: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${userId}`, {withCredentials: true});
  }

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

}
