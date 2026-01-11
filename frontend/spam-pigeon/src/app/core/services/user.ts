import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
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

  //Dodalem zeby byla spojnosc z serwisem private chat

  userDataResource = (id: number) => rxResource({
    params: () => ({ 
      id: id
    }),
  
    stream: ({ params }) => {
      return this.http.get<User>(`${this.apiUrl}/users/${id}`, {
        params: { id : params.id },
        withCredentials: true
      });
    }
  });

}
