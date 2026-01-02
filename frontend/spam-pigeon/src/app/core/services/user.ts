import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { enviroment } from '../../../enviroments/enviroment';

export interface User {
  Nick: string;
  DisplayedName: string;
  Email: string;
  Bio: string;
  Gender: number;
  DateOfBirth: string;
  ImageData: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = enviroment.apiUrl;
  
  constructor(private http: HttpClient) {}

  getUserData(userId: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${userId}`);
  }

  //Dodalem zeby byla spojnosc z serwisem private chat

  userDataResource = (id : number) => httpResource<User>(
    () => `${this.apiUrl}/users/${id}`
  )

}
